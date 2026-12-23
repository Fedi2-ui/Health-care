import fs from "node:fs";
import mongoose from "mongoose";
import Psychologist from "../models/psychologist.model.js";
import {
    DOCUMENT_TYPES,
    REQUIRED_DOCUMENT_TYPES,
    deleteStoredFile,
    resolveSafeDocumentPath,
    sanitizeOriginalName
} from "../middlewares/upload.middleware.js";

function parseStringArray(value, fallback = []) {
    if (Array.isArray(value)) {
        return value.map((item) => String(item).trim()).filter(Boolean);
    }
    if (typeof value === "string" && value.trim()) {
        try {
            const parsed = JSON.parse(value);
            if (Array.isArray(parsed)) {
                return parsed.map((item) => String(item).trim()).filter(Boolean);
            }
        } catch {
            return value.split(",").map((item) => item.trim()).filter(Boolean);
        }
    }
    return fallback;
}

function cleanupUploadedFiles(filesByField) {
    if (!filesByField || typeof filesByField !== "object") return;
    for (const fileList of Object.values(filesByField)) {
        if (Array.isArray(fileList)) {
            for (const file of fileList) {
                deleteStoredFile(file.filename);
            }
        }
    }
}

function buildDocumentUrl(psychologistId, docId) {
    return `/api/psychologists/${psychologistId}/documents/${docId}`;
}

export async function createPsychologistProfile(req, res, next) {
    try {
        const { specialite, diplome, experience, description, tarif } = req.body;
        const languages = parseStringArray(req.body.languages, ["Francais"]);
        const consultationModes = parseStringArray(req.body.consultationModes, ["en_ligne"]);
        const availabilities =
            typeof req.body.availabilities === "string"
                ? (() => {
                      try {
                          return JSON.parse(req.body.availabilities);
                      } catch {
                          return [];
                      }
                  })()
                : Array.isArray(req.body.availabilities)
                  ? req.body.availabilities
                  : [];

        const existingPsy = await Psychologist.findOne({ userId: req.user.id });
        if (existingPsy) {
            cleanupUploadedFiles(req.files);
            return res.status(409).json({ message: "Profil psychologue deja existant" });
        }

        const psychologistId = new mongoose.Types.ObjectId();
        const documents = [];

        if (req.files && typeof req.files === "object") {
            for (const docType of DOCUMENT_TYPES) {
                const file = req.files[docType]?.[0];
                if (file) {
                    const docId = new mongoose.Types.ObjectId();
                    documents.push({
                        _id: docId,
                        type: docType,
                        fileName: file.filename,
                        originalName: sanitizeOriginalName(file.originalname),
                        mimeType: file.mimetype,
                        size: file.size,
                        fileUrl: buildDocumentUrl(psychologistId, docId),
                        uploadedAt: new Date()
                    });
                }
            }
        }

        // Backward compatibility for JSON body document references
        if (documents.length === 0 && Array.isArray(req.body.documents)) {
            for (const doc of req.body.documents) {
                if (doc && DOCUMENT_TYPES.includes(doc.type) && doc.fileUrl) {
                    documents.push({
                        type: doc.type,
                        fileUrl: String(doc.fileUrl),
                        originalName: sanitizeOriginalName(doc.originalName || doc.type),
                        uploadedAt: new Date()
                    });
                }
            }
        }

        const providedTypes = new Set(documents.map((d) => d.type));
        const missingRequired = REQUIRED_DOCUMENT_TYPES.filter((t) => !providedTypes.has(t));
        if (missingRequired.length > 0) {
            cleanupUploadedFiles(req.files);
            return res.status(400).json({
                message: `Justificatifs obligatoires manquants : ${missingRequired.join(", ")} (formats acceptes : PDF, JPG, PNG, max 5 Mo).`
            });
        }

        const psychologist = await Psychologist.create({
            _id: psychologistId,
            userId: req.user.id,
            specialite,
            diplome,
            experience: Number(experience) || 0,
            description: description || "",
            tarif: Number(tarif) || 0,
            languages,
            consultationModes,
            documents,
            availabilities,
            status: "pending"
        });

        return res.status(201).json({
            message: "Profil cree avec vos justificatifs, en attente de validation par un administrateur",
            psychologist
        });
    } catch (error) {
        cleanupUploadedFiles(req.files);
        return next(error);
    }
}

export async function getMyPsychologistProfile(req, res, next) {
    try {
        const psychologist = await Psychologist.findOne({ userId: req.user.id }).populate(
            "userId",
            "nom prenom email telephone"
        );
        if (!psychologist) {
            return res.status(404).json({ message: "Profil psychologue introuvable" });
        }
        return res.status(200).json({ psychologist });
    } catch (error) {
        return next(error);
    }
}

export async function updateMyPsychologistProfile(req, res, next) {
    try {
        const allowedFields = [
            "specialite",
            "diplome",
            "experience",
            "description",
            "tarif",
            "languages",
            "consultationModes"
        ];
        const updates = {};
        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        const psychologist = await Psychologist.findOneAndUpdate(
            { userId: req.user.id },
            updates,
            { new: true, runValidators: true }
        );

        if (!psychologist) {
            return res.status(404).json({ message: "Profil psychologue introuvable" });
        }

        return res.status(200).json({
            message: "Profil professionnel mis a jour",
            psychologist
        });
    } catch (error) {
        return next(error);
    }
}

export async function updateAvailabilities(req, res, next) {
    try {
        const { availabilities } = req.body;
        if (!Array.isArray(availabilities)) {
            return res.status(400).json({ message: "Les disponibilites doivent etre un tableau" });
        }

        const psychologist = await Psychologist.findOneAndUpdate(
            { userId: req.user.id },
            { availabilities },
            { new: true, runValidators: true }
        );

        if (!psychologist) {
            return res.status(404).json({ message: "Profil psychologue introuvable" });
        }

        return res.status(200).json({
            message: "Disponibilites mises a jour",
            availabilities: psychologist.availabilities
        });
    } catch (error) {
        return next(error);
    }
}

export async function uploadPsychologistDocument(req, res, next) {
    try {
        const { type } = req.body;
        if (!req.file) {
            return res.status(400).json({ message: "Aucun fichier fourni" });
        }
        if (!DOCUMENT_TYPES.includes(type)) {
            deleteStoredFile(req.file.filename);
            return res.status(400).json({
                message: `Type de document invalide. Types autorises : ${DOCUMENT_TYPES.join(", ")}`
            });
        }

        const psychologist = await Psychologist.findOne({ userId: req.user.id });
        if (!psychologist) {
            deleteStoredFile(req.file.filename);
            return res.status(404).json({ message: "Profil psychologue introuvable" });
        }

        const existingIndex = psychologist.documents.findIndex((d) => d.type === type);
        let oldFileName = null;
        if (existingIndex !== -1) {
            oldFileName = psychologist.documents[existingIndex].fileName;
            psychologist.documents.splice(existingIndex, 1);
        }

        const docId = new mongoose.Types.ObjectId();
        psychologist.documents.push({
            _id: docId,
            type,
            fileName: req.file.filename,
            originalName: sanitizeOriginalName(req.file.originalname),
            mimeType: req.file.mimetype,
            size: req.file.size,
            fileUrl: buildDocumentUrl(psychologist._id, docId),
            uploadedAt: new Date()
        });

        await psychologist.save();
        if (oldFileName) {
            deleteStoredFile(oldFileName);
        }

        return res.status(200).json({
            message: "Document televerse avec succes",
            documents: psychologist.documents,
            psychologist
        });
    } catch (error) {
        if (req.file) deleteStoredFile(req.file.filename);
        return next(error);
    }
}

export async function deletePsychologistDocument(req, res, next) {
    try {
        const psychologist = await Psychologist.findOne({ userId: req.user.id });
        if (!psychologist) {
            return res.status(404).json({ message: "Profil psychologue introuvable" });
        }

        if (psychologist.status === "approved") {
            return res.status(403).json({
                message: "Impossible de supprimer un document sur un profil valide. Remplacez-le si necessaire."
            });
        }

        const doc = psychologist.documents.id(req.params.docId);
        if (!doc) {
            return res.status(404).json({ message: "Document introuvable" });
        }

        if (REQUIRED_DOCUMENT_TYPES.includes(doc.type)) {
            return res.status(400).json({
                message: "Ce justificatif est obligatoire pour la verification. Utilisez le remplacement pour le mettre a jour."
            });
        }

        const oldFileName = doc.fileName;
        doc.deleteOne();
        await psychologist.save();
        if (oldFileName) {
            deleteStoredFile(oldFileName);
        }

        return res.status(200).json({
            message: "Document supprime",
            documents: psychologist.documents
        });
    } catch (error) {
        return next(error);
    }
}

export async function getPsychologistDocumentFile(req, res, next) {
    try {
        const psychologist = await Psychologist.findById(req.params.id).select("userId documents");
        if (!psychologist) {
            return res.status(404).json({ message: "Profil psychologue introuvable" });
        }

        const isAdmin = req.user.role === "admin";
        const isOwner = psychologist.userId.toString() === req.user.id;
        if (!isAdmin && !isOwner) {
            return res.status(403).json({ message: "Acces refuse a ce document" });
        }

        const doc = psychologist.documents.id(req.params.docId);
        if (!doc) {
            return res.status(404).json({ message: "Document introuvable" });
        }

        const safePath = resolveSafeDocumentPath(doc.fileName);
        if (!safePath || !fs.existsSync(safePath)) {
            return res.status(404).json({ message: "Fichier introuvable sur le serveur" });
        }

        const safeDownloadName = sanitizeOriginalName(doc.originalName || doc.type);
        res.setHeader("X-Content-Type-Options", "nosniff");
        if (doc.mimeType) {
            res.setHeader("Content-Type", doc.mimeType);
        }
        res.setHeader("Content-Disposition", `inline; filename="${safeDownloadName}"`);
        return res.sendFile(safePath);
    } catch (error) {
        return next(error);
    }
}

export async function getApprovedPsychologists(req, res, next) {
    try {
        const { specialite, mode, search } = req.query;
        const filter = { status: "approved" };

        if (specialite?.trim()) {
            filter.specialite = new RegExp(specialite.trim(), "i");
        }
        if (mode) {
            filter.consultationModes = mode;
        }

        let psychologists = await Psychologist.find(filter)
            .select("-documents")
            .populate("userId", "nom prenom");

        if (search?.trim()) {
            const term = search.trim().toLowerCase();
            psychologists = psychologists.filter((psy) => {
                const fullName = `${psy.userId?.prenom || ""} ${psy.userId?.nom || ""}`.toLowerCase();
                return (
                    fullName.includes(term) ||
                    psy.specialite.toLowerCase().includes(term) ||
                    (psy.description || "").toLowerCase().includes(term)
                );
            });
        }

        return res.status(200).json({ psychologists });
    } catch (error) {
        return next(error);
    }
}

export async function getPsychologistById(req, res, next) {
    try {
        const psychologist = await Psychologist.findOne({
            _id: req.params.id,
            status: "approved"
        })
            .select("-documents")
            .populate("userId", "nom prenom");

        if (!psychologist) {
            return res.status(404).json({ message: "Psychologue introuvable" });
        }

        return res.status(200).json({ psychologist });
    } catch (error) {
        return next(error);
    }
}

export async function getPsychologistAvailability(req, res, next) {
    try {
        const psychologist = await Psychologist.findOne({
            _id: req.params.id,
            status: "approved"
        }).select("availabilities consultationModes");

        if (!psychologist) {
            return res.status(404).json({ message: "Psychologue introuvable" });
        }

        return res.status(200).json({
            availabilities: psychologist.availabilities.filter((slot) => slot.isActive),
            consultationModes: psychologist.consultationModes
        });
    } catch (error) {
        return next(error);
    }
}
