export type StepType = 
  | 'DIALOGUE'          // Mascotte qui parle + Tap to continue
  | 'INTERACTIVE_PRICE' // Mini-jeu : Voir le prix d'un objet monter (ex: Baguette)
  | 'TIME_MACHINE'      // Le simulateur principal (Caddie qui se vide)
  | 'QUIZ_MULTI'        // Question à choix multiples (Punitif)
  | 'SWIPE_CHOICE'      // Style Tinder (Bonnes/Mauvaises décisions)
  | 'TURN_BATTLE'       // Combat RPG
  | 'CONCLUSION'        // Fin du niveau
  | 'ACTION_REAL'       // Action réelle (Niveau Boss final)
  | 'COMPOUND_INTEREST' // Simulation intérêts composés (Durée)
  | 'RATE_SIMULATION'   // Simulation rendement (Taux)
  | 'DUEL_SIMULATION'   // Comparaison Tôt vs Tard
  | 'RULE_72'           // Règle de 72
  | 'BOSS_SIMULATOR'    // Boss final niveau 2
  | 'INFO_CARD'         // Carte d'info (Level 3)
  | 'RISK_SIMULATION'   // Slider Risque vs Volatilité (Level 3)
  | 'CARD_SELECTION'    // Choix de cartes (Level 3)
  | 'ALLOCATION_BOSS'   // Allocateur d'actifs (Level 3)
  | 'REAL_RATE_SIMULATION' // Taux Réel vs Inflation (Level 4)
  | 'SUBSCRIPTION_CALCULATOR' // Slider Abonnements Zombies (Level 5)
  | 'INFO_SHOCK'            // NOUVEAU : Écran Choc Visuel
  | 'ON_OFF_SIMULATOR'      // NOUVEAU : Simulateur On/Off
  | 'ACTION_CHOICE';          // Choix binaire (Level 5)


export interface GameStep {
  id: string;
  type: StepType;
  content: any; // Données spécifiques (texte, config simu, question...)
}

export interface GameLevel {
  id: string;
  index: number;
  type: 'star' | 'chest';
  title: string;
  description: string;
  xpReward: number;
  energyCost: number;
  steps: GameStep[];
}

export interface Unit {
  id: string;
  title: string;
  description: string;
  headerColor: string;
  textColor: string;
  levels: GameLevel[];
  guideContent?: string[];
}

export interface Chapter {
  id: string;
  title: string;
  minNetWorth: number;
  units: Unit[];
}

// --- CONTENU DU CHAPITRE 1 : L'INFLATION ---

// NIVEAU 1 : L'EXPLORATEUR (Refonte)
const u1_l1: GameLevel = {
  id: 'inf_1',
  index: 1,
  type: 'star',
  title: "L'Explorateur",
  description: "Comprendre le concept en profondeur",
  xpReward: 150,
  energyCost: 10,
  steps: [
    // PHASE A : EXPÉRIMENTATION
    {
      id: 's1',
      type: 'DIALOGUE',
      content: { text: "Soldat ! Aujourd'hui, on s'attaque à un ennemi invisible. Il vole ton argent sans toucher à ton portefeuille." }
    },
    {
      id: 's2',
      type: 'INTERACTIVE_PRICE',
      content: { 
        text: "Regarde le prix de cette baguette évoluer...",
        startYear: 1960,
        endYear: 2024,
        startPrice: 0.05,
        endPrice: 1.30,
        suffix: '€',
        imageType: 'BAGUETTE'
      }
    },
    {
        id: 's2_lesson',
        type: 'DIALOGUE',
        content: { text: "Incroyable non ? C'est la même baguette, mais ton argent a perdu de sa valeur : c'est l'érosion monétaire." }
    },
    {
      id: 's3',
      type: 'TIME_MACHINE',
      content: { 
        text: "Voyons maintenant ton caddie de courses.",
        question: "En quelle année ton argent a-t-il perdu la moitié de sa puissance ?",
        startYear: 1990,
        endYear: 2024,
        initialAmount: 1000,
        targetLossPercentage: 0.50, // 50% de perte
        targetYear: 2024, 
        tolerance: 5,
        mascotFeedback: true // Activation du feedback
      }
    },
    {
        id: 's3_lesson',
        type: 'DIALOGUE',
        content: { text: "C'est l'érosion monétaire. Ce que tu achètes avec 1000€ aujourd'hui nécessitera 2000€ demain." }
    },

    // PHASE B : LE GAUNTLET (Quiz Rapide)
    {
      id: 'q1',
      type: 'QUIZ_MULTI',
      content: {
        question: "Si l'inflation est de 5% et que je cache mon argent sous mon lit...",
        options: ["Je perds de l'argent", "Je garde la même somme", "Je deviens riche"],
        correctAnswer: 0,
        explanation: "Tu as toujours les mêmes billets, mais ils achètent moins de choses."
      }
    },
    {
      id: 'q2',
      type: 'QUIZ_MULTI',
      content: {
        question: "Qui est le pire ennemi de l'épargnant ?",
        options: ["Le banquier", "L'inflation", "Les impôts"],
        correctAnswer: 1,
        explanation: "L'inflation grignote ton épargne chaque année, silencieusement."
      }
    },
    {
      id: 'q3',
      type: 'QUIZ_MULTI',
      content: {
        question: "Comment se protège-t-on de l'inflation ?",
        options: ["En dépensant tout", "En travaillant plus", "En investissant"],
        correctAnswer: 2,
        explanation: "L'investissement permet de faire fructifier ton argent plus vite que l'inflation."
      }
    },

    // PHASE C : LE BOSS FINAL (Le Piège)
    {
      id: 'boss_1',
      type: 'QUIZ_MULTI',
      content: {
        question: "SITUATION RÉELLE : Ta banque te propose un livret à 2%. L'inflation est à 4%. Que se passe-t-il réellement ?",
        options: ["Je gagne 2% de pouvoir d'achat", "Je ne gagne rien (0%)", "Je perds 2% de pouvoir d'achat"],
        correctAnswer: 2,
        explanation: "2% (Gain) - 4% (Perte Inflation) = -2% Réel. Tu t'appauvris !",
        isBoss: true // Indicateur pour UI spécifique si besoin
      }
    },
    
    {
      id: 'end',
      type: 'CONCLUSION',
      content: { text: "Tu as déjoué le piège ! L'inflation est dangereuse, mais maintenant tu sais la repérer." }
    }
  ]
};

// NIVEAU 2 : LA MACHINE À RICHESSE
const u1_l2: GameLevel = {
    id: 'inf_2',
    index: 2,
    type: 'star',
    title: "La Machine à Richesse",
    description: "La Masterclass sur les intérêts composés",
    xpReward: 350,
    energyCost: 15,
    steps: [
        // 1. Intro Storytelling
        {
            id: 'l2_s1',
            type: 'DIALOGUE',
            content: { 
                text: "Ton argent dort à la banque... Il ronfle même ! Réveillons-le pour qu'il travaille à ta place." 
            }
        },
        // 2. Concept Visuel (Bocal vs Arbre) - Via Dialogue pour l'instant
        {
            id: 'l2_s2',
            type: 'DIALOGUE',
            content: { 
                text: "Imagine : Dans un bocal, ton argent stagne (0%). Planté en terre, il devient un arbre qui donne des fruits (8%)." 
            }
        },
        // 3. Interaction 1 : Le Taux (Slider Rendement)
        {
            id: 'l2_s3',
            type: 'RATE_SIMULATION',
            content: {
                text: "Choisis ton rendement. Regarde l'impact sur 20 ans avec 10 000€.",
                initialAmount: 10000,
                duration: 20,
                minRate: 0,
                maxRate: 15
            }
        },
        // 4. Métaphore Boule de Neige
        {
            id: 'l2_s4',
            type: 'DIALOGUE',
            content: { 
                text: "C'est l'Effet Boule de Neige. Plus elle roule, plus elle grossit vite. Tes intérêts gagnent des intérêts !" 
            }
        },
        // 5. Quiz 1
        {
            id: 'l2_s5',
            type: 'QUIZ_MULTI',
            content: {
                question: "Qu'est-ce que les intérêts composés ?",
                options: ["Des intérêts qui s'ajoutent au capital", "Une taxe bancaire", "Un type de prêt"],
                correctAnswer: 0,
                explanation: "Les intérêts de l'année 1 deviennent du capital l'année 2, et génèrent à leur tour des intérêts."
            }
        },
        // 6. Scénario Duel Setup
        {
            id: 'l2_s6',
            type: 'DIALOGUE',
            content: { 
                text: "DUEL ! Lucas (20 ans) met 100€/mois. Marc (40 ans) met 500€/mois. Qui gagnera à 60 ans ?" 
            }
        },
        // 7. Interaction 2 : Le Duel
        {
            id: 'l2_s7',
            type: 'DUEL_SIMULATION',
            content: {
                personA: { name: "Lucas (Tôt)", startAge: 20, monthly: 100 },
                personB: { name: "Marc (Tard)", startAge: 40, monthly: 500 },
                rate: 0.08,
                endAge: 60
            }
        },
        // 8. Leçon
        {
            id: 'l2_s8',
            type: 'DIALOGUE',
            content: { 
                text: "Le temps est plus puissant que l'argent. Lucas a mis beaucoup moins de sa poche, mais il gagne grâce aux années !" 
            }
        },
        // 9. Règle de 72
        {
            id: 'l2_s9',
            type: 'RULE_72',
            content: {
                text: "Astuce magique : La règle de 72. À quelle vitesse ton argent double-t-il ?",
            }
        },
        // 10. Quiz 2
        {
            id: 'l2_s10',
            type: 'QUIZ_MULTI',
            content: {
                question: "Si j'attends 10 ans pour commencer à investir...",
                options: ["Je perds juste 10 ans d'épargne", "Je casse ma boule de neige", "Ce n'est pas grave"],
                correctAnswer: 1,
                explanation: "Les dernières années sont les plus explosives. Retarder le début, c'est couper la partie la plus rentable."
            }
        },
        // 11. Pré-Boss
        {
            id: 'l2_s11',
            type: 'DIALOGUE',
            content: { 
                text: "C'est l'heure du test final. Configure ta propre machine à richesse pour devenir Millionnaire !" 
            }
        },
        // 12. BOSS : Le Simulateur
        {
            id: 'l2_s12',
            type: 'BOSS_SIMULATOR',
            content: {
                targetAmount: 1000000,
                rate: 0.08, // Taux fixe pour simplifier (ou variable si besoin)
                text: "Atteins 1 000 000€ !"
            }
        },
        // 13. Debriefing
        {
            id: 'l2_s13',
            type: 'DIALOGUE',
            content: { 
                text: "Ce n'est pas de la magie, ce sont des maths. Un petit effort régulier devient une fortune avec le temps." 
            }
        },
        // 14. Checklist (Résumé)
        {
            id: 'l2_s14',
            type: 'DIALOGUE',
            content: { 
                text: "Retiens la formule secrète : Temps + Taux + Régularité = Liberté." 
            }
        },
        // 15. Victoire
        {
            id: 'l2_end',
            type: 'CONCLUSION',
            content: { text: "Tu as débloqué le badge 'Boule de Neige' ! Niveau 2 terminé." }
        }
    ]
};

// NIVEAU 3 : CHOISIS TES ARMES (Asset Allocation)
const u1_l3: GameLevel = {
    id: 'inf_3',
    index: 3,
    type: 'star',
    title: "Choisis tes Armes",
    description: "Comprendre le risque et la diversification",
    xpReward: 400,
    energyCost: 15,
    steps: [
        // 1. Intro
        {
            id: 'l3_s1',
            type: 'DIALOGUE',
            content: { text: "Construction en cours ! Pour bâtir ta richesse, il te faut les bons outils. Enfile ton casque 👷." }
        },
        // 2. Concept
        {
            id: 'l3_s2',
            type: 'DIALOGUE',
            content: { text: "Il existe 3 piliers d'investissement : La Sécurité (Défense), La Bourse (Attaque) et l'Exotique (Spéculation)." }
        },
        // 3. Focus Sécurité
        {
            id: 'l3_s3',
            type: 'INFO_CARD',
            content: {
                title: "Le Bouclier (Livrets)",
                description: "Ton épargne de précaution. Disponible tout de suite, mais rapporte peu.",
                risk: 1, // 1/5
                reward: 1, // 1/5
                color: "#10B981", // Green
                icon: "SHIELD"
            }
        },
        // 4. Focus Bourse
        {
            id: 'l3_s4',
            type: 'INFO_CARD',
            content: {
                title: "Le Moteur (Bourse/ETF)",
                description: "Tu achètes des bouts d'entreprises. Ça monte et ça descend, mais sur le long terme, c'est puissant.",
                risk: 3, // 3/5
                reward: 4, // 4/5
                color: "#3B82F6", // Blue
                icon: "TRENDING_UP"
            }
        },
        // 5. Focus Crypto
        {
            id: 'l3_s5',
            type: 'INFO_CARD',
            content: {
                title: "La Fusée (Crypto)",
                description: "Haut potentiel, haut risque. Tu peux tout gagner ou tout perdre. C'est du piment.",
                risk: 5, // 5/5
                reward: 5, // 5/5
                color: "#EF4444", // Red
                icon: "ZAP"
            }
        },
        // 6. Interaction Risque
        {
            id: 'l3_s6',
            type: 'RISK_SIMULATION',
            content: {
                text: "Joue avec le curseur : Vois le lien entre le calme plat et les montagnes russes."
            }
        },
        // 7. Quiz Mental 1
        {
            id: 'l3_s7',
            type: 'QUIZ_MULTI',
            content: {
                question: "Le Livret A (Sécurité) va-t-il me rendre riche ?",
                options: ["Oui, c'est sûr", "Non, il protège juste mon argent", "Seulement si j'y mets tout"],
                correctAnswer: 1,
                explanation: "Avec un taux faible, il protège à peine de l'inflation. Il sert à ne pas perdre, pas à gagner gros."
            }
        },
        // 8. Quiz Mental 2
        {
            id: 'l3_s8',
            type: 'QUIZ_MULTI',
            content: {
                question: "La Bourse, c'est comme le Casino ?",
                options: ["Oui, c'est du hasard", "Non, j'investis dans l'économie", "C'est pire que le casino"],
                correctAnswer: 1,
                explanation: "Au casino, l'avantage est à la maison. En Bourse, l'économie grandit sur le long terme (PIB, profits)."
            }
        },
        // 9. Mini Jeu Selection
        {
            id: 'l3_s9',
            type: 'CARD_SELECTION',
            content: {
                question: "Qui a la meilleure performance historique sur 20 ans ?",
                cards: [
                    { id: 'c1', title: "Livret A", value: "+30%", color: "#10B981", correct: false },
                    { id: 'c2', title: "Or (Gold)", value: "+150%", color: "#F59E0B", correct: false },
                    { id: 'c3', title: "Actions (S&P500)", value: "+450%", color: "#3B82F6", correct: true }
                ],
                explanation: "Les actions sont volatiles mais imbattables sur le très long terme."
            }
        },
        // 10. Diversification
        {
            id: 'l3_s10',
            type: 'DIALOGUE',
            content: { text: "Ne mets jamais tous tes œufs dans le même panier ! Si le panier tombe, tu perds tout." }
        },
        // 11. Mise en garde
        {
            id: 'l3_s11',
            type: 'DIALOGUE',
            content: { text: "Règle d'Or : L'argent dont tu as besoin dans moins de 5 ans ne doit PAS aller en Bourse." }
        },
        // 12. Boss Intro
        {
            id: 'l3_s12',
            type: 'DIALOGUE',
            content: { text: "Chef de chantier ! Voici 10 000€. Construis un portefeuille équilibré pour un profil 'Jeune & Dynamique'." }
        },
        // 13. Boss Allocation
        {
            id: 'l3_s13',
            type: 'ALLOCATION_BOSS',
            content: {
                text: "Répartis les 100% (Total doit faire 100)",
                targetDescription: "Objectif : Majorité en Bourse, un peu de Sécurité, une pincée de Crypto.",
                minStocks: 50,
                maxCrypto: 15,
                minSecurity: 10
            }
        },
        // 14. Checklist
        {
            id: 'l3_s14',
            type: 'DIALOGUE',
            content: { text: "Parfait ! Sécurité pour les coups durs. Bourse pour la retraite. Crypto pour le fun." }
        },
        // 15. Outro
        {
            id: 'l3_s15',
            type: 'CONCLUSION',
            content: { text: "Tu as débloqué le badge 'Architecte'. Tu sais maintenant construire une stratégie." }
        }
    ]
};

// NIVEAU 4 : LE COMBAT FINAL (Taux Réel & Mindset)
const u1_l4: GameLevel = {
    id: 'inf_4',
    index: 4,
    type: 'star',
    title: "Le Combat Final",
    description: "Taux Réel & Mindset d'Investisseur",
    xpReward: 500,
    energyCost: 20,
    steps: [
        // 1. Intro
        {
            id: 'l4_s1',
            type: 'DIALOGUE',
            content: { text: "Dernière ligne droite ! Tu connais les bases, mais l'ennemi (L'Inflation) est sournois. En garde ! ⚔️" }
        },
        // 2. Le Piège
        {
            id: 'l4_s2',
            type: 'DIALOGUE',
            content: { text: "Situation : Ta banque t'offre un super livret à 4%. Tu te dis : 'Génial, je m'enrichis !'" }
        },
        // 3. Le Réveil (Choice)
        {
            id: 'l4_s3',
            type: 'QUIZ_MULTI',
            content: {
                question: "Mais l'inflation est à 6%. Que se passe-t-il réellement ?",
                options: ["Je gagne 4%", "Je perds 2%", "Je stagne"],
                correctAnswer: 1,
                explanation: "C'est mathématique : 4% (Gain) - 6% (Perte Inflation) = -2%. Tu t'appauvris."
            }
        },
        // 4. Formule
        {
            id: 'l4_s4',
            type: 'DIALOGUE',
            content: { text: "C'est le TAUX RÉEL qui compte : Taux Affiché - Inflation = Ce qu'il te reste vraiment." }
        },
        // 5. Simulation Taux Réel
        {
            id: 'l4_s5',
            type: 'REAL_RATE_SIMULATION',
            content: {
                text: "L'inflation est à 5%. Trouve un rendement pour ne pas perdre d'argent.",
                inflation: 5,
                minRate: 0,
                maxRate: 10
            }
        },
        // 6. Ennui Intérieur
        {
            id: 'l4_s6',
            type: 'DIALOGUE',
            content: { text: "Bravo ! Mais l'inflation des prix n'est pas le seul danger. Il y a aussi... l'Inflation du Mode de Vie." }
        },
        // 7. Exemple Visuel
        {
            id: 'l4_s7',
            type: 'DIALOGUE',
            content: { text: "Imagine un sac d'or qui grossit 💰, mais tu achètes une maison encore plus grosse 🏰. Résultat final = 0." }
        },
        // 8. Cas Pratique
        {
            id: 'l4_s8',
            type: 'QUIZ_MULTI',
            content: {
                question: "Paul gagne 2000€ et dépense tout. Il passe à 3000€ et achète une grosse voiture à crédit. Est-il plus riche ?",
                options: ["Oui, belle voiture !", "Non, son patrimoine est nul"],
                correctAnswer: 1,
                explanation: "Il a plus de revenus, mais aussi plus de dettes. Sa richesse nette n'a pas bougé (ou a baissé)."
            }
        },
        // 9. Le Bon Choix
        {
            id: 'l4_s9',
            type: 'QUIZ_MULTI',
            content: {
                question: "Tu reçois une prime de 1000€. Que fait un futur millionnaire ?",
                options: ["Tout flamber", "50% Plaisir / 50% Invest", "Tout garder en Cash"],
                correctAnswer: 1,
                explanation: "L'équilibre est la clé. Profite un peu, mais paie-toi en premier pour le futur."
            }
        },
        // 10. Règle d'Or
        {
            id: 'l4_s10',
            type: 'DIALOGUE',
            content: { text: "Règle d'Or : La vraie richesse, c'est l'écart entre tes revenus et tes dépenses. Augmente l'écart !" }
        },
        // 11. Le Meilleur Bouclier
        {
            id: 'l4_s11',
            type: 'QUIZ_MULTI',
            content: {
                question: "Sur 20 ans, quel est le SEUL actif qui bat l'inflation à coup sûr ?",
                options: ["Le Cash", "Le Livret A", "Les Actions (Bourse)"],
                correctAnswer: 2,
                explanation: "Les actions sont volatiles à court terme, mais c'est le moteur le plus puissant sur le long terme."
            }
        },
        // 12. Mindset
        {
            id: 'l4_s12',
            type: 'QUIZ_MULTI',
            content: {
                question: "CRISE ! La Bourse chute de -20%. Que fais-tu ?",
                options: ["Je vends tout (Peur)", "J'achète en soldes (Opportunité)"],
                correctAnswer: 1,
                explanation: "Quand les prix baissent au supermarché, tu es content. En Bourse, c'est pareil !"
            }
        },
        // 13. Synthèse
        {
            id: 'l4_s13',
            type: 'DIALOGUE',
            content: { text: "Félicitations Soldat. Tu as le savoir technique ET le mental d'acier." }
        },
        // 14. Teasing
        {
            id: 'l4_s14',
            type: 'DIALOGUE',
            content: { text: "Une dernière chose... Quand seras-tu libre ?" }
        },
        // 15. Victoire
        {
            id: 'l4_end',
            type: 'CONCLUSION',
            content: { 
                text: "Niveau 4 Terminé ! Tu es prêt pour la vérité.",
                buttonLabel: "CALCULER MON TTM 🚀"
            }
        }
    ]
};

// NIVEAU 5 : LA CHASSE AU GASPI (Version Finale)
const u1_l5: GameLevel = {
    id: 'inf_5',
    index: 5,
    type: 'star',
    title: "La Chasse au Gaspi",
    description: "Le Vrai Coût",
    xpReward: 300,
    energyCost: 15,
    steps: [
        // 1. Intro
        {
            id: 'l5_s1',
            type: 'DIALOGUE',
            content: { text: "On a vu l'inflation générale. Mais ton pire ennemi, ce sont les 'Abonnements Zombies'. Ceux que tu paies mais n'utilises pas. 🕵️‍♂️" }
        },
        // 2. Le Choc Mathématique (Slider + Feedback Choc)
        {
            id: 'l5_s2',
            type: 'SUBSCRIPTION_CALCULATOR',
            content: {
                text: "Règle le prix d'un de tes abonnements (ex: Netflix, Box, Salle...).",
                min: 5,
                max: 50,
                isFinal: false,
                isShockMode: true // Active le mode "Gros Chiffres Rouges"
            }
        },
        // 3. La Solution On/Off (Slider + Feedback Vert)
        {
            id: 'l5_s3',
            type: 'ON_OFF_SIMULATOR',
            content: {
                title: "La Technique 'On/Off'",
                text: "Tu n'es pas obligé de résilier à vie. Et si tu faisais juste des pauses les mois où tu ne t'en sers pas ?"
            }
        },
        // 4. La Proposition (Engagement)
        {
            id: 'l5_s4',
            type: 'ACTION_CHOICE',
            content: {
                text: "Pour valider ce chapitre, tu dois identifier une dépense et l'optimiser (la couper ou la mettre en pause).",
                choiceA: { label: "J'accepte la mission", action: 'NEXT' }, // NEXT = continue vers l'étape 5
                choiceB: { label: "Je verrai plus tard", action: 'NEXT' }
            }
        },
        // 5. Final (Activation)
        {
            id: 'l5_end',
            type: 'CONCLUSION',
            content: { 
                title: "Mission Ajoutée !",
                titleColor: "#8B5CF6",
                text: "Ta quête 'Chasse au Gaspi' est maintenant active sur ton Tableau de Bord.",
                subText: "Complète-la à ton rythme pour réduire ton TTM et gagner des mois de liberté.",
                buttonLabel: "VOIR MON DASHBOARD 🚀",
                buttonStyle: "GOLD",
                mascotSize: "XXL",
                forceAction: 'LATER'
            }
        }
    ]
};

// NIVEAU "CACHÉ" : VALIDATION DE LA QUÊTE (Active Quest)
export const QUEST_VALIDATION_LEVEL: GameLevel = {
    id: 'quest_val_1',
    index: 99,
    type: 'chest',
    title: "Validation de Mission",
    description: "Confirme ton économie",
    xpReward: 500,
    energyCost: 0,
    steps: [
        {
            id: 'qv_s1',
            type: 'SUBSCRIPTION_CALCULATOR',
            content: {
                text: "Victoire ! Combien as-tu économisé par mois en résiliant ?",
                min: 5,
                max: 100,
                isFinal: true // Application réelle + Validation DONE
            }
        },
        {
            id: 'qv_end',
            type: 'CONCLUSION',
            content: {
                text: "Ton TTM a été mis à jour. L'avenir t'appartient !",
                buttonLabel: "VOIR MON NOUVEAU TTM 🚀"
            }
        }
    ]
};

export const INFLATION_CHAPTER_LEVELS: GameLevel[] = [u1_l1, u1_l2, u1_l3, u1_l4, u1_l5];

export const GENERATED_CONTENT: Chapter[] = [
    {
        id: 'c1',
        title: 'Les Fondations',
        minNetWorth: 0,
        units: [
            {
                id: 'u1',
                title: 'L\'INFLATION',
                description: "Pourquoi l'argent perd de la valeur.",
                headerColor: '#58CC02',
                textColor: '#14532D',
                levels: INFLATION_CHAPTER_LEVELS,
                guideContent: [
                    "L'inflation est la perte du pouvoir d'achat de la monnaie.",
                    "Si tu gardes du cash, tu t'appauvris chaque année.",
                    "Il faut investir pour battre l'inflation."
                ]
            }
        ]
    }
];