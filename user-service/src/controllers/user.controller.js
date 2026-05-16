import { sendSuccess, createError } from "@secure-banking/shared";
import { db } from "../config/db.js";
import { env } from "../config/env.js";
import crypto from "crypto";
import fs from "fs/promises";
import path from "path";

const UPLOAD_DIR = path.resolve("uploads/kyc");

function detectAllowedFile(buffer) {
  const header = buffer.subarray(0, 8).toString("hex");
  if (header.startsWith("ffd8ff")) return { extension: "jpg", mimeType: "image/jpeg" };
  if (header === "89504e470d0a1a0a") return { extension: "png", mimeType: "image/png" };
  if (buffer.subarray(0, 4).toString("utf8") === "%PDF") return { extension: "pdf", mimeType: "application/pdf" };
  return null;
}

async function encryptAndStoreUpload(fileBuffer) {
  const detected = detectAllowedFile(fileBuffer);
  if (!detected) throw createError("Invalid file content", 422);

  const sha256 = crypto.createHash("sha256").update(fileBuffer).digest("hex");
  const key = crypto.createHash("sha256").update(env.FILE_ENCRYPTION_KEY).digest();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(fileBuffer), cipher.final()]);
  const authTag = cipher.getAuthTag();
  const filename = `${crypto.randomUUID()}.${detected.extension}.enc`;
  const fullPath = path.join(UPLOAD_DIR, filename);

  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(fullPath, Buffer.concat([iv, authTag, encrypted]), { flag: "wx", mode: 0o600 });

  return {
    path: fullPath,
    sha256,
    mimeType: detected.mimeType,
    size: fileBuffer.length,
  };
}

export const getProfile = async (req, res, next) => {
  try {
    const profile = await db.userProfile.findUnique({
      where: { userId: req.user.id }
    });
    if (!profile) {
      throw createError("Profile not found", 404);
    }
    sendSuccess(res, 200, "Profile retrieved", profile);
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const { fullName, phone, address, nationalId } = req.body;
    
    const updatedProfile = await db.userProfile.update({
      where: { userId: req.user.id },
      data: { fullName, phone, address, nationalId }
    });
    
    sendSuccess(res, 200, "Profile updated successfully", updatedProfile);
  } catch (error) {
    next(error);
  }
};

export const uploadKycDocument = async (req, res, next) => {
  try {
    if (!req.file) throw createError("KYC document is required", 400);

    const storedFile = await encryptAndStoreUpload(req.file.buffer);
    const updatedProfile = await db.userProfile.update({
      where: { userId: req.user.id },
      data: { profileImage: storedFile.path },
    });

    sendSuccess(res, 200, "KYC document uploaded securely", {
      profileId: updatedProfile.id,
      sha256: storedFile.sha256,
      mimeType: storedFile.mimeType,
      size: storedFile.size,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllProfiles = async (req, res, next) => {
  try {
    const { status } = req.query;
    const profiles = await db.userProfile.findMany({
      where: status ? { activationStatus: status } : {},
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        userId: true,
        fullName: true,
        email: true,
        phone: true,
        address: true,
        nationalId: true,
        activationStatus: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    sendSuccess(res, 200, "Profiles retrieved", profiles);
  } catch (error) {
    next(error);
  }
};

export const getProfileById = async (req, res, next) => {
  try {
    const profile = await db.userProfile.findUnique({
      where: { userId: req.params.userId || req.params.id },
      include: { statusHistory: { orderBy: { createdAt: "desc" }, take: 10 } },
    });
    if (!profile) {
      throw createError("Profile not found", 404);
    }
    sendSuccess(res, 200, "Profile retrieved", profile);
  } catch (error) {
    next(error);
  }
};

export const changeStatus = async (req, res, next) => {
  try {
    const { status, reason } = req.body;

    const updatedProfile = await db.$transaction(async (tx) => {
      const profile = await tx.userProfile.findUnique({
        where: { userId: req.params.id },
      });

      if (!profile) throw createError("Profile not found", 404);

      const updated = await tx.userProfile.update({
        where: { userId: req.params.id },
        data: { activationStatus: status },
      });

      await tx.userStatusHistory.create({
        data: {
          profileId: profile.id,
          previousStatus: profile.activationStatus,
          newStatus: status,
          changedByAdminId: req.user.id,
          reason,
        },
      });

      return updated;
    });

    sendSuccess(res, 200, `Profile status updated to ${status}`, updatedProfile);
  } catch (error) {
    next(error);
  }
};
