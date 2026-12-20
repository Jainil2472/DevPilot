import type mongoose from "mongoose";
import type z from "zod";
import type { updateUserProfileValidator } from "../../validators/User/user.validators.js";
import { UserProfile } from "../../models/userProfile.model.js";
import { User } from "../../models/user.model.js";
import { AppError } from "../../utils/AppError.js";
import { DeleteFile, objectUrl } from "../../config/s3.config.js";

export interface UpdateUserAccountInput {
    username?: string;
}

export type UpdateUserProfileInput = UpdateUserAccountInput &
    Partial<z.infer<typeof updateUserProfileValidator>>;

export async function getUserProfileService(userId: string) {
    const [user, profile] = await Promise.all([
        User.findById(userId)
            .select(
                "avatar username email emailVerificationAt isEmailVerified status createdAt updatedAt"
            )
            .lean(),
        UserProfile.findOne({ userId })
            .select("displayName headline bio techStack backgroundImage resume updatedAt")
            .lean(),
    ]);

    if (!user) {
        throw new AppError(404, "User not found", "NOT_FOUND");
    }

    const avatarKey = user.avatar?.key;
    const backgroundKey = profile?.backgroundImage?.key;
    const resumeKey = profile?.resume?.key;
    const resumeFileName = profile?.resume?.resumeFileName;

    const [avatarUrl, backgroundImageUrl, resumeUrl, resumeDownloadUrl] =
        await Promise.all([
            avatarKey ? objectUrl(avatarKey) : Promise.resolve(null),
            backgroundKey ? objectUrl(backgroundKey) : Promise.resolve(null),
            resumeKey ? objectUrl(resumeKey, { inlinePdf: true }) : Promise.resolve(null),
            resumeKey
                ? objectUrl(resumeKey, {
                      downloadFileName: resumeFileName || "resume.pdf",
                  })
                : Promise.resolve(null),
        ]);

    return {
        ...user,
        avatarUrl,
        profile: {
            displayName: profile?.displayName ?? "",
            headline: profile?.headline ?? "",
            bio: profile?.bio ?? "",
            techStack: profile?.techStack ?? [],
            backgroundImage: profile?.backgroundImage ?? { key: null, updatedAt: null },
            backgroundImageUrl,
            resume: profile?.resume ?? { key: null, resumeFileName: null, uploadedAt: null },
            resumeUrl,
            resumeDownloadUrl,
        },
    };
}

export async function updateUserProfileService(
    userId: string,
    input: UpdateUserProfileInput
) {
    const userUpdates: Record<string, unknown> = {};
    if (input.username !== undefined) {
        userUpdates.username = input.username.trim();
    }

    const profileUpdates: Record<string, unknown> = {};
    if (input.displayName !== undefined) profileUpdates.displayName = input.displayName;
    if (input.headline !== undefined) profileUpdates.headline = input.headline;
    if (input.bio !== undefined) profileUpdates.bio = input.bio;
    if (input.techStack !== undefined) profileUpdates.techStack = input.techStack;

    if (
        Object.keys(userUpdates).length === 0 &&
        Object.keys(profileUpdates).length === 0
    ) {
        throw new AppError(400, "No valid profile fields provided", "VALIDATION_ERROR");
    }

    const existingUser = await User.findOne({ _id: userId, status: { $ne: "DISABLED" } })
        .select("_id")
        .lean();

    if (!existingUser) {
        throw new AppError(404, "User not found or account is disabled", "NOT_FOUND");
    }

    if (Object.keys(userUpdates).length > 0) {
        await User.updateOne(
            { _id: userId, status: { $ne: "DISABLED" } },
            { $set: userUpdates },
            { runValidators: true }
        );
    }

    if (Object.keys(profileUpdates).length > 0) {
        await UserProfile.updateOne(
            { userId },
            { $set: profileUpdates, $setOnInsert: { userId } },
            { upsert: true, runValidators: true }
        );
    }

    return getUserProfileService(userId);
}

export async function deleteUserProfileService(userId: string) {
    const user = await User.findByIdAndUpdate(
        userId,
        { $set: { status: "DISABLED" } },
        { new: true }
    )
        .select("_id avatar.key status")
        .lean();

    if (!user) {
        throw new AppError(404, "User not found", "NOT_FOUND");
    }

    const profile = await UserProfile.findOne({ userId })
        .select("backgroundImage.key resume.key")
        .lean();

    const keysToDelete = [
        user.avatar?.key && user.avatar.key !== "AVATAR/default.jpg"
            ? user.avatar.key
            : null,
        profile?.backgroundImage?.key &&
        profile.backgroundImage.key !== "BACKGROUNDIMAGE/default.jpg"
            ? profile.backgroundImage.key
            : null,
        profile?.resume?.key ?? null,
    ].filter((key): key is string => Boolean(key));

    await Promise.allSettled(
        keysToDelete.map(async (key) => {
            try {
                await DeleteFile(key);
            } catch (err) {
                console.error(`Failed to delete S3 key ${key} on account disable:`, err);
            }
        })
    );

    return { id: user._id, status: user.status };
}

// Create user profile (kept for auth/verification flows)
export async function createUserProfile(
    userId: string | mongoose.Types.ObjectId,
    session?: mongoose.ClientSession
) {
    const [createdProfile] = await UserProfile.create(
        [{ userId }],
        session ? { session } : undefined
    );

    return createdProfile;
}
