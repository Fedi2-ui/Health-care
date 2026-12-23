const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegister(body = {}) {
    const errors = [];
    if (!body.nom?.trim()) errors.push("Le nom est obligatoire");
    if (!body.prenom?.trim()) errors.push("Le prenom est obligatoire");
    if (!body.email?.trim() || !EMAIL_REGEX.test(body.email.trim())) {
        errors.push("Adresse e-mail invalide");
    }
    if (!body.password || String(body.password).length < 6) {
        errors.push("Le mot de passe doit contenir au moins 6 caracteres");
    }
    if (!body.telephone?.trim()) errors.push("Le numero de telephone est obligatoire");
    if (body.role !== undefined && !["user", "psychologist"].includes(body.role)) {
        errors.push("Role invalide pour l'inscription");
    }
    return errors;
}

export function validateLogin(body = {}) {
    const errors = [];
    if (!body.email?.trim()) errors.push("L'adresse e-mail est obligatoire");
    if (!body.password) errors.push("Le mot de passe est obligatoire");
    return errors;
}

export function validateResetPassword(body = {}) {
    const errors = [];
    if (!body.token?.trim()) errors.push("Le jeton de reinitialisation est obligatoire");
    if (!body.newPassword || String(body.newPassword).length < 6) {
        errors.push("Le nouveau mot de passe doit contenir au moins 6 caracteres");
    }
    return errors;
}

export function validateChangePassword(body = {}) {
    const errors = [];
    if (!body.currentPassword) errors.push("Le mot de passe actuel est obligatoire");
    if (!body.newPassword || String(body.newPassword).length < 6) {
        errors.push("Le nouveau mot de passe doit contenir au moins 6 caracteres");
    }
    return errors;
}
