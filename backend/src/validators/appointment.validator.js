export function validateCreateAppointment(body = {}) {
    const errors = [];
    if (!body.psychologistId) errors.push("L'identifiant du psychologue est obligatoire");
    if (!body.scheduledAt) {
        errors.push("La date et l'heure du rendez-vous sont obligatoires");
    } else if (Number.isNaN(new Date(body.scheduledAt).getTime())) {
        errors.push("Format de date invalide");
    } else if (new Date(body.scheduledAt) <= new Date()) {
        errors.push("Le rendez-vous doit etre planifie dans le futur");
    }
    if (body.mode !== undefined && !["en_ligne", "presentiel"].includes(body.mode)) {
        errors.push("Mode de consultation invalide");
    }
    return errors;
}
