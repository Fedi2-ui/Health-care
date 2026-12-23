import Questionnaire from "../models/questionnaire.model.js";
import QuestionnaireResult from "../models/questionnaireResult.model.js";

export async function getQuestionnaires(req, res, next) {
    try {
        const filter = { isActive: true };
        if (req.query.category) {
            filter.category = req.query.category;
        }
        const questionnaires = await Questionnaire.find(filter).select("-questions.options.score");
        return res.status(200).json({ questionnaires });
    } catch (error) {
        return next(error);
    }
}

export async function getQuestionnaireById(req, res, next) {
    try {
        const questionnaire = await Questionnaire.findOne({
            _id: req.params.id,
            isActive: true
        });
        if (!questionnaire) {
            return res.status(404).json({ message: "Questionnaire introuvable" });
        }
        return res.status(200).json({ questionnaire });
    } catch (error) {
        return next(error);
    }
}

export async function submitQuestionnaire(req, res, next) {
    try {
        const { answers } = req.body;
        if (!Array.isArray(answers) || answers.length === 0) {
            return res.status(400).json({ message: "Les reponses sont obligatoires" });
        }

        const questionnaire = await Questionnaire.findOne({
            _id: req.params.id,
            isActive: true
        });
        if (!questionnaire) {
            return res.status(404).json({ message: "Questionnaire introuvable" });
        }

        let totalScore = 0;
        let maxPossibleScore = 0;
        const gradedAnswers = [];

        for (const question of questionnaire.questions) {
            const maxOpt = question.options.reduce((max, opt) => Math.max(max, opt.score), 0);
            maxPossibleScore += maxOpt;

            const submitted = answers.find((a) => String(a.questionId) === String(question._id));
            if (!submitted) {
                return res.status(400).json({
                    message: `Reponse manquante pour la question : ${question.text}`
                });
            }

            const chosenOption = question.options.find(
                (opt) => String(opt._id) === String(submitted.optionId)
            );
            if (!chosenOption) {
                return res.status(400).json({
                    message: `Choix de reponse invalide pour la question : ${question.text}`
                });
            }

            totalScore += chosenOption.score;
            gradedAnswers.push({
                questionId: question._id,
                optionId: chosenOption._id,
                score: chosenOption.score
            });
        }

        const matchedRange =
            questionnaire.scoringRanges.find(
                (r) => totalScore >= r.minScore && totalScore <= r.maxScore
            ) || questionnaire.scoringRanges[questionnaire.scoringRanges.length - 1];

        const result = await QuestionnaireResult.create({
            userId: req.user.id,
            questionnaireId: questionnaire._id,
            answers: gradedAnswers,
            totalScore,
            maxPossibleScore,
            level: matchedRange?.level || "indicatif",
            resultTitle: matchedRange?.title || "Resultat indicatif",
            interpretation:
                matchedRange?.interpretation ||
                "Resultat enregistre. Consultez un professionnel pour une evaluation approfondie.",
            recommendations: matchedRange?.recommendations || [],
            disclaimer: questionnaire.disclaimer
        });

        return res.status(201).json({
            message: "Questionnaire soumis avec succes",
            result
        });
    } catch (error) {
        return next(error);
    }
}

export async function getMyQuestionnaireResults(req, res, next) {
    try {
        const results = await QuestionnaireResult.find({ userId: req.user.id })
            .populate("questionnaireId", "title slug category")
            .sort({ completedAt: -1 });

        return res.status(200).json({ results });
    } catch (error) {
        return next(error);
    }
}
