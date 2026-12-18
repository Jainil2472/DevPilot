import type z from "zod";
import type { createPresignedUploadUrlValidator, updateUserProfileValidator } from "../../validators/User/user.validators.js";
import multer from "multer";
import { UserProfile } from "../../models/userProfile.model.js";
import type mongoose from "mongoose";











// update user 
export async function updateUserProfile(
    input: z.infer<typeof updateUserProfileValidator>,
    userId: string
) {
    const updatedProfile = await UserProfile.findOneAndUpdate(
        { userId },
        { $set: input },
        { new: true, upsert: true, runValidators: true }
    ).lean();

    return updatedProfile;
}


//create user profile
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