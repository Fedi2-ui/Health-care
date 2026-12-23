import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import Psychologist from "../models/psychologist.model.js";

function extractBearerToken(req) {
    const authorization = req.headers.authorization;
    const match = authorization?.match(/^Bearer\s+(.+)$/i);
    return match ? match[1] : null;
}

export async function authMiddleware(req, res, next) {
    const token = extractBearerToken(req);

    if (!token) {
        return res.status(401).json({ message: "Authentification requise" });
    }

    if (!process.env.JWT_SECRET) {
        return res.status(500).json({ message: "JWT_SECRET is not configured" });
    }

    let payload;
    try {
        payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
        return res.status(401).json({ message: "Token invalide ou expire" });
    }

    if (typeof payload !== "object" || typeof payload.id !== "string") {
        return res.status(401).json({ message: "Token invalide" });
    }

    try {
        const user = await User.findById(payload.id).select("_id role isActive isEmailVerified tokenVersion");
        if (!user) {
            return res.status(401).json({ message: "Compte introuvable" });
        }

        if (!user.isActive) {
            return res.status(403).json({ message: "Compte desactive" });
        }

        if (typeof payload.tokenVersion === "number" && payload.tokenVersion !== user.tokenVersion) {
            return res.status(401).json({ message: "Session expiree, veuillez vous reconnecter" });
        }

        req.user = {
            id: user.id,
            role: user.role,
            isEmailVerified: user.isEmailVerified
        };

        return next();
    } catch {
        return res.status(500).json({ message: "Erreur lors de la verification du compte" });
    }
}

export async function optionalAuthMiddleware(req, res, next) {
    const token = extractBearerToken(req);
    if (!token || !process.env.JWT_SECRET) {
        return next();
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        if (typeof payload === "object" && typeof payload.id === "string") {
            const user = await User.findById(payload.id).select("_id role isActive tokenVersion");
            if (user && user.isActive && (typeof payload.tokenVersion !== "number" || payload.tokenVersion === user.tokenVersion)) {
                req.user = { id: user.id, role: user.role };
            }
        }
    } catch {
        // Ignore invalid optional token and continue as anonymous
    }

    return next();
}

export function requireRole(...roles) {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({ message: "Acces refuse pour ce role" });
        }
        return next();
    };
}

export function requireAdmin(req, res, next) {
    if (req.user?.role !== "admin") {
        return res.status(403).json({ message: "Acces reserve aux administrateurs" });
    }
    return next();
}

export function requirePsychologist(req, res, next) {
    if (req.user?.role !== "psychologist") {
        return res.status(403).json({ message: "Acces reserve aux psychologues" });
    }
    return next();
}

export async function requireApprovedPsychologist(req, res, next) {
    try {
        const psychologist = await Psychologist.findOne({ userId: req.user.id });

        if (!psychologist) {
            return res.status(404).json({ message: "Profil psychologue introuvable" });
        }

        if (psychologist.status !== "approved") {
            return res.status(403).json({ message: "Votre profil professionnel n'est pas valide" });
        }

        req.psychologist = psychologist;
        return next();
    } catch {
        return res.status(500).json({ message: "Erreur du serveur" });
    }
}

export default authMiddleware;
