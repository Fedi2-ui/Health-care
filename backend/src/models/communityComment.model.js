import mongoose from "mongoose";

const communityCommentSchema = new mongoose.Schema(
    {
        postId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "CommunityPost",
            required: true,
            index: true
        },
        authorId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        parentCommentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "CommunityComment",
            default: null
        },
        content: {
            type: String,
            required: true,
            trim: true,
            maxlength: 2000
        },
        isAnonymous: {
            type: Boolean,
            default: false
        },
        status: {
            type: String,
            enum: ["active", "hidden", "removed"],
            default: "active"
        }
    },
    { timestamps: true }
);

const CommunityComment = mongoose.model("CommunityComment", communityCommentSchema);

export default CommunityComment;
