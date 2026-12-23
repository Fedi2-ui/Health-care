export function validateCreatePost(body = {}) {
    const errors = [];
    if (!body.title?.trim()) errors.push("Le titre de la publication est obligatoire");
    if (!body.content?.trim()) errors.push("Le contenu de la publication est obligatoire");
    return errors;
}

export function validateCreateComment(body = {}) {
    const errors = [];
    if (!body.content?.trim()) errors.push("Le contenu du commentaire est obligatoire");
    return errors;
}

export function validateCreateReport(body = {}) {
    const errors = [];
    if (!["post", "comment"].includes(body.targetType)) {
        errors.push("Type de cible invalide (post ou comment)");
    }
    if (!body.targetId) errors.push("L'identifiant de la cible est obligatoire");
    const allowedReasons = [
        "harcelement",
        "contenu_inapproprie",
        "crise_urgence",
        "spam",
        "desinformation",
        "autre"
    ];
    if (!allowedReasons.includes(body.reason)) {
        errors.push("Motif de signalement invalide");
    }
    return errors;
}
