import "server-only";

import { randomUUID } from "node:crypto";

import { DeleteObjectCommand, S3Client } from "@aws-sdk/client-s3";
import z from "zod";

export const s3Client = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY!,
    secretAccessKey: process.env.AWS_SECRECT_KEY!,
  },
});

// Small helper for delete — never crash the request if S3 cleanup fails
export async function deleteFromS3(bucket: string, key: string) {
  await s3Client
    .send(new DeleteObjectCommand({ Bucket: bucket, Key: key }))
    .catch(() => console.error(`Could not delete S3 object: ${key}`));
}

// Image keys look like "<userId>/<uuid>", so the owner can be checked later
export function createImageKey(userId: string) {
  return `${userId}/${randomUUID()}`;
}

// True only for keys made by createImageKey for this user
export function isOwnImageKey(userId: string, key: string) {
  const prefix = `${userId}/`;
  return (
    key.startsWith(prefix) &&
    z.uuid().safeParse(key.slice(prefix.length)).success
  );
}
