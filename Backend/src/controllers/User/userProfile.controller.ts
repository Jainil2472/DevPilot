import type { RequestHandler } from "express";
import { z } from "zod";
import {
    confirmPresignedUploadValidator,
    createPresignedUploadUrlValidator,
    updateUserProfileValidator,
} from "../../validators/User/user.validators.js";
import {
    uploadComformationServic,
    uploadService,
} from "../../services/User/userUpload.service.js";
import {
    deleteUserProfileService,
    getUserProfileService,
    updateUserProfileService,
} from "../../services/User/userProfile.service.js";

const updateCombinedProfileValidator = updateUserProfileValidator.extend({
    username: z
        .string()
        .trim()
        .min(3, "Username must be at least 3 characters")
        .max(30, "Username must be at most 30 characters")
        .optional(),
});

export const uploadController: RequestHandler = async (req, res, next) => {
    try {
        const userId = res.locals.userId as string;
        const body = createPresignedUploadUrlValidator.parse(req.body);
        const url = await uploadService(body, userId);

        return res.status(200).json({
            success: true,
            data: url,
        });
    } catch (error) {
        next(error);
    }
};

export const uploadComformationController: RequestHandler = async (req, res, next) => {
    try {
        const userId = res.locals.userId as string;
        const data = confirmPresignedUploadValidator.parse(req.body);
        const update = await uploadComformationServic(data, userId);

        return res.status(200).json({
            success: true,
            data: update,
        });
    } catch (error) {
        next(error);
    }
};

export const getProfileController: RequestHandler = async (req, res, next) => {
    try {
        const userId = res.locals.userId as string;
        const profile = await getUserProfileService(userId);

        return res.status(200).json({
            success: true,
            data: profile,
        });
    } catch (error) {
        next(error);
    }
};

export const updateProfileController: RequestHandler = async (req, res, next) => {
    try {
        const userId = res.locals.userId as string;
        const parsed = updateCombinedProfileValidator.parse(req.body);
        const profile = await updateUserProfileService(userId, parsed);

        return res.status(200).json({
            success: true,
            data: profile,
        });
    } catch (error) {
        next(error);
    }
};

export const deleteProfileController: RequestHandler = async (req, res, next) => {
    try {
        const userId = res.locals.userId as string;
        const result = await deleteUserProfileService(userId);

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
};
