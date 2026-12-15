import multer from "multer";
import path from "path";
import fs from "fs";
import { randomUUID } from "crypto";

const uploadDirectory = path.resolve("uploads");

const storage = multer.diskStorage({
  destination: (req, file, callback) => {
    let folder;

    if (file.fieldname === "avatar") {
      folder = "avatars";
    } else if (file.fieldname === "coverImage") {
      folder = "covers";
    } else {
      return callback(new Error("Invalid upload field"));
    }

    const destination = path.join(uploadDirectory, folder);

    fs.mkdirSync(destination, { recursive: true });

    callback(null, destination);
  },

  filename: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();

    const filename = `${randomUUID()}${extension}`;

    callback(null, filename);
  },
});

const fileFilter = (req, file, callback) => {
  const allowedMimeTypes = ["image/jpeg", "image/png", "image/webp"];

  if (!allowedMimeTypes.includes(file.mimetype)) {
    return callback(new Error("Only JPEG, PNG and WebP images are allowed"));
  }

  callback(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

export const uploadAvatar = upload.single("avatar");

export const uploadCoverImage = upload.single("coverImage");
