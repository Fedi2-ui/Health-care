import mongoose from "mongoose";

const communityReportSchema = new mongoose.Schema(
    {
        reporterId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        targetType: {
            type: String,
            enum: ["post", "comment"],
            required: true
        },
        targetId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            index: true
        },
        reason: {
            type: String,
            enum: ["harcelement", "contenu_inapproprie", "crise_urgence", "spam", "desinformation", "autre"],
            required: true
        },
        details: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: ""
        },
        status: {
            type: String,
            enum: ["pending", "reviewed", "resolved", "dismissed"],
            default: "pending",
            index: true
        },
        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },
        reviewedAt: {
            type: Date,
            default: null
        },
        resolutionNote: {
            type: String,
            trim: true,
            default: ""
        }
    },
    { timestamps: true }
);

const CommunityReport = mongoose.model("CommunityReport", communityReportSchema);

export default CommunityReport;
