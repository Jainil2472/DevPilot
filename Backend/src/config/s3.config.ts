import {
    DeleteObjectCommand,
    GetObjectCommand,
    PutObjectCommand,
    S3Client,
} from "@aws-sdk/client-s3";
import "dotenv/config";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { AppError } from "../utils/AppError.js";

const AWS_REGION = process.env.AWS_REGION || "ap-south-1";
const AWS_BUCKET = process.env.AWS_S3_BUCKET_NAME || "";

const s3client = new S3Client({
    region: AWS_REGION,
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
    ...(process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY
        ? {
              credentials: {
                  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
                  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
              },
          }
        : {}),
});

function getBucketName(): string {
    if (!AWS_BUCKET) {
        throw new AppError(
            500,
            "AWS_S3_BUCKET_NAME is not configured on the server.",
            "INTERNAL_CONFIG_ERROR"
        );
    }
    return AWS_BUCKET;
}

export async function objectUrl(
    key: string,
    options?: { inlinePdf?: boolean; downloadFileName?: string }
): Promise<string> {
    const command = new GetObjectCommand({
        Bucket: getBucketName(),
        Key: key,
        ...(options?.inlinePdf
            ? {
                  ResponseContentType: "application/pdf",
                  ResponseContentDisposition: "inline",
              }
            : options?.downloadFileName
              ? {
                    ResponseContentDisposition: `attachment; filename="${options.downloadFileName.replace(/"/g, "")}"`,
                }
              : {}),
    });

    return getSignedUrl(s3client, command, { expiresIn: 300 });
}

export async function putObject(key: string, fileType: string): Promise<string> {
    const command = new PutObjectCommand({
        Bucket: getBucketName(),
        Key: key,
        ContentType: fileType,
    });

    return getSignedUrl(s3client, command, { expiresIn: 120 });
}

export async function DeleteFile(key: string): Promise<void> {
    try {
        const command = new DeleteObjectCommand({
            Bucket: getBucketName(),
            Key: key,
        });
        await s3client.send(command);
    } catch {
        throw new AppError(
            500,
            "Failed to delete the previous file from S3",
            "DELETION_ERROR"
        );
    }
}
