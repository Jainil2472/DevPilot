import type z from "zod";
import type {
    confirmPresignedUploadValidator,
    createPresignedUploadUrlValidator,
} from "../../validators/User/user.validators.js";
import { v4 as uuidv4 } from "uuid";
import { DeleteFile, putObject } from "../../config/s3.config.js";
import { User } from "../../models/user.model.js";
import { UserProfile } from "../../models/userProfile.model.js";
import { AppError } from "../../utils/AppError.js";

const MIME_TO_EXT: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "application/pdf": "pdf",
};

const PURPOSE_TO_FOLDER: Record<"AVATAR" | "BACKGROUNDIMAGE" | "RESUME", string> = {
    AVATAR: "AVATAR",
    BACKGROUNDIMAGE: "BACKGROUNDIMAGE",
    RESUME: "RESUME",
};

function assertKeyOwnership(
    key: string,
    expectedFolder: "AVATAR" | "BACKGROUNDIMAGE" | "RESUME",
    userId: string
): void {
    const keySplit = key.split("/");
    if (
        keySplit.length !== 3 ||
        keySplit[0] !== expectedFolder ||
        keySplit[1] !== userId ||
        !keySplit[2] ||
        key.includes("..")
    ) {
        throw new AppError(
            403,
            "You are not authorized to use this file key.",
            "FORBIDDEN_ACCESS"
        );
    }
}

export async function uploadService(
    body: z.infer<typeof createPresignedUploadUrlValidator>,
    userId: string
) {
    const { purpose, mimeType } = body;

    const ext = MIME_TO_EXT[mimeType];
    const folder = PURPOSE_TO_FOLDER[purpose];
    const key = `${folder}/${userId}/${uuidv4()}.${ext}`;

    const uploadUrl = await putObject(key, mimeType);

    return { uploadUrl, key };
}

export async function uploadComformationServic(
    body: z.infer<typeof confirmPresignedUploadValidator>,
    userId: string
) {
    if (body.purpose === "AVATAR") {
        return updateAvatar(body.key, userId);
    } else if (body.purpose === "BACKGROUNDIMAGE") {
        return updateBackgroundImage(body.key, userId);
    } else if (body.purpose === "RESUME") {
        if (!body.fileName) {
            throw new AppError(
                400,
                "fileName is required when confirming a resume upload.",
                "VALIDATION_ERROR"
            );
        }
        return updateResume(body.key, userId, body.fileName);
    }
}

async function updateAvatar(key: string, userId: string) {
    assertKeyOwnership(key, "AVATAR", userId);

    const user = await User.findOne({ _id: userId }).select("avatar.key").lean();
    const prevKey = user?.avatar?.key;

    const update = await User.updateOne(
        { _id: userId },
        {
            $set: { "avatar.key": key },
            $currentDate: { "avatar.updatedAt": true },
        }
    );

    if (update.matchedCount === 0) {
        throw new AppError(404, "User not found.", "NOT_FOUND");
    }

    if (prevKey && prevKey !== "AVATAR/default.jpg" && prevKey !== key) {
        try {
            await DeleteFile(prevKey);
        } catch (err) {
            console.error("Failed to delete previous avatar from S3:", err);
        }
    }

    return update;
}

async function updateBackgroundImage(key: string, userId: string) {
    assertKeyOwnership(key, "BACKGROUNDIMAGE", userId);

    const user = await UserProfile.findOne({ userId })
        .select("backgroundImage.key")
        .lean();
    const prevKey = user?.backgroundImage?.key;

    const update = await UserProfile.updateOne(
        { userId },
        {
            $set: { "backgroundImage.key": key },
            $currentDate: { "backgroundImage.updatedAt": true },
        },
        { upsert: true }
    );

    if (prevKey && prevKey !== "BACKGROUNDIMAGE/default.jpg" && prevKey !== key) {
        try {
            await DeleteFile(prevKey);
        } catch (err) {
            console.error("Failed to delete previous background image from S3:", err);
        }
    }

    return update;
}

async function updateResume(key: string, userId: string, fileName: string) {
    assertKeyOwnership(key, "RESUME", userId);

    const user = await UserProfile.findOne({ userId })
        .select("resume.key")
        .lean();
    const prevKey = user?.resume?.key;

    const update = await UserProfile.updateOne(
        { userId },
        {
            $set: {
                "resume.key": key,
                "resume.resumeFileName": fileName,
            },
            $currentDate: { "resume.uploadedAt": true },
        },
        { upsert: true }
    );

    if (prevKey && prevKey !== key) {
        try {
            await DeleteFile(prevKey);
        } catch (err) {
            console.error("Failed to delete previous resume from S3:", err);
        }
    }

    return update;
}
