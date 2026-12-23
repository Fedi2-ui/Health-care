import Article from "../models/article.model.js";
import Exercise from "../models/exercise.model.js";

const CRISIS_KEYWORDS = [
    "suicide",
    "suicider",
    "me tuer",
    "envie de mourir",
    "plus envie de vivre",
    "en finir",
    "automutilation",
    "me faire du mal",
    "me blesser",
    "overdose"
];

const EMOTION_RULES = [
    {
        emotion: "stress",
        keywords: ["stress", "stresse", "stressé", "pression", "examen", "examens", "deborde", "débordé", "surcharge"],
        exerciseCategory: "respiration_guidee",
        articleCategory: "stress"
    },
    {
        emotion: "anxiete",
        keywords: ["anxieux", "anxieuse", "anxiete", "anxiété", "angoisse", "panique", "peur", "inquiet"],
        exerciseCategory: "respiration_guidee",
        articleCategory: "anxiete"
    },
    {
        emotion: "sommeil",
        keywords: ["sommeil", "dormir", "insomnie", "fatigue", "fatigué", "cauchemar", "reveil", "réveil"],
        exerciseCategory: "sommeil",
        articleCategory: "sommeil"
    },
    {
        emotion: "tristesse",
        keywords: ["triste", "tristesse", "deprime", "déprimé", "pleurer", "vide", "seul", "solitude"],
        exerciseCategory: "meditation",
        articleCategory: "emotions"
    },
    {
        emotion: "colere",
        keywords: ["colere", "colère", "enerve", "énervé", "frustre", "frustré", "rage", "agace"],
        exerciseCategory: "relaxation_musculaire",
        articleCategory: "emotions"
    },
    {
        emotion: "concentration",
        keywords: ["concentrer", "concentration", "distrait", "distraction", "focus", "etudier", "étudier"],
        exerciseCategory: "concentration",
        articleCategory: "pleine_conscience"
    },
    {
        emotion: "estime",
        keywords: ["confiance", "estime", "nul", "incapable", "echec", "échec", "valeur"],
        exerciseCategory: "meditation",
        articleCategory: "estime_de_soi"
    }
];

function normalizeText(text) {
    return String(text || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
}

export function detectCrisis(message) {
    const normalized = normalizeText(message);
    return CRISIS_KEYWORDS.some((kw) => normalized.includes(normalizeText(kw)));
}

export function detectEmotions(message) {
    const normalized = normalizeText(message);
    const matched = [];

    for (const rule of EMOTION_RULES) {
        if (rule.keywords.some((kw) => normalized.includes(normalizeText(kw)))) {
            matched.push(rule);
        }
    }

    return matched;
}

export async function generateAssistantReply(userMessage) {
    if (detectCrisis(userMessage)) {
        return {
            content:
                "Je percois une grande detresse dans votre message. Vous n'etes pas seul(e), mais je suis un assistant virtuel et je ne peux pas gerer une situation d'urgence.\n\n" +
                "Veuillez contacter immediatement une aide humaine :\n" +
                "- **3114** : Numero national de prevention du suicide (24h/24, 7j/7, gratuit en France)\n" +
                "- **15** (SAMU) ou **112** (Urgences europeennes)\n" +
                "- **09 72 39 40 50** (SOS Amitie)\n\n" +
                "Si vous le pouvez, parlez-en des maintenant a un proche, un medecin ou un psychologue.",
            detectedEmotions: ["detresse"],
            isCrisis: true,
            suggestProfessionalHelp: true,
            suggestedExercises: [],
            suggestedArticles: []
        };
    }

    const matchedRules = detectEmotions(userMessage);
    const detectedEmotions = matchedRules.map((r) => r.emotion);
    const wantsProfessional = normalizeText(userMessage).includes("psychologue") ||
        normalizeText(userMessage).includes("therapeute") ||
        normalizeText(userMessage).includes("rendez-vous") ||
        normalizeText(userMessage).includes("aide professionnelle");

    const exerciseCategories = [...new Set(matchedRules.map((r) => r.exerciseCategory))];
    const articleCategories = [...new Set(matchedRules.map((r) => r.articleCategory))];

    const [suggestedExercises, suggestedArticles] = await Promise.all([
        Exercise.find({
            isActive: true,
            ...(exerciseCategories.length > 0 ? { category: { $in: exerciseCategories } } : {})
        })
            .select("_id title category durationMinutes")
            .limit(2),
        Article.find({
            isPublished: true,
            ...(articleCategories.length > 0 ? { category: { $in: articleCategories } } : {})
        })
            .select("_id title category readTimeMinutes")
            .limit(2)
    ]);

    let content = "";

    if (detectedEmotions.includes("stress") || detectedEmotions.includes("anxiete")) {
        content =
            "Je comprends que vous ressentiez du stress ou de l'anxiete en ce moment. C'est une reaction normale face a la pression, et vous faites bien d'en parler.\n\n" +
            "Pour vous apaiser immediatement, essayez la **respiration carree (4-4-4-4)** : inspirez 4 secondes, retenez 4 secondes, expirez 4 secondes, puis attendez 4 secondes avant de recommencer pendant 3 minutes.\n\n" +
            "Je vous recommande aussi les exercices de relaxation et les articles ci-dessous. ";
    } else if (detectedEmotions.includes("sommeil")) {
        content =
            "Les difficultes de sommeil affectent fortement l'energie et l'equilibre emotionnel. Instaurer une routine calme 30 minutes avant le coucher (sans ecrans) et pratiquer une relaxation corporelle peut aider.\n\n" +
            "Voici quelques ressources adaptees pour favoriser l'endormissement. ";
    } else if (detectedEmotions.includes("tristesse") || detectedEmotions.includes("estime")) {
        content =
            "Merci de partager ce que vous ressentez. Traverser des moments de tristesse ou de doute est humain. Prenez le temps d'accueillir vos emotions avec bienveillance, par exemple en les ecrivant dans votre journal personnel.\n\n" +
            "Si ce sentiment persiste, echanger avec un psychologue peut vous apporter un soutien precieux. ";
    } else if (detectedEmotions.includes("colere")) {
        content =
            "La colere ou la frustration signalent souvent un besoin non satisfait ou une limite depassee. Avant de reagir, accordez-vous quelques minutes pour relacher la tension physique par la respiration ou la relaxation musculaire. ";
    } else if (detectedEmotions.includes("concentration")) {
        content =
            "Lorsque l'esprit est disperse, revenir a une seule tache courte (par exemple 15 minutes de concentration suivies d'une pause) aide beaucoup. Un court exercice de pleine conscience peut vous recentrer. ";
    } else {
        content =
            "Je suis la pour vous ecouter et vous accompagner dans votre bien-etre psychologique. Pouvez-vous m'en dire un peu plus sur ce que vous ressentez aujourd'hui (stress, fatigue, sommeil, emotions) ?\n\n" +
            "Je peux vous proposer des exercices de respiration, des articles educatifs ou vous orienter vers un psychologue si besoin. ";
    }

    const suggestProfessionalHelp =
        wantsProfessional ||
        detectedEmotions.includes("tristesse") ||
        detectedEmotions.includes("anxiete");

    if (suggestProfessionalHelp) {
        content +=
            "\n\nSi vous souhaitez un accompagnement personnalise, vous pouvez consulter la liste de nos psychologues verifies pour prendre rendez-vous.";
    }

    content +=
        "\n\n*Rappel : cet assistant fournit des conseils generaux de bien-etre et ne pose aucun diagnostic medical.*";

    return {
        content,
        detectedEmotions,
        isCrisis: false,
        suggestProfessionalHelp,
        suggestedExercises: suggestedExercises.map((e) => e._id),
        suggestedArticles: suggestedArticles.map((a) => a._id)
    };
}
