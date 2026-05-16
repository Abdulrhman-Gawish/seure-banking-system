import multer from "multer";

const allowedMimeTypes = new Set(["image/jpeg", "image/png", "application/pdf"]);

export const secureUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!allowedMimeTypes.has(file.mimetype)) {
      const error = new Error("Only JPEG, PNG, and PDF uploads are allowed");
      error.isOperational = true;
      error.statusCode = 422;
      return cb(error);
    }
    cb(null, true);
  },
});
