import { MOOD_EMOTIONS } from "../models/mood.model.js";

export function validateCreateMood(body = {}) {
    const errors = [];
    if (!body.mood || !MOOD_EMOTIONS.includes(body.mood)) {
        errors.push(`Humeur invalide. Valeurs acceptees: ${MOOD_EMOTIONS.join(", ")}`);
    }
    if (body.intensity !== undefined) {
        const val = Number(body.intensity);
        if (Number.isNaN(val) || val < 1 || val > 10) {
            errors.push("L'intensite doit etre comprise entre 1 et 10");
        }
    }
    if (body.factors !== undefined && !Array.isArray(body.factors)) {
        errors.push("Les facteurs doivent etre une liste");
    }
    return errors;
}

export function validateUpdateMood(body = {}) {
    const errors = [];
    if (body.mood !== undefined && !MOOD_EMOTIONS.includes(body.mood)) {
        errors.push(`Humeur invalide. Valeurs acceptees: ${MOOD_EMOTIONS.join(", ")}`);
    }
    if (body.intensity !== undefined) {
        const val = Number(body.intensity);
        if (Number.isNaN(val) || val < 1 || val > 10) {
            errors.push("L'intensite doit etre comprise entre 1 et 10");
        }
    }
    return errors;
}
