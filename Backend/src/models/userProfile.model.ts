import mongoose, { Schema } from "mongoose";

const userProfileSchema = new mongoose.Schema(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "user",
            required: true,
            unique: true,
            index: true,
        },
        displayName: {
            type: String,
            trim: true,
            maxlength: 80,
            default: "",
        },
        headline: {
            type: String,
            trim: true,
            maxlength: 140,
            default: "",
        },
        bio: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: "",
        },
        techStack: {
            type: [String],
            default: [],
        },
        backgroundImage: {
            key: {
                type: String,
                default: "BACKGROUNDIMAGE/default.jpg",
            },
            updatedAt: {
                type: Date,
                default: null,
            },
        },
        resume: {
            key: {
                type: String,
                default: null,
            },
            resumeFileName: {
                type: String,
                trim: true,
                default: null,
            },
            uploadedAt: {
                type: Date,
                default: null,
            },
        },
    },
    {
        timestamps: true,
    }
);

export const UserProfile = mongoose.model("userProfile", userProfileSchema);