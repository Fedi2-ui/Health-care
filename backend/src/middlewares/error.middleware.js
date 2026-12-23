export function notFoundHandler(req, res) {
    res.status(404).json({
        message: `Route introuvable: ${req.method} ${req.originalUrl}`
    });
}

export function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }

    if (err.name === "ValidationError") {
        return res.status(400).json({ message: err.message });
    }

    if (err.name === "MulterError") {
        const message =
            err.code === "LIMIT_FILE_SIZE"
                ? "Le fichier depasse la taille maximale autorisee (5 Mo)"
                : err.code === "LIMIT_FILE_COUNT"
                  ? "Nombre maximal de fichiers depasse (4 maximum)"
                  : "Erreur lors de l'envoi du fichier";
        return res.status(400).json({ message });
    }

    if (err.name === "CastError") {
        return res.status(400).json({ message: "Identifiant invalide" });
    }

    if (err.code === 11000) {
        const duplicateField = Object.keys(err.keyPattern || {})[0] || "champ";
        return res.status(409).json({
            message: `Une ressource avec ce ${duplicateField} existe deja`
        });
    }

    const statusCode = err.statusCode || 500;
    const message = statusCode >= 500 ? "Erreur interne du serveur" : err.message;

    return res.status(statusCode).json({
        message,
        ...(process.env.NODE_ENV === "development" && statusCode >= 500 ? { error: err.message } : {})
    });
}
