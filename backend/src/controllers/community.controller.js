import CommunityComment from "../models/communityComment.model.js";
import CommunityPost from "../models/communityPost.model.js";
import CommunityReport from "../models/communityReport.model.js";

const COMMUNITY_RULES = [
    "Respectez la bienveillance et la confidentialite des echanges.",
    "Aucun jugement, harcelement ou propos discriminatoire ne sera tolere.",
    "Ne donnez pas de diagnostic medical ni de prescription.",
    "En cas de detresse aigue, orientez vers les secours (3114, 15, 112)."
];

function formatPublicPost(postDoc, viewerId) {
    const obj = postDoc.toObject ? postDoc.toObject() : { ...postDoc };
    const isOwner = viewerId && String(obj.authorId?._id || obj.authorId) === String(viewerId);
    const author =
        obj.isAnonymous && !isOwner
            ? { nom: "Membre", prenom: "Anonyme" }
            : obj.authorId;

    return {
        ...obj,
        authorId: author,
        likesCount: Array.isArray(obj.likes) ? obj.likes.length : 0,
        isOwner
    };
}

function formatPublicComment(commentDoc, viewerId) {
    const obj = commentDoc.toObject ? commentDoc.toObject() : { ...commentDoc };
    const isOwner = viewerId && String(obj.authorId?._id || obj.authorId) === String(viewerId);
    const author =
        obj.isAnonymous && !isOwner
            ? { nom: "Membre", prenom: "Anonyme" }
            : obj.authorId;

    return {
        ...obj,
        authorId: author,
        isOwner
    };
}

export function getCommunityRules(req, res) {
    return res.status(200).json({ rules: COMMUNITY_RULES });
}

export async function getPosts(req, res, next) {
    try {
        const filter = { status: "active" };
        if (req.query.category) filter.category = req.query.category;
        if (req.query.tag) filter.tags = req.query.tag;

        const posts = await CommunityPost.find(filter)
            .populate("authorId", "nom prenom role")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            posts: posts.map((p) => formatPublicPost(p, req.user?.id))
        });
    } catch (error) {
        return next(error);
    }
}

export async function getPostById(req, res, next) {
    try {
        const post = await CommunityPost.findOne({ _id: req.params.id, status: "active" }).populate(
            "authorId",
            "nom prenom role"
        );
        if (!post) {
            return res.status(404).json({ message: "Publication introuvable" });
        }

        const comments = await CommunityComment.find({
            postId: post._id,
            status: "active"
        })
            .populate("authorId", "nom prenom role")
            .sort({ createdAt: 1 });

        return res.status(200).json({
            post: formatPublicPost(post, req.user?.id),
            comments: comments.map((c) => formatPublicComment(c, req.user?.id))
        });
    } catch (error) {
        return next(error);
    }
}

export async function createPost(req, res, next) {
    try {
        const { title, content, category, tags, isAnonymous } = req.body;
        const post = await CommunityPost.create({
            authorId: req.user.id,
            title,
            content,
            category: category || "general",
            tags: tags || [],
            isAnonymous: Boolean(isAnonymous)
        });

        return res.status(201).json({
            message: "Publication creee avec succes",
            post
        });
    } catch (error) {
        return next(error);
    }
}

export async function deleteMyPost(req, res, next) {
    try {
        const post = await CommunityPost.findOneAndDelete({
            _id: req.params.id,
            authorId: req.user.id
        });
        if (!post) {
            return res.status(404).json({ message: "Publication introuvable" });
        }
        await CommunityComment.deleteMany({ postId: post._id });
        return res.status(200).json({ message: "Publication supprimee" });
    } catch (error) {
        return next(error);
    }
}

export async function toggleLikePost(req, res, next) {
    try {
        const post = await CommunityPost.findOne({ _id: req.params.id, status: "active" });
        if (!post) {
            return res.status(404).json({ message: "Publication introuvable" });
        }

        const userId = req.user.id;
        const alreadyLiked = post.likes.some((id) => id.toString() === userId);
        if (alreadyLiked) {
            post.likes = post.likes.filter((id) => id.toString() !== userId);
        } else {
            post.likes.push(userId);
        }
        await post.save();

        return res.status(200).json({
            liked: !alreadyLiked,
            likesCount: post.likes.length
        });
    } catch (error) {
        return next(error);
    }
}

export async function createComment(req, res, next) {
    try {
        const { content, parentCommentId, isAnonymous } = req.body;
        const post = await CommunityPost.findOne({ _id: req.params.id, status: "active" });
        if (!post) {
            return res.status(404).json({ message: "Publication introuvable" });
        }

        if (parentCommentId) {
            const parent = await CommunityComment.findOne({
                _id: parentCommentId,
                postId: post._id,
                status: "active"
            });
            if (!parent) {
                return res.status(404).json({ message: "Commentaire parent introuvable" });
            }
        }

        const comment = await CommunityComment.create({
            postId: post._id,
            authorId: req.user.id,
            parentCommentId: parentCommentId || null,
            content,
            isAnonymous: Boolean(isAnonymous)
        });

        await CommunityPost.findByIdAndUpdate(post._id, { $inc: { commentsCount: 1 } });

        return res.status(201).json({
            message: "Commentaire ajoute",
            comment
        });
    } catch (error) {
        return next(error);
    }
}

export async function createReport(req, res, next) {
    try {
        const { targetType, targetId, reason, details } = req.body;

        const targetModel = targetType === "post" ? CommunityPost : CommunityComment;
        const targetExists = await targetModel.findById(targetId);
        if (!targetExists) {
            return res.status(404).json({ message: "Contenu signale introuvable" });
        }

        const report = await CommunityReport.create({
            reporterId: req.user.id,
            targetType,
            targetId,
            reason,
            details: details || ""
        });

        return res.status(201).json({
            message: "Signalement enregistre, merci pour votre vigilance",
            report
        });
    } catch (error) {
        return next(error);
    }
}
