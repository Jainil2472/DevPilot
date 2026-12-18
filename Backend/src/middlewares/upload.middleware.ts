// import fs from "node:fs";
// import path from "node:path";
// import { randomUUID } from "node:crypto";
// import multer, { type FileFilterCallback } from "multer";
// import type { Request } from "express";
// import { AppError } from "../utils/AppError.js";

// const tempFolderPath = path.resolve(process.cwd(), "tmp/uploads");
// fs.mkdirSync(tempFolderPath, { recursive: true });

// const diskStorage = multer.diskStorage({
//     destination: function (_req, _file, cb) {
//         cb(null, tempFolderPath);
//     },
//     filename: (_req, file, cb) => {
//         const ext = path.extname(file.originalname).toLowerCase();
//         cb(null, `${randomUUID()}${ext}`);
//     },
// });

// const IMAGE_MIME_TYPES = new Set([
//     "image/jpeg",
//     "image/png",
//     "image/webp",
// ]);

// const RESUME_MIME_TYPES = new Set([
//     "application/pdf",
// ]);

// function imageFilter(_req: Request, file: Express.Multer.File, cb: FileFilterCallback) {
//     if (IMAGE_MIME_TYPES.has(file.mimetype)) {
//         cb(null, true);
//     } else {
//         cb(
//             new AppError(
//                 400,
//                 "Only JPEG, PNG, and WEBP images are allowed.",
//                 "INVALID_IMAGE_TYPE"
//             )
//         );
//     }
// }

// function resumeFileFilter(_req: Request, file: Express.Multer.File, cb: FileFilterCallback) {
//     if (RESUME_MIME_TYPES.has(file.mimetype)) {
//         cb(null, true);
//     } else {
//         cb(
//             new AppError(
//                 400,
//                 "Only PDF files are allowed.",
//                 "INVALID_FILE_TYPE"
//             )
//         );
//     }
// }

// export const avatarUploadMiddleware = multer({
//     storage: diskStorage,
//     fileFilter: imageFilter,
//     limits: {
//         fileSize: 2 * 1024 * 1024,
//         files: 1,
//     },
// }).single("avatar");

// export const bannerUploadMiddleware = multer({
//     storage: diskStorage,
//     fileFilter: imageFilter,
//     limits: {
//         fileSize: 5 * 1024 * 1024,
//         files: 1,
//     },
// }).single("banner");

// export const resumeUploadMiddleware = multer({
//     storage: diskStorage,
//     fileFilter: resumeFileFilter,
//     limits: {
//         fileSize: 5 * 1024 * 1024,
//         files: 1,
//     },
// }).single("resume");