import Appointment from "../models/appointment.model.js";
import Psychologist from "../models/psychologist.model.js";

export async function requestAppointment(req, res, next) {
    try {
        const { psychologistId, scheduledAt, durationMinutes, mode, reason } = req.body;

        const psychologist = await Psychologist.findOne({
            _id: psychologistId,
            status: "approved"
        });
        if (!psychologist) {
            return res.status(404).json({ message: "Psychologue valide introuvable" });
        }

        if (String(psychologist.userId) === req.user.id) {
            return res.status(400).json({ message: "Vous ne pouvez pas prendre rendez-vous avec vous-meme" });
        }

        const requestedDate = new Date(scheduledAt);
        const conflict = await Appointment.findOne({
            psychologistId,
            scheduledAt: requestedDate,
            status: { $in: ["pending", "confirmed"] }
        });

        if (conflict) {
            return res.status(409).json({ message: "Ce creneau est deja reserve" });
        }

        const appointment = await Appointment.create({
            userId: req.user.id,
            psychologistId,
            scheduledAt: requestedDate,
            durationMinutes: durationMinutes || 50,
            mode: mode || psychologist.consultationModes[0] || "en_ligne",
            reason: reason || ""
        });

        return res.status(201).json({
            message: "Demande de rendez-vous envoyee",
            appointment
        });
    } catch (error) {
        return next(error);
    }
}

export async function getMyAppointments(req, res, next) {
    try {
        const filter = { userId: req.user.id };
        if (req.query.status) filter.status = req.query.status;

        const appointments = await Appointment.find(filter)
            .select("-psychologistNotes")
            .populate({
                path: "psychologistId",
                select: "specialite tarif consultationModes",
                populate: { path: "userId", select: "nom prenom" }
            })
            .sort({ scheduledAt: -1 });

        return res.status(200).json({ appointments });
    } catch (error) {
        return next(error);
    }
}

export async function updateMyAppointment(req, res, next) {
    try {
        const { scheduledAt, mode, reason } = req.body;
        const appointment = await Appointment.findOne({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!appointment) {
            return res.status(404).json({ message: "Rendez-vous introuvable" });
        }

        if (!["pending", "confirmed"].includes(appointment.status)) {
            return res.status(400).json({ message: "Ce rendez-vous ne peut plus etre modifie" });
        }

        if (scheduledAt) {
            const newDate = new Date(scheduledAt);
            if (Number.isNaN(newDate.getTime()) || newDate <= new Date()) {
                return res.status(400).json({ message: "La nouvelle date doit etre dans le futur" });
            }
            const conflict = await Appointment.findOne({
                _id: { $ne: appointment._id },
                psychologistId: appointment.psychologistId,
                scheduledAt: newDate,
                status: { $in: ["pending", "confirmed"] }
            });
            if (conflict) {
                return res.status(409).json({ message: "Ce creneau est deja reserve" });
            }
            appointment.scheduledAt = newDate;
            appointment.status = "pending";
        }

        if (mode) appointment.mode = mode;
        if (reason !== undefined) appointment.reason = reason;

        await appointment.save();
        return res.status(200).json({
            message: "Rendez-vous modifie avec succes",
            appointment
        });
    } catch (error) {
        return next(error);
    }
}

export async function cancelAppointment(req, res, next) {
    try {
        const { cancellationReason } = req.body || {};
        const appointment = await Appointment.findById(req.params.id);

        if (!appointment) {
            return res.status(404).json({ message: "Rendez-vous introuvable" });
        }

        const isUserOwner = appointment.userId.toString() === req.user.id;
        let isPsyOwner = false;

        if (req.user.role === "psychologist") {
            const psy = await Psychologist.findOne({ userId: req.user.id });
            isPsyOwner = psy && appointment.psychologistId.toString() === psy.id;
        }

        if (!isUserOwner && !isPsyOwner && req.user.role !== "admin") {
            return res.status(403).json({ message: "Acces refuse" });
        }

        if (["cancelled", "completed", "rejected"].includes(appointment.status)) {
            return res.status(400).json({ message: "Ce rendez-vous ne peut pas etre annule" });
        }

        appointment.status = "cancelled";
        appointment.cancelledBy = isPsyOwner ? "psychologist" : req.user.role === "admin" ? "admin" : "user";
        appointment.cancellationReason = cancellationReason || "";
        await appointment.save();

        return res.status(200).json({
            message: "Rendez-vous annule",
            appointment
        });
    } catch (error) {
        return next(error);
    }
}

export async function getPsychologistAppointments(req, res, next) {
    try {
        const filter = { psychologistId: req.psychologist.id };
        if (req.query.status) filter.status = req.query.status;

        const appointments = await Appointment.find(filter)
            .populate("userId", "nom prenom email telephone")
            .sort({ scheduledAt: 1 });

        return res.status(200).json({ appointments });
    } catch (error) {
        return next(error);
    }
}

export async function respondToAppointment(req, res, next) {
    try {
        const { action, psychologistNotes } = req.body;
        if (!["confirm", "reject"].includes(action)) {
            return res.status(400).json({ message: "Action invalide (confirm ou reject)" });
        }

        const appointment = await Appointment.findOne({
            _id: req.params.id,
            psychologistId: req.psychologist.id,
            status: "pending"
        });

        if (!appointment) {
            return res.status(404).json({ message: "Demande de rendez-vous en attente introuvable" });
        }

        appointment.status = action === "confirm" ? "confirmed" : "rejected";
        appointment.respondedAt = new Date();
        if (psychologistNotes !== undefined) {
            appointment.psychologistNotes = psychologistNotes;
        }
        await appointment.save();

        return res.status(200).json({
            message: action === "confirm" ? "Rendez-vous confirme" : "Rendez-vous refuse",
            appointment
        });
    } catch (error) {
        return next(error);
    }
}

export async function completeAppointment(req, res, next) {
    try {
        const appointment = await Appointment.findOneAndUpdate(
            {
                _id: req.params.id,
                psychologistId: req.psychologist.id,
                status: "confirmed"
            },
            {
                status: "completed",
                ...(req.body?.psychologistNotes !== undefined
                    ? { psychologistNotes: req.body.psychologistNotes }
                    : {})
            },
            { new: true }
        );

        if (!appointment) {
            return res.status(404).json({ message: "Rendez-vous confirme introuvable" });
        }

        return res.status(200).json({
            message: "Rendez-vous marque comme termine",
            appointment
        });
    } catch (error) {
        return next(error);
    }
}
