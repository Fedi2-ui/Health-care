import mongoose from "mongoose";

const communityPostSchema = new mongoose.Schema(
    {
        authorId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200
        },
        content: {
            type: String,
            required: true,
            trim: true,
            maxlength: 5000
        },
        category: {
            type: String,
            enum: ["soutien", "temoignage", "conseils", "question", "general"],
            default: "general"
        },
        tags: {
            type: [String],
            default: []
        },
        isAnonymous: {
            type: Boolean,
            default: false
        },
        status: {
            type: String,
            enum: ["active", "hidden", "removed"],
            default: "active",
            index: true
        },
        moderationNote: {
            type: String,
            default: null
        },
        likes: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User"
            }
        ],
        commentsCount: {
            type: Number,
            default: 0
        }
    },
    { timestamps: true }
);

const CommunityPost = mongoose.model("CommunityPost", communityPostSchema);

export default CommunityPost;
