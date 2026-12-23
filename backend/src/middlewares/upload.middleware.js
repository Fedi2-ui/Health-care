import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import multer from "multer";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const DOCUMENT_TYPES = [
    "diplome",
    "identite",
    "attestation_professionnelle",
    "attestation_experience"
];

export const REQUIRED_DOCUMENT_TYPES = ["diplome", "identite"];

export const UPLOAD_DIR = path.resolve(__dirname, "../../uploads/psychologist-documents");

const ALLOWED_MIME_TYPES = {
    "application/pdf": ".pdf",
    "image/jpeg": ".jpg",
    "image/png": ".png"
};

const ALLOWED_EXTENSIONS = new Set([".pdf", ".jpg", ".jpeg", ".png"]);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export function ensureUploadDir() {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

export function sanitizeOriginalName(name) {
    const base = path.basename(String(name || "document"));
    return base.replace(/[^\w.\-\s()]/g, "_").slice(0, 120) || "document";
}

export function resolveSafeDocumentPath(storedFileName) {
    if (!storedFileName || typeof storedFileName !== "string") {
        return null;
    }
    const safeName = path.basename(storedFileName);
    if (safeName !== storedFileName) {
        return null;
    }
    const fullPath = path.resolve(UPLOAD_DIR, safeName);
    if (!fullPath.startsWith(UPLOAD_DIR + path.sep)) {
        return null;
    }
    return fullPath;
}

export function deleteStoredFile(storedFileName) {
    const fullPath = resolveSafeDocumentPath(storedFileName);
    if (!fullPath) return;
    try {
        if (fs.existsSync(fullPath)) {
            fs.unlinkSync(fullPath);
        }
    } catch {
        // Ignore cleanup errors
    }
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        try {
            ensureUploadDir();
            cb(null, UPLOAD_DIR);
        } catch (err) {
            cb(err);
        }
    },
    filename: (req, file, cb) => {
        const ext = ALLOWED_MIME_TYPES[file.mimetype] || ".bin";
        cb(null, `${crypto.randomUUID()}${ext}`);
    }
});

function fileFilter(req, file, cb) {
    const ext = path.extname(file.originalname || "").toLowerCase();
    if (!ALLOWED_MIME_TYPES[file.mimetype] || !ALLOWED_EXTENSIONS.has(ext)) {
        const err = new Error("Format de fichier non autorise. Formats acceptes : PDF, JPG, PNG.");
        err.statusCode = 400;
        return cb(err, false);
    }
    return cb(null, true);
}

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: MAX_FILE_SIZE_BYTES,
        files: 4
    }
});

export function uploadSingleDocument(req, res, next) {
    upload.single("file")(req, res, next);
}

export function uploadProfileDocuments(req, res, next) {
    const contentType = req.headers["content-type"] || "";
    if (!contentType.includes("multipart/form-data")) {
        return next();
    }
    const fields = DOCUMENT_TYPES.map((name) => ({ name, maxCount: 1 }));
    upload.fields(fields)(req, res, next);
}
