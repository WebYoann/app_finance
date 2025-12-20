export type StepType = 
  | 'DIALOGUE'          // Mascotte qui parle + Tap to continue
  | 'INTERACTIVE_PRICE' // Mini-jeu : Voir le prix d'un objet monter (ex: Baguette)
  | 'TIME_MACHINE'      // Le simulateur principal (Caddie qui se vide)
  | 'QUIZ_MULTI'        // Question à choix multiples (Punitif)
  | 'DRAG_SORT'         // Tri rapide (Actifs vs Passifs)
  | 'SWIPE_CHOICE'      // Style Tinder (Bonnes/Mauvaises décisions)
  | 'TURN_BATTLE'       // Combat RPG
  | 'CONCLUSION'        // Fin du niveau
  | 'ACTION_REAL';      // Action réelle (Niveau Boss final)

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

// NIVEAU 1 : L'EXPLORATEUR
const u1_l1: GameLevel = {
  id: 'inf_1',
  index: 1,
  type: 'star',
  title: "L'Explorateur",
  description: "Comprendre le concept en profondeur",
  xpReward: 150,
  energyCost: 10,
  steps: [
    {
      id: 's1',
      type: 'DIALOGUE',
      content: { text: "Soldat ! Aujourd'hui, on s'attaque à un ennemi invisible. Il vole ton argent sans toucher à ton portefeuille." }
    },
    {
      id: 's2',
      type: 'DIALOGUE',
      content: { text: "Pour comprendre, regardons un objet simple : La Baguette de pain." }
    },
    {
      id: 's3',
      type: 'INTERACTIVE_PRICE',
      content: { 
        text: "Avance dans le temps pour voir le prix évoluer.",
        startYear: 1960,
        endYear: 2024,
        startPrice: 0.05,
        endPrice: 1.30,
        suffix: '€',
        imageType: 'BAGUETTE'
      }
    },
    {
        id: 's3_bis',
        type: 'DIALOGUE',
        content: { text: "C'est la même baguette, mais il faut beaucoup plus de pièces pour l'avoir aujourd'hui." }
    },
    {
      id: 's4',
      type: 'QUIZ_MULTI',
      content: {
        question: "Le boulanger est-il devenu un voleur ?",
        options: ["Oui, c'est abusé !", "Non, c'est la monnaie qui vaut moins"],
        correctAnswer: 1,
        explanation: "Le boulanger ne s'enrichit pas forcément plus. C'est l'Euro qui perd de sa puissance d'achat."
      }
    },
    {
      id: 's5',
      type: 'DIALOGUE',
      content: { text: "Exactement. Ce n'est pas le prix qui monte, c'est la valeur de ton euro qui descend." }
    },
    {
      id: 's6',
      type: 'DIALOGUE',
      content: { text: "Maintenant, voyons ce que ça fait à tes économies avec la Machine à Remonter le Temps." }
    },
    {
      id: 's7',
      type: 'TIME_MACHINE',
      content: { 
        text: "Regarde ton caddie se vider avec 1000€.",
        startYear: 1990,
        endYear: 2024,
        initialAmount: 1000,
        targetLossPercentage: 0.50, // 50% de perte
        targetYear: 2024, 
        question: "Place le curseur à l'année où tu as perdu ~50% de pouvoir d'achat.",
        tolerance: 5 
      }
    },
    {
      id: 's8',
      type: 'QUIZ_MULTI',
      content: {
        question: "Si tu avais caché ces 1000€ sous ton matelas en 1990...",
        options: ["Tu as toujours 1000€", "Tu as perdu 500€ de 'vrais' produits"],
        correctAnswer: 1,
        explanation: "Tu as toujours les billets, mais ils permettent d'acheter deux fois moins de choses."
      }
    },
    {
      id: 's9',
      type: 'DIALOGUE',
      content: { text: "C'est ça l'inflation. Un impôt silencieux sur ceux qui gardent du cash." }
    },
    {
      id: 's11',
      type: 'CONCLUSION',
      content: { text: "Tu as compris le problème. Dans les prochains niveaux, nous apprendrons la solution." }
    }
  ]
};

// NIVEAU 2 : LE LABORATOIRE
const u1_l2: GameLevel = {
    id: 'inf_2',
    index: 2,
    type: 'star',
    title: "La Balance Temporelle",
    description: "Projection vers le futur",
    xpReward: 150,
    energyCost: 10,
    steps: [
        {
            id: 'l2_s1',
            type: 'DIALOGUE',
            content: { text: "On a vu le passé. Maintenant, regardons ton futur si tu ne fais rien." }
        },
        {
            id: 'l2_s2',
            type: 'TIME_MACHINE',
            content: {
                text: "Voyage en 2035 avec une inflation de 3%/an.",
                question: "Regarde tes 1000€ fondre.",
                startYear: 2024,
                endYear: 2035,
                initialAmount: 1000,
                targetLossPercentage: 0.28, // ~28% de perte en 11 ans à 3%
                inflationRate: 0.03,
                targetYear: 2035,
                tolerance: 2
            }
        },
        {
            id: 'l2_s3',
            type: 'QUIZ_MULTI',
            content: {
                question: "En 2035, tes 1000€ vaudront environ...",
                options: ["700€ en pouvoir d'achat", "Toujours 1000€", "1300€"],
                correctAnswer: 0,
                explanation: "Avec 3% d'inflation par an, l'argent perd environ 1/3 de sa valeur en 10 ans."
            }
        },
        {
            id: 'l2_s4',
            type: 'CONCLUSION',
            content: { text: "Si tu ne fais rien, tu perds de l'argent à coup sûr." }
        }
    ]
};

// NIVEAU 3 : LE TRI SÉLECTIF
const u1_l3: GameLevel = {
    id: 'inf_3',
    index: 3,
    type: 'star',
    title: "Actifs vs Passifs",
    description: "Trier pour protéger",
    xpReward: 150,
    energyCost: 10,
    steps: [
        {
            id: 'l3_s1',
            type: 'DIALOGUE',
            content: { text: "Pour te protéger, tu dois savoir choisir où mettre ton argent." }
        },
        {
            id: 'l3_s2',
            type: 'DRAG_SORT',
            content: {
                question: "Trie ces éléments : Protège ou Se fait manger ?",
                categories: { left: "Protège (Actif) 🛡️", right: "Se fait manger (Passif) 📉" },
                items: [
                    {id:'1', text:'Livret A (3%)', category:'left'}, // Protège un peu
                    {id:'2', text:'Cash sous matelas', category:'right'},
                    {id:'3', text:'Actions (Bourse)', category:'left'},
                    {id:'4', text:'Compte Courant', category:'right'}
                ]
            }
        },
        {
            id: 'l3_s3',
            type: 'CONCLUSION',
            content: { text: "Bien joué ! L'argent qui dort meurt. L'argent investi travaille." }
        }
    ]
};

// NIVEAU 4 : LE DILEMME
const u1_l4: GameLevel = {
    id: 'inf_4',
    index: 4,
    type: 'star',
    title: "Choix Difficiles",
    description: "Lutter contre les tentations",
    xpReward: 150,
    energyCost: 10,
    steps: [
        {
            id: 'l4_s1',
            type: 'DIALOGUE',
            content: { text: "L'inflation pousse à dépenser tout de suite. Résiste !" }
        },
        {
            id: 'l4_s2',
            type: 'SWIPE_CHOICE',
            content: {
                cards: [
                    { id: 'c1', text: "Nouvel iPhone à crédit ?", correctSwipe: 'left', explanation: "Mauvaise dette + Passif qui décote !" },
                    { id: 'c2', text: "Investir 50€ par mois en ETF ?", correctSwipe: 'right', explanation: "Excellent début !" },
                    { id: 'c3', text: "Garder 10 000€ sur compte courant ?", correctSwipe: 'left', explanation: "Tu perds ~300€ par an en pouvoir d'achat." }
                ]
            }
        },
        {
            id: 'l4_s3',
            type: 'CONCLUSION',
            content: { text: "Tes choix quotidiens déterminent ta richesse future." }
        }
    ]
};

// NIVEAU 5 : LE COMBAT FINAL
const u1_l5: GameLevel = {
    id: 'inf_5',
    index: 5,
    type: 'star',
    title: "L'Hydre Inflation",
    description: "Combat Final",
    xpReward: 300,
    energyCost: 15,
    steps: [
        {
            id: 'l5_s1',
            type: 'DIALOGUE',
            content: { text: "Prêt pour le test final ? L'Hydre Inflation est là." }
        },
        {
            id: 'l5_s2',
            type: 'TURN_BATTLE',
            content: {
                bossName: "Inflation",
                bossHP: 50,
                playerHP: 50,
                deck: [
                    { id: 'd1', label: "Attendre", damage: 0, selfDamage: 10, description: "L'inflation te grignote" },
                    { id: 'd2', label: "Investir ETF", damage: 15, selfDamage: 2, description: "Risque court terme, gain long terme" },
                    { id: 'd3', label: "Livret A", damage: 5, selfDamage: 0, description: "Protection basique" }
                ]
            }
        },
        {
            id: 'l5_s3',
            type: 'CONCLUSION',
            content: { text: "Tu as vaincu la bête ! Tu sais maintenant comment te protéger." }
        }
    ]
};

// NIVEAU 6 : BOSS ACTION RÉELLE
const u1_l6: GameLevel = {
    id: 'inf_6',
    index: 6,
    type: 'chest',
    title: "Passe à l'Action",
    description: "Application réelle",
    xpReward: 1000,
    energyCost: 0, // Gratuit car c'est une action
    steps: [
        {
            id: 'l6_s1',
            type: 'ACTION_REAL',
            content: {
                text: "Ta mission : Ouvre ton application bancaire et vérifie combien tu as sur ton compte courant.",
                actionLabel: "C'est fait",
                subText: "Si > 2000€, pense à déplacer l'excédent vers un Livret ou PEA."
            }
        },
        {
            id: 'l6_s2',
            type: 'CONCLUSION',
            content: { text: "Félicitations ! Tu as terminé le Chapitre 1 : L'INFLATION." }
        }
    ]
};

export const INFLATION_CHAPTER_LEVELS: GameLevel[] = [u1_l1, u1_l2, u1_l3, u1_l4, u1_l5, u1_l6];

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
