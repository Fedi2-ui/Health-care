import mongoose from "mongoose";

const availabilitySlotSchema = new mongoose.Schema(
    {
        dayOfWeek: { type: Number, required: true, min: 0, max: 6 },
        startTime: { type: String, required: true, trim: true }, // "09:00"
        endTime: { type: String, required: true, trim: true }, // "17:00"
        isActive: { type: Boolean, default: true }
    },
    { _id: true }
);

const psychologistSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true
        },
        specialite: {
            type: String,
            required: true,
            trim: true
        },
        diplome: {
            type: String,
            required: true,
            trim: true
        },
        experience: {
            type: Number,
            min: 0,
            default: 0
        },
        description: {
            type: String,
            trim: true,
            default: ""
        },
        tarif: {
            type: Number,
            min: 0,
            default: 0
        },
        languages: {
            type: [String],
            default: ["Francais"]
        },
        consultationModes: {
            type: [String],
            enum: ["en_ligne", "presentiel"],
            default: ["en_ligne"]
        },
        availabilities: {
            type: [availabilitySlotSchema],
            default: []
        },
        documents: [
            {
                type: {
                    type: String,
                    enum: [
                        "diplome",
                        "identite",
                        "attestation_professionnelle",
                        "attestation_experience"
                    ],
                    required: true
                },
                fileUrl: {
                    type: String,
                    required: true
                },
                fileName: {
                    type: String,
                    default: ""
                },
                originalName: {
                    type: String,
                    default: ""
                },
                mimeType: {
                    type: String,
                    default: ""
                },
                size: {
                    type: Number,
                    default: 0
                },
                uploadedAt: {
                    type: Date,
                    default: Date.now
                }
            }
        ],
        status: {
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "pending"
        },
        rejectionReason: {
            type: String,
            default: null
        },
        verifiedAt: {
            type: Date,
            default: null
        }
    },
    { timestamps: true }
);

const Psychologist = mongoose.model("Psychologist", psychologistSchema);

export default Psychologist;
