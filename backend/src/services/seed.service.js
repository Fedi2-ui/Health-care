import Article from "../models/article.model.js";
import Exercise from "../models/exercise.model.js";
import Questionnaire from "../models/questionnaire.model.js";

const DEFAULT_QUESTIONNAIRES = [
    {
        title: "Evaluation indicative du stress",
        slug: "evaluation-stress",
        description: "Evaluez votre niveau de stress percu au cours des deux dernieres semaines.",
        category: "stress",
        questions: [
            {
                text: "A quelle frequence vous etes-vous senti(e) deborde(e) par vos responsabilites ?",
                order: 1,
                options: [
                    { label: "Jamais", score: 0 },
                    { label: "Parfois", score: 1 },
                    { label: "Souvent", score: 2 },
                    { label: "Tres souvent", score: 3 }
                ]
            },
            {
                text: "Avez-vous eu des difficultes a vous detendre en fin de journee ?",
                order: 2,
                options: [
                    { label: "Jamais", score: 0 },
                    { label: "Parfois", score: 1 },
                    { label: "Souvent", score: 2 },
                    { label: "Tres souvent", score: 3 }
                ]
            },
            {
                text: "Vous etes-vous senti(e) irritable ou tendu(e) sans raison apparente ?",
                order: 3,
                options: [
                    { label: "Jamais", score: 0 },
                    { label: "Parfois", score: 1 },
                    { label: "Souvent", score: 2 },
                    { label: "Tres souvent", score: 3 }
                ]
            },
            {
                text: "Avez-vous ressenti des tensions physiques (maux de tete, nuque, estomac) liees au stress ?",
                order: 4,
                options: [
                    { label: "Jamais", score: 0 },
                    { label: "Parfois", score: 1 },
                    { label: "Souvent", score: 2 },
                    { label: "Tres souvent", score: 3 }
                ]
            }
        ],
        scoringRanges: [
            {
                minScore: 0,
                maxScore: 4,
                level: "faible",
                title: "Stress faible",
                interpretation: "Votre niveau de stress semble actuellement modere et bien gere.",
                recommendations: ["Continuez vos habitudes de bien-etre et votre suivi regulier."]
            },
            {
                minScore: 5,
                maxScore: 8,
                level: "modere",
                title: "Stress modere",
                interpretation: "Vous ressentez une certaine pression qui merite des moments de recuperation.",
                recommendations: ["Pratiquez 5 minutes de respiration guidee par jour.", "Accordez-vous des pauses regulieres."]
            },
            {
                minScore: 9,
                maxScore: 12,
                level: "eleve",
                title: "Stress eleve",
                interpretation: "Votre niveau de stress indique une surcharge importante.",
                recommendations: ["Explorez les exercices de relaxation musculaire.", "Envisagez d'en discuter avec un psychologue."]
            }
        ]
    },
    {
        title: "Qualite du sommeil",
        slug: "qualite-sommeil",
        description: "Faites le point sur la qualite et la regularite de votre sommeil.",
        category: "sleep",
        questions: [
            {
                text: "Avez-vous du mal a vous endormir le soir ?",
                order: 1,
                options: [
                    { label: "Jamais", score: 0 },
                    { label: "Parfois", score: 1 },
                    { label: "Souvent", score: 2 },
                    { label: "Toujours", score: 3 }
                ]
            },
            {
                text: "Vous reveillez-vous durant la nuit ?",
                order: 2,
                options: [
                    { label: "Jamais", score: 0 },
                    { label: "1 fois", score: 1 },
                    { label: "2 a 3 fois", score: 2 },
                    { label: "Plus de 3 fois", score: 3 }
                ]
            },
            {
                text: "Vous sentez-vous repose(e) au reveil ?",
                order: 3,
                options: [
                    { label: "Toujours", score: 0 },
                    { label: "Souvent", score: 1 },
                    { label: "Rarement", score: 2 },
                    { label: "Jamais", score: 3 }
                ]
            }
        ],
        scoringRanges: [
            {
                minScore: 0,
                maxScore: 3,
                level: "bon",
                title: "Bon sommeil",
                interpretation: "Votre sommeil parait globalement recuperateur.",
                recommendations: ["Maintenez des horaires de coucher reguliers."]
            },
            {
                minScore: 4,
                maxScore: 6,
                level: "moyen",
                title: "Sommeil perturbe",
                interpretation: "Certains signes montrent un sommeil leger ou fragmente.",
                recommendations: ["Evitez les ecrans 45 minutes avant de dormir.", "Testez nos exercices de sommeil."]
            },
            {
                minScore: 7,
                maxScore: 9,
                level: "faible",
                title: "Sommeil tres perturbe",
                interpretation: "Votre qualite de sommeil semble fortement impactee.",
                recommendations: ["Consultez nos articles sur l'hygiene du sommeil.", "Parlez-en a un professionnel de sante."]
            }
        ]
    },
    {
        title: "Bien-etre emotionnel",
        slug: "bien-etre-emotionnel",
        description: "Evaluez votre equilibre emotionnel et votre vitalite au quotidien.",
        category: "emotional_wellbeing",
        questions: [
            {
                text: "Vous etes-vous senti(e) de bonne humeur et serein(e) recemment ?",
                order: 1,
                options: [
                    { label: "Tout le temps", score: 3 },
                    { label: "Souvent", score: 2 },
                    { label: "Rarement", score: 1 },
                    { label: "Jamais", score: 0 }
                ]
            },
            {
                text: "Avez-vous ressenti de l'interet pour vos activites quotidiennes ?",
                order: 2,
                options: [
                    { label: "Tout le temps", score: 3 },
                    { label: "Souvent", score: 2 },
                    { label: "Rarement", score: 1 },
                    { label: "Jamais", score: 0 }
                ]
            },
            {
                text: "Vous sentez-vous soutenu(e) par votre entourage ?",
                order: 3,
                options: [
                    { label: "Tout le temps", score: 3 },
                    { label: "Souvent", score: 2 },
                    { label: "Rarement", score: 1 },
                    { label: "Jamais", score: 0 }
                ]
            }
        ],
        scoringRanges: [
            {
                minScore: 0,
                maxScore: 3,
                level: "fragile",
                title: "Bien-etre fragile",
                interpretation: "Votre bien-etre emotionnel semble diminue en ce moment.",
                recommendations: ["Prenez soin de vous et n'hesitez pas a solliciter un accompagnement."]
            },
            {
                minScore: 4,
                maxScore: 6,
                level: "modere",
                title: "Bien-etre modere",
                interpretation: "Votre equilibre emotionnel est present mais peut etre renforce.",
                recommendations: ["Utilisez le journal personnel pour exprimer vos ressentis."]
            },
            {
                minScore: 7,
                maxScore: 9,
                level: "eleve",
                title: "Bon bien-etre emotionnel",
                interpretation: "Vous semblez globalement epanoui(e) et serein(e).",
                recommendations: ["Continuez a cultiver vos activites ressourcantes."]
            }
        ]
    },
    {
        title: "Gestion des emotions",
        slug: "gestion-emotions",
        description: "Observez votre capacite a identifier et reguler vos emotions.",
        category: "emotion_management",
        questions: [
            {
                text: "Parvenez-vous a identifier clairement l'emotion que vous ressentez ?",
                order: 1,
                options: [
                    { label: "Toujours", score: 3 },
                    { label: "Souvent", score: 2 },
                    { label: "Parfois", score: 1 },
                    { label: "Rarement", score: 0 }
                ]
            },
            {
                text: "Reussissez-vous a prendre du recul avant de reagir sous le coup d'une emotion forte ?",
                order: 2,
                options: [
                    { label: "Toujours", score: 3 },
                    { label: "Souvent", score: 2 },
                    { label: "Parfois", score: 1 },
                    { label: "Rarement", score: 0 }
                ]
            }
        ],
        scoringRanges: [
            {
                minScore: 0,
                maxScore: 2,
                level: "a_renforcer",
                title: "Regulation emotionnelle a renforcer",
                interpretation: "Il peut etre difficile de prendre du recul face aux emotions intenses.",
                recommendations: ["Essayez l'assistant IA pour nommer vos emotions.", "Pratiquez la meditation de pleine conscience."]
            },
            {
                minScore: 3,
                maxScore: 6,
                level: "bonne",
                title: "Bonne gestion des emotions",
                interpretation: "Vous disposez de bons reperes pour comprendre et reguler vos emotions.",
                recommendations: ["Poursuivez le suivi quotidien de votre humeur."]
            }
        ]
    },
    {
        title: "Estime de soi",
        slug: "estime-de-soi",
        description: "Evaluez le regard que vous portez sur vous-meme et vos capacites.",
        category: "self_esteem",
        questions: [
            {
                text: "Pensez-vous avoir des qualites et des forces personnelles ?",
                order: 1,
                options: [
                    { label: "Tout a fait d'accord", score: 3 },
                    { label: "D'accord", score: 2 },
                    { label: "Plutot pas d'accord", score: 1 },
                    { label: "Pas du tout d'accord", score: 0 }
                ]
            },
            {
                text: "Acceptez-vous vos erreurs avec bienveillance ?",
                order: 2,
                options: [
                    { label: "Tout a fait d'accord", score: 3 },
                    { label: "D'accord", score: 2 },
                    { label: "Plutot pas d'accord", score: 1 },
                    { label: "Pas du tout d'accord", score: 0 }
                ]
            }
        ],
        scoringRanges: [
            {
                minScore: 0,
                maxScore: 2,
                level: "basse",
                title: "Estime de soi fragile",
                interpretation: "Vous semblez parfois severe envers vous-meme.",
                recommendations: ["Notez chaque jour une petite reussite dans votre journal.", "Consultez nos articles sur l'estime de soi."]
            },
            {
                minScore: 3,
                maxScore: 6,
                level: "saine",
                title: "Estime de soi equilibree",
                interpretation: "Vous portez un regard globalement positif et realiste sur vous-meme.",
                recommendations: ["Continuez a entretenir cette bienveillance envers vous-meme."]
            }
        ]
    }
];

const DEFAULT_EXERCISES = [
    {
        title: "Respiration carree (4-4-4-4)",
        slug: "respiration-carree",
        description: "Technique simple de respiration pour calmer rapidement le systeme nerveux.",
        category: "respiration_guidee",
        durationMinutes: 5,
        difficulty: "debutant",
        instructions: [
            "Asseyez-vous confortablement le dos droit.",
            "Inspirez lentement par le nez pendant 4 secondes.",
            "Retenez votre souffle pendant 4 secondes.",
            "Expirez doucement par la bouche pendant 4 secondes.",
            "Attendez 4 secondes poumons vides, puis repetez 6 fois."
        ],
        tags: ["stress", "anxiete", "rapide"]
    },
    {
        title: "Meditation de pleine conscience",
        slug: "meditation-pleine-conscience",
        description: "Recentrez votre attention sur l'instant present et observez vos pensees sans jugement.",
        category: "meditation",
        durationMinutes: 10,
        difficulty: "debutant",
        instructions: [
            "Fermez les yeux et portez attention a votre respiration naturelle.",
            "Observez les sensations de votre corps sur la chaise.",
            "Lorsque votre esprit s'egare, ramenez-le doucement vers le souffle."
        ],
        tags: ["calme", "emotions", "presence"]
    },
    {
        title: "Relaxation musculaire progressive de Jacobson",
        slug: "relaxation-musculaire-jacobson",
        description: "Alternez contraction et relachement musculaire pour evacuer les tensions.",
        category: "relaxation_musculaire",
        durationMinutes: 12,
        difficulty: "intermediaire",
        instructions: [
            "Contractez les epaules vers les oreilles pendant 5 secondes, puis relachez.",
            "Serrez les poings 5 secondes, puis relachez completement.",
            "Ressentez la chaleur et la detente dans chaque groupe musculaire."
        ],
        tags: ["tension", "stress", "corps"]
    },
    {
        title: "Ancrage sensoriel 5-4-3-2-1",
        slug: "ancrage-sensoriel-concentration",
        description: "Exercice de concentration pour sortir des ruminations mentales.",
        category: "concentration",
        durationMinutes: 5,
        difficulty: "debutant",
        instructions: [
            "Nommez 5 choses que vous voyez autour de vous.",
            "Identifiez 4 choses que vous pouvez toucher.",
            "Ecoutez 3 sons distincts.",
            "Percevez 2 odeurs.",
            "Notez 1 gout ou une sensation agreable."
        ],
        tags: ["focus", "anxiete", "ancrage"]
    },
    {
        title: "Ambiance pluie douce en foret",
        slug: "sons-pluie-foret",
        description: "Bruit blanc naturel pour favoriser la detente et reduire la surcharge mentale.",
        category: "sons_relaxants",
        durationMinutes: 15,
        difficulty: "debutant",
        instructions: [
            "Mettez des ecouteurs a volume confortable.",
            "Fermez les yeux et laissez-vous bercer par le rythme regulier de la pluie."
        ],
        tags: ["detente", "bruit blanc"]
    },
    {
        title: "Scan corporel pour le sommeil",
        slug: "scan-corporel-sommeil",
        description: "Preparation douce a l'endormissement en relachant chaque partie du corps.",
        category: "sommeil",
        durationMinutes: 15,
        difficulty: "debutant",
        instructions: [
            "Allongez-vous sur le dos dans le calme.",
            "Relachez le front, la machoire, les epaules, le ventre puis les jambes.",
            "Respirez lentement en allongeant l'expiration."
        ],
        tags: ["sommeil", "soir", "insomnie"]
    }
];

const DEFAULT_ARTICLES = [
    {
        title: "Comprendre et gerer le stress au quotidien",
        slug: "comprendre-gerer-stress",
        summary: "Decouvrez les mecanismes du stress et des techniques concretes pour retrouver votre serenite.",
        content: "Le stress est une reponse naturelle d'adaptation de l'organisme. Lorsqu'il devient chronique, il peut epuiser nos ressources. Identifier ses declencheurs, pratiquer la respiration profonde et fractionner ses objectifs sont des cles efficaces.",
        category: "stress",
        tags: ["stress", "examens", "prevention"],
        readTimeMinutes: 4
    },
    {
        title: "Retrouver un sommeil reparateur",
        slug: "retrouver-sommeil-reparateur",
        summary: "Les bonnes pratiques d'hygiene du sommeil pour mieux s'endormir et recuperer.",
        content: "Un sommeil de qualite repose sur la regularite des horaires, un environnement calme et frais, et une coupure des ecrans avant le coucher.",
        category: "sommeil",
        tags: ["sommeil", "fatigue", "routine"],
        readTimeMinutes: 5
    },
    {
        title: "Mieux identifier et accueillir ses emotions",
        slug: "identifier-accueillir-emotions",
        summary: "Pourquoi nommer ses emotions aide a mieux les reguler au quotidien.",
        content: "Chaque emotion porte une information utile. Tenir un journal emotionnel et pratiquer la pleine conscience permet de passer de la reaction impulsive a la comprehension de soi.",
        category: "emotions",
        tags: ["emotions", "journal", "bien-etre"],
        readTimeMinutes: 4
    }
];

export async function seedInitialData() {
    for (const q of DEFAULT_QUESTIONNAIRES) {
        await Questionnaire.updateOne({ slug: q.slug }, { $setOnInsert: q }, { upsert: true });
    }
    for (const ex of DEFAULT_EXERCISES) {
        await Exercise.updateOne({ slug: ex.slug }, { $setOnInsert: ex }, { upsert: true });
    }
    for (const art of DEFAULT_ARTICLES) {
        await Article.updateOne({ slug: art.slug }, { $setOnInsert: art }, { upsert: true });
    }
}
