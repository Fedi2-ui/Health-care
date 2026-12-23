import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import AppError from "../utils/appError.js";

export function generateAuthToken(user) {
    if (!process.env.JWT_SECRET) {
        throw new AppError("JWT_SECRET is not configured", 500);
    }

    return jwt.sign(
        {
            id: user.id,
            role: user.role,
            tokenVersion: user.tokenVersion ?? 0
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );
}

export function createHashedToken() {
    const rawToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = hashToken(rawToken);
    return { rawToken, hashedToken };
}

export function hashToken(rawToken) {
    return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export function sanitizeUser(user) {
    return {
        id: user.id,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        telephone: user.telephone,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
        isActive: user.isActive,
        bio: user.bio,
        dateOfBirth: user.dateOfBirth,
        preferences: user.preferences,
        createdAt: user.createdAt
    };
}
