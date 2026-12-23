import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        psychologistId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Psychologist",
            required: true,
            index: true
        },
        scheduledAt: {
            type: Date,
            required: true,
            index: true
        },
        durationMinutes: {
            type: Number,
            default: 50,
            min: 15,
            max: 180
        },
        mode: {
            type: String,
            enum: ["en_ligne", "presentiel"],
            default: "en_ligne"
        },
        reason: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: ""
        },
        status: {
            type: String,
            enum: ["pending", "confirmed", "rejected", "cancelled", "completed"],
            default: "pending",
            index: true
        },
        cancelledBy: {
            type: String,
            enum: ["user", "psychologist", "admin", null],
            default: null
        },
        cancellationReason: {
            type: String,
            trim: true,
            default: ""
        },
        psychologistNotes: {
            type: String,
            trim: true,
            maxlength: 2000,
            default: ""
        },
        respondedAt: {
            type: Date,
            default: null
        }
    },
    { timestamps: true }
);

const Appointment = mongoose.model("Appointment", appointmentSchema);

export default Appointment;
