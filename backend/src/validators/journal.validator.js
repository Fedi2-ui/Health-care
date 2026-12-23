export function validateCreateJournal(body = {}) {
    const errors = [];
    if (!body.title?.trim()) errors.push("Le titre est obligatoire");
    if (!body.content?.trim()) errors.push("Le contenu est obligatoire");
    if (body.tags !== undefined && !Array.isArray(body.tags)) {
        errors.push("Les tags doivent etre une liste");
    }
    return errors;
}
