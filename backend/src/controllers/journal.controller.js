import Journal from "../models/journal.model.js";
import Psychologist from "../models/psychologist.model.js";

export async function getJournals(req, res, next) {
    try {
        const { startDate, endDate, tag, search } = req.query;
        const filter = { userId: req.user.id };

        if (tag) {
            filter.tags = tag;
        }

        if (startDate || endDate) {
            filter.date = {};
            if (startDate) filter.date.$gte = new Date(startDate);
            if (endDate) filter.date.$lte = new Date(endDate);
        }

        if (search?.trim()) {
            const regex = new RegExp(search.trim(), "i");
            filter.$or = [{ title: regex }, { content: regex }, { tags: regex }];
        }

        const journals = await Journal.find(filter).sort({ date: -1 });
        return res.status(200).json({ journals });
    } catch (error) {
        return next(error);
    }
}

export async function getSharedJournalsForPsychologist(req, res, next) {
    try {
        // Strict RG03: only explicitly shared, non-private journals addressed to this approved psychologist
        const journals = await Journal.find({
            isPrivate: false,
            sharedWithPsychologistIds: req.psychologist._id
        })
            .populate("userId", "nom prenom email")
            .sort({ date: -1 });

        return res.status(200).json({ journals });
    } catch (error) {
        return next(error);
    }
}

export async function getJournalById(req, res, next) {
    try {
        const journal = await Journal.findById(req.params.id);
        if (!journal) {
            return res.status(404).json({ message: "Entree de journal introuvable" });
        }

        const isOwner = journal.userId.toString() === req.user.id;
        if (isOwner) {
            return res.status(200).json({ journal });
        }

        // Strict privacy: neither psychologists nor admins can access private entries without explicit user authorization
        if (req.user.role === "psychologist" && !journal.isPrivate) {
            const psy = await Psychologist.findOne({ userId: req.user.id, status: "approved" });
            const isExplicitlyAuthorized =
                psy && journal.sharedWithPsychologistIds.some((id) => id.toString() === psy.id);

            if (isExplicitlyAuthorized) {
                return res.status(200).json({ journal });
            }
        }

        return res.status(403).json({
            message: "Acces refuse : les entrees du journal personnel sont strictement privees"
        });
    } catch (error) {
        return next(error);
    }
}

export async function createJournal(req, res, next) {
    try {
        const { title, content, tags, date, isPrivate } = req.body;
        const journal = await Journal.create({
            userId: req.user.id,
            title,
            content,
            tags: tags || [],
            date: date ? new Date(date) : new Date(),
            isPrivate: isPrivate !== undefined ? Boolean(isPrivate) : true
        });

        return res.status(201).json({
            message: "Entree ajoutee au journal",
            journal
        });
    } catch (error) {
        return next(error);
    }
}

export async function updateJournal(req, res, next) {
    try {
        const updates = {};
        for (const field of ["title", "content", "tags", "date", "isPrivate"]) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }
        if (updates.isPrivate === true) {
            updates.sharedWithPsychologistIds = [];
        }

        const journal = await Journal.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.id },
            updates,
            { new: true, runValidators: true }
        );

        if (!journal) {
            return res.status(404).json({ message: "Entree de journal introuvable" });
        }

        return res.status(200).json({
            message: "Entree mise a jour",
            journal
        });
    } catch (error) {
        return next(error);
    }
}

export async function deleteJournal(req, res, next) {
    try {
        const journal = await Journal.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!journal) {
            return res.status(404).json({ message: "Entree de journal introuvable" });
        }

        return res.status(200).json({ message: "Entree supprimee avec succes" });
    } catch (error) {
        return next(error);
    }
}

export async function shareJournalWithPsychologist(req, res, next) {
    try {
        const { psychologistId, share } = req.body;
        if (!psychologistId) {
            return res.status(400).json({ message: "Identifiant du psychologue obligatoire" });
        }

        const journal = await Journal.findOne({ _id: req.params.id, userId: req.user.id });
        if (!journal) {
            return res.status(404).json({ message: "Entree de journal introuvable" });
        }

        if (share === false) {
            journal.sharedWithPsychologistIds = journal.sharedWithPsychologistIds.filter(
                (id) => id.toString() !== psychologistId
            );
            if (journal.sharedWithPsychologistIds.length === 0) {
                journal.isPrivate = true;
            }
        } else {
            const psy = await Psychologist.findOne({ _id: psychologistId, status: "approved" });
            if (!psy) {
                return res.status(404).json({ message: "Psychologue valide introuvable" });
            }
            journal.isPrivate = false;
            if (!journal.sharedWithPsychologistIds.some((id) => id.toString() === psychologistId)) {
                journal.sharedWithPsychologistIds.push(psychologistId);
            }
        }

        await journal.save();
        return res.status(200).json({
            message: share === false ? "Partage revoque" : "Entree partagee avec le psychologue",
            journal
        });
    } catch (error) {
        return next(error);
    }
}
