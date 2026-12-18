// src/services/Auth/emailVerification.service.ts
import crypto from "node:crypto";
import mongoose from "mongoose";
import { User, verificationToken } from "../../models/user.model.js";
import { AppError } from "../../utils/AppError.js";
import { createUserProfile } from "../User/userProfile.service.js";

export async function emailVerificationService(token: string) {
    const session = await mongoose.startSession();

    try {
        const emailToken = crypto.createHash("sha256").update(token).digest("hex");

        const verify = await verificationToken.findOne({
            emailVerificationToken: emailToken,
            emailVerificationExpiry: { $gt: new Date() },
        });

        if (!verify) {
            throw new AppError(400, "Verification token is invalid or has expired.", "INVALID_TOKEN");
        }

        const user = await User.findById(verify.userId);
        if (!user) {
            throw new AppError(404, "Associated user account not found.", "USER_NOT_FOUND");
        }

        if (user.isEmailVerified) {
            await verificationToken.deleteOne({ _id: verify._id });
            throw new AppError(400, "Email is already verified.", "ALREADY_VERIFIED");
        }

        await session.withTransaction(async () => {
            const updateUser = await User.updateOne(
                { _id: verify.userId, isEmailVerified: false },
                { $set: { isEmailVerified: true, emailVerificationAt: new Date() } },
                { session }
            );

            if (updateUser.matchedCount === 0) {
                throw new AppError(404, "User could not be found or updated.", "USER_NOT_FOUND");
            }

            await verificationToken.deleteOne({ _id: verify._id }, { session });
            await createUserProfile(verify.userId, session);
        });

        return { message: "Email is verified successfully" };
    } catch (error) {
        throw error;
    } finally {
        await session.endSession();
    }
}