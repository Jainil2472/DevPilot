import type { RequestHandler } from "express";
import { AppError } from "../../utils/AppError.js";
import  { searchUsersValidator } from "../../validators/User/user.validators.js";
import { searchUsersByUsername } from "../../services/User/user.service.js";

export const searchUsersController: RequestHandler = async (req, res, next) => {
    try {
        const currentUserId = res.locals.userId;
        if (typeof currentUserId !== "string" || !currentUserId) {
            throw new AppError(401, "Unauthorized", "UNAUTHORIZED");
        }

        const validatedQuery = searchUsersValidator.parse(req.query);
        const users = await searchUsersByUsername(currentUserId, validatedQuery);

        return res.status(200).json({
            success: true,
            data: users,
        });
    } catch (error) {
        next(error);
    }
};
