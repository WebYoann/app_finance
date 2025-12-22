import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import {
    BookOpen,
    Check,
    Flame,
    Lock,
    Rocket,
    Star,
    Trophy,
    X,
    Zap
} from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    Image,
    Modal,
    Pressable,
    ScrollView,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import Animated, {
    Easing,
    FadeInDown,
    SlideInRight,
    ZoomIn,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withTiming
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

// Store
import { INFLATION_CHAPTER_LEVELS } from '../../src/data/chapters';
import { useUserStore } from '../../store/useStore';
import GameModal from '../components/GameModal';

const SCREEN_WIDTH = Dimensions.get('window').width;
const LEVEL_VERTICAL_SPACING = 110;
const PATH_AMPLITUDE = 80;

// ==============================================================================
// 1. TYPES & DATA STRUCTURES
// ==============================================================================

type StageType = 'lesson' | 'interactive' | 'quiz' | 'boss' | 'action' | 'input_math' | 'drag_sort';

interface InteractiveData {
    type: 'slider';
    min?: number;
    max?: number;
    suffix?: string;
}

interface DragItem {
    id: string;
    text: string;
    category: 'A' | 'B';
}

interface Stage {
    type: StageType;
    content: string;
    options?: string[];
    correctAnswer?: number;
    mathCorrectAnswer?: number;
    mathPlaceholder?: string;
    dragItems?: DragItem[];
    dragCategories?: { A: string; B: string };
    explanation?: string;
    interactiveData?: InteractiveData;
}

interface Level {
    id: string;
    index: number;
    type: 'star' | 'chest';
    title: string;
    description: string;
    xpReward: number;
    gameLevelId?: string; // Link to new GameEngine data
    stages: Stage[];
}

interface Unit {
    id: string;
    title: string;
    description: string;
    headerColor: string;
    textColor: string;
    levels: Level[];
    guideContent?: string[];
}

interface Chapter {
    id: string;
    title: string;
    minNetWorth: number;
    units: Unit[];
}

// ==============================================================================
// 2. CONTENT GENERATION (CHAPITRE 1 COMPLET)
// ==============================================================================

const generateContent = (netWorth: number): Chapter[] => {
    
    const createStage = (s: Partial<Stage> & { type: StageType, content: string }): Stage => s as Stage;

    // --- UNITÉ 1 : L'INFLATION ---
    const u1_l1: Level = {
        id: 'inf_1', index: 1, type: 'star', title: "L'ennemi invisible", description: "Comprendre l'inflation", xpReward: 150,
        gameLevelId: 'inf_1',
        stages: [] // Old stages ignored
    };

    const u1_l2: Level = {
        id: 'inf_2', index: 2, type: 'star', title: "Pouvoir d'Achat", description: "L'impact réel", xpReward: 100,
        gameLevelId: 'inf_2',
        stages: []
    };

    const u1_l3: Level = {
        id: 'inf_3', index: 3, type: 'star', title: "Les Solutions", description: "Se protéger", xpReward: 100,
        gameLevelId: 'inf_3',
        stages: []
    };

    const u1_l4: Level = {
        id: 'inf_4', index: 4, type: 'star', title: "Mise en Pratique", description: "Simulation", xpReward: 100,
        gameLevelId: 'inf_4',
        stages: []
    };

    const u1_l5: Level = {
        id: 'inf_5', index: 5, type: 'chest', title: "Le Boss : Action", description: "Vérification Réelle", xpReward: 500,
        gameLevelId: 'inf_5',
        stages: []
    };


    // --- UNITÉ 2 : ACTIFS VS PASSIFS ---
    const u2_l1: Level = {
        id: 'ass_1', index: 1, type: 'star', title: "La Définition", description: "La poche", xpReward: 100,
        stages: [
            createStage({ type: 'lesson', content: "Un ACTIF met de l'argent dans ta poche. Un PASSIF en sort." }),
            createStage({ type: 'drag_sort', content: "Trie ces éléments", dragCategories: { A: "ACTIF 💰", B: "PASSIF 💸" }, dragItems: [{id:'1', text:'Abonnement Netflix', category:'B'}, {id:'2', text:'Action Apple', category:'A'}, {id:'3', text:'Crédit Conso', category:'B'}, {id:'4', text:'Appartement loué', category:'A'}] })
        ]
    };

    const u2_l2: Level = {
        id: 'ass_2', index: 2, type: 'star', title: "La Voiture", description: "Le piège classique", xpReward: 100,
        stages: [
            createStage({ type: 'lesson', content: "Une voiture neuve perd 20% de sa valeur dès qu'elle sort du garage." }),
            createStage({ type: 'input_math', content: "Tu achètes une voiture 20 000€. Elle perd 20%. Combien vaut-elle ?", mathCorrectAnswer: 16000, mathPlaceholder: "Valeur restante" }),
            createStage({ type: 'quiz', content: "La voiture est donc généralement...", options: ["Un Actif", "Un Passif"], correctAnswer: 1 })
        ]
    };

    const u2_l3: Level = {
        id: 'ass_3', index: 3, type: 'star', title: "L'Immobilier", description: "Nuance importante", xpReward: 100,
        stages: [
            createStage({ type: 'lesson', content: "L'immobilier n'est pas toujours un actif. Ça dépend si ça te rapporte de l'argent." }),
            createStage({ type: 'quiz', content: "Si tu achètes pour louer et que le loyer couvre tout, c'est...", options: ["Un Actif", "Un Passif"], correctAnswer: 0 }),
            createStage({ type: 'quiz', content: "Si tu achètes ta résidence principale, c'est techniquement...", options: ["Un Passif (au début)", "Un Actif pur"], correctAnswer: 0, explanation: "C'est un passif car tu paies chaque mois sans rien recevoir, même si tu capitalises." })
        ]
    };

    const u2_l4: Level = {
        id: 'ass_4', index: 4, type: 'star', title: "Le Faux Actif", description: "Pièges mentaux", xpReward: 100,
        stages: [
            createStage({ type: 'lesson', content: "Attention aux faux actifs : les objets de collection, les bijoux..." }),
            createStage({ type: 'drag_sort', content: "Vrai ou Faux Actif ?", dragCategories: { A: "VRAI ACTIF", B: "FAUX / SPÉCULATION" }, dragItems: [{id:'1', text:'Montre de Luxe', category:'B'}, {id:'2', text:'ETF World', category:'A'}, {id:'3', text:'Vieux Vin', category:'B'}, {id:'4', text:'Obligations', category:'A'}] })
        ]
    };

    const u2_l5: Level = {
        id: 'ass_5', index: 5, type: 'chest', title: "Le Nettoyage", description: "Action TTM", xpReward: 300,
        stages: [
            createStage({ type: 'lesson', content: "Pour s'enrichir, il faut réduire ses passifs inutiles." }),
            createStage({ type: 'action', content: "Identifie UN abonnement ou une dépense récurrente que tu n'utilises pas assez. Note-le pour le résilier." }),
            createStage({ type: 'quiz', content: "Engagement pris ?", options: ["Oui, je vais le couper"], correctAnswer: 0 })
        ]
    };


    // --- UNITÉ 3 : LE BUDGET 50/30/20 ---
    const u3_l1: Level = {
        id: 'bud_1', index: 1, type: 'star', title: "La Règle d'Or", description: "L'équilibre parfait", xpReward: 100,
        stages: [
            createStage({ type: 'lesson', content: "La règle 50/30/20 est idéale pour gérer son budget sans se priver." }),
            createStage({ type: 'quiz', content: "50% de tes revenus doivent aller vers...", options: ["Tes Besoins", "Tes Envies"], correctAnswer: 0 }),
            createStage({ type: 'quiz', content: "20% doivent aller vers...", options: ["L'Épargne/Investissement", "Les Vacances"], correctAnswer: 0 })
        ]
    };

    const u3_l2: Level = {
        id: 'bud_2', index: 2, type: 'star', title: "Calcul Rapide", description: "Mise en situation", xpReward: 100,
        stages: [
            createStage({ type: 'input_math', content: "Ton salaire est de 2000€. Combien (30%) peux-tu dépenser en Envies (Resto, Loisirs) ?", mathCorrectAnswer: 600, mathPlaceholder: "Montant Envies" }),
            createStage({ type: 'lesson', content: "600€ par mois pour le plaisir ! Tu vois, gérer son budget ce n'est pas se priver." })
        ]
    };

    const u3_l3: Level = {
        id: 'bud_3', index: 3, type: 'star', title: "Pay Yourself First", description: "Le secret", xpReward: 100,
        stages: [
            createStage({ type: 'lesson', content: "Le secret : Paye-toi en premier. L'épargne doit partir dès que le salaire arrive." }),
            createStage({ type: 'interactive', content: "Règle ton épargne idéale sur 20%.", interactiveData: { type: 'slider', min: 0, max: 50, suffix: '%' } })
        ]
    };

    const u3_l4: Level = {
        id: 'bud_4', index: 4, type: 'star', title: "Optimisation", description: "Réduire les fixes", xpReward: 100,
        stages: [
            createStage({ type: 'lesson', content: "Pour augmenter ton épargne sans réduire tes plaisirs, attaque-toi aux 50% de besoins (Assurances, forfaits...)." }),
            createStage({ type: 'quiz', content: "Changer d'assurance auto pour moins cher, c'est...", options: ["Intelligent", "Radin"], correctAnswer: 0 })
        ]
    };

    const u3_l5: Level = {
        id: 'bud_5', index: 5, type: 'chest', title: "L'Automatisation", description: "Action TTM", xpReward: 300,
            stages: [
            createStage({ type: 'lesson', content: "L'automatisation est la clé de la réussite." }),
            createStage({ type: 'action', content: "Configure un virement permanent de 10% de ton salaire vers un compte d'épargne. Fais-le maintenant." }),
            createStage({ type: 'quiz', content: "C'est programmé ?", options: ["C'est fait !"], correctAnswer: 0 })
        ]
    };

    return [
        {
            id: 'ch1', title: "Chapitre 1 : Les Fondations", minNetWorth: 0,
            units: [
                { 
                    id: 'u1', title: "L'Inflation", description: "Pourquoi l'argent perd de la valeur.", headerColor: "#58CC02", textColor: "#2B7300", 
                    guideContent: ["Inflation = Hausse des prix.", "Investir bat l'inflation.", "Garder du cash = Perdre."], 
                    levels: [u1_l1, u1_l2, u1_l3, u1_l4, u1_l5] 
                },
                { 
                    id: 'u2', title: "Actifs vs Passifs", description: "La mécanique de la richesse.", headerColor: "#CE82FF", textColor: "#7000A7", 
                    guideContent: ["Actif = + Argent (Poche).", "Passif = - Argent (Poche).", "La RP est un passif d'usage."], 
                    levels: [u2_l1, u2_l2, u2_l3, u2_l4, u2_l5] 
                },
                { 
                    id: 'u3', title: "Maîtriser son Budget", description: "La règle 50/30/20.", headerColor: "#3B82F6", textColor: "#1E3A8A", 
                    guideContent: ["50% Besoins (Loyer, courses).", "30% Envies (Loisirs).", "20% Épargne (Investissement)."], 
                    levels: [u3_l1, u3_l2, u3_l3, u3_l4, u3_l5] 
                }
            ]
        },
        {
            id: 'ch2', title: "Chapitre 2 : Premiers Pas", minNetWorth: 5000, 
            units: [{ id: 'u4', title: "Épargne de Précaution", description: "Le filet de sécurité.", headerColor: "#F59E0B", textColor: "#78350F", levels: [] }] // Placeholder pour le futur
        }
    ];
};

// ==============================================================================
// 3. UI COMPONENTS
// ==============================================================================

const LoadingScreen = ({ visible, onFinish }: { visible: boolean, onFinish: () => void }) => {
    const TIPS = [
        "Le saviez-vous ? Warren Buffett a acheté sa première action à 11 ans.",
        "Astuce : Paye-toi en premier dès que tu reçois ton salaire.",
        "Info : L'intérêt composé est la 8ème merveille du monde selon Einstein.",
        "Rappel : Un passif enlève de l'argent de ta poche.",
        "Le Livret A ne rend pas riche, il protège juste (un peu) de l'inflation."
    ];
    const tip = useMemo(() => TIPS[Math.floor(Math.random() * TIPS.length)], []);

    const pulseAnim = useSharedValue(1);
    const progressWidth = useSharedValue(0);

    useEffect(() => {
        if (visible) {
             // Reset animations
             progressWidth.value = 0;
             progressWidth.value = withTiming(100, { duration: 3000, easing: Easing.linear });

             pulseAnim.value = withRepeat(
                withSequence(
                    withTiming(1.1, { duration: 800 }),
                    withTiming(1, { duration: 800 })
                ),
                -1,
                true
            );
            const timer = setTimeout(onFinish, 3000);
            return () => clearTimeout(timer);
        }
    }, [visible]);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: pulseAnim.value }]
    }));

    const progressStyle = useAnimatedStyle(() => ({
        width: `${progressWidth.value}%`
    }));

    if (!visible) return null;

    return (
        <Modal visible={visible} animationType="fade" transparent={true}>
             <View className="flex-1 bg-black/80 justify-center items-center px-8 backdrop-blur-md">
                {/* MASCOTTE PULSATION */}
                <Animated.View style={animatedStyle}>
                    <Image 
                        source={require('../../assets/images/coinly/coinly_teaching.png')} 
                        className="w-96 h-96 mb-8" 
                        resizeMode="contain" 
                    />
                </Animated.View>
                
                <Animated.View entering={FadeInDown.delay(300)} className="bg-white p-8 rounded-3xl w-full shadow-lg items-center relative overflow-hidden">
                    {/* Header */}
                    <Text className="text-[#58CC02] font-black uppercase tracking-widest mb-4 text-sm">
                        💡 Le saviez-vous ?
                    </Text>
                    
                    {/* Contenu */}
                    <Text className="text-slate-700 text-center font-bold text-xl leading-8 mb-8 italic">
                        "{tip}"
                    </Text>

                    {/* Barre de Progression */}
                    <View className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                        <Animated.View 
                            className="h-full bg-[#58CC02] rounded-full"
                            style={progressStyle}
                        />
                    </View>
                </Animated.View>
            </View>
        </Modal>
    );
};

const GuideModal = ({ visible, unit, onClose }: { visible: boolean, unit: Unit | null, onClose: () => void }) => {
    if (!unit || !visible) return null;
    return (
        <View style={{position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, zIndex: 9999, elevation: 9999}}>
            <View className="flex-1 bg-black/50 justify-end">
                <Animated.View entering={SlideInRight.springify()} className="bg-white h-[85%] rounded-t-[32px] p-0 overflow-hidden">
                    <View style={{ backgroundColor: unit.headerColor }} className="p-6 pt-8 flex-row items-center justify-between">
                        <View className="flex-1">
                            <Text style={{ color: unit.textColor }} className="font-black text-2xl uppercase mb-1">GUIDE</Text>
                            <Text style={{ color: unit.textColor }} className="font-medium opacity-80 text-sm uppercase tracking-widest">{unit.title}</Text>
                        </View>
                        <TouchableOpacity onPress={onClose} className="bg-white/20 p-2 rounded-full">
                            <X color={unit.textColor} size={24} strokeWidth={3} />
                        </TouchableOpacity>
                    </View>
                    <ScrollView contentContainerStyle={{ padding: 24 }}>
                        <View className="items-center mb-8">
                            <Image source={require('../../assets/images/coinly/coinly_teaching.png')} className="w-72 h-72 mb-4" resizeMode="contain" />
                            <Text className="text-slate-500 font-medium text-center italic">"Voici les points clés à retenir pour maîtriser ce sujet !"</Text>
                        </View>
                        {unit.guideContent?.map((point, i) => (
                            <View key={i} className="flex-row mb-6 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                <View className="bg-white w-8 h-8 rounded-full items-center justify-center shadow-sm mr-4 border border-slate-100">
                                    <Text style={{ color: unit.headerColor }} className="font-black text-lg">{i + 1}</Text>
                                </View>
                                <Text className="flex-1 text-slate-700 font-bold text-lg leading-6">{point}</Text>
                            </View>
                        ))}
                    </ScrollView>
                    <View className="p-6 border-t border-slate-100 pb-28">
                        <TouchableOpacity onPress={onClose} style={{ backgroundColor: unit.headerColor, borderColor: unit.textColor }} className="w-full py-4 rounded-2xl border-b-[6px] active:scale-[0.98] active:translate-y-1">
                            <Text style={{ color: unit.textColor }} className="font-black text-center text-lg uppercase">J'ai compris</Text>
                    </TouchableOpacity>
                    </View>
                </Animated.View>
            </View>
        </View>
    );
};

const LevelNode = ({ level, status, onPress, unitColor, textColor, isBoss }: { level: Level, status: 'locked' | 'current' | 'completed', onPress: () => void, unitColor: string, textColor: string, isBoss: boolean }) => {
    const scale = useSharedValue(1);
    const translateY = useSharedValue(0);
    const borderHeight = useSharedValue(8); // Default border height 8px (Juicy 3D)

    // Animation de rebond pour le Nudge
    const bounceY = useSharedValue(0);
    
    useEffect(() => {
        if (status === 'current') {
            scale.value = withRepeat(withSequence(withTiming(1.05, { duration: 800, easing: Easing.inOut(Easing.ease) }), withTiming(1, { duration: 800, easing: Easing.inOut(Easing.ease) })), -1, true);
            bounceY.value = withRepeat(withSequence(withTiming(-10, { duration: 600, easing: Easing.out(Easing.ease) }), withTiming(0, { duration: 600, easing: Easing.in(Easing.ease) })), -1, true);
        } else {
            scale.value = 1;
            bounceY.value = 0;
        }
    }, [status]);

    const handlePressIn = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        translateY.value = withTiming(8, { duration: 100 });
        borderHeight.value = withTiming(4, { duration: 100 }); // S'enfonce à 4px
    };

    const handlePressOut = () => {
        translateY.value = withTiming(0, { duration: 100 });
        borderHeight.value = withTiming(8, { duration: 100 }); // Revient à 8px
    };

    const animatedStyle = useAnimatedStyle(() => ({ 
        transform: [{ scale: scale.value }, { translateY: translateY.value }],
        borderBottomWidth: borderHeight.value
    }));

    const bounceStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: bounceY.value }]
    }));

    let bgColor = "#E5E7EB"; // Gris par défaut
    let borderColor = "#9CA3AF"; // Gris foncé par défaut
    let iconColor = "#9CA3AF";

    if (status === 'completed') {
        bgColor = "#FFC800"; // Or
        borderColor = "#D97706"; // Or foncé
        iconColor = "#78350F"; // Marron
    } else if (status === 'current') {
        bgColor = unitColor;
        // Approximation d'une couleur plus foncée pour la bordure (hardcodé pour les couleurs principales ou fallback)
        if (unitColor === "#58CC02") borderColor = "#46A302";
        else if (unitColor === "#CE82FF") borderColor = "#A855F7";
        else if (unitColor === "#3B82F6") borderColor = "#2563EB";
        else if (unitColor === "#F59E0B") borderColor = "#D97706";
        else borderColor = textColor;
        iconColor = "#FFFFFF";
    }

    // Force boss visual if isBoss is true (even if locked)
    const showBossVisual = isBoss || level.type === 'chest';
    
    // Taille augmentée et parfaite (80x80)
    const size = showBossVisual ? 90 : 80;
    const radius = size / 2;

    return (
        <View className="items-center justify-center" style={{ height: 130, width: 130 }}>
            {status === 'current' && (
                <Animated.View style={bounceStyle} className="absolute -top-12 z-20 items-center">
                    <View className="bg-white px-4 py-2 rounded-full border-2 border-slate-200 shadow-sm flex-row items-center whitespace-nowrap">
                        <Text style={{ color: unitColor }} className="font-black uppercase text-xs tracking-widest">C'EST PARTI</Text>
                    </View>
                    {/* Triangle CSS */}
                    <View className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-white shadow-sm -mt-[1px]" />
                </Animated.View>
            )}

            <Pressable disabled={status === 'locked'} onPress={onPress} onPressIn={handlePressIn} onPressOut={handlePressOut}>
                <Animated.View style={[animatedStyle, { 
                    width: size, 
                    height: size, 
                    borderRadius: radius, 
                    backgroundColor: bgColor, 
                    borderColor: borderColor, 
                    borderBottomWidth: 5, // Effet 3D subtil
                    justifyContent: 'center', 
                    alignItems: 'center', 
                    shadowColor: "#000", shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.1, shadowRadius: 4 
                }]}>
                    {/* Reflet brillant (Highlight) */}
                    <View className="absolute top-2 left-4 w-5 h-2.5 bg-white/30 rounded-full rotate-45" />
                    
                    {status === 'completed' ? <Check size={36} color={iconColor} strokeWidth={4} /> :
                     showBossVisual ? <Trophy size={40} color={iconColor} fill={iconColor === "#9CA3AF" ? "none" : iconColor} /> : 
                     status === 'locked' ? <Lock size={24} color={iconColor} /> :
                     <Star size={32} color={iconColor} fill={iconColor} />}
                </Animated.View>
            </Pressable>

            {/* TEASING DU BOSS */}
            {showBossVisual && (
                <View className="absolute -bottom-6 bg-yellow-100 px-3 py-1 rounded-full border border-yellow-200 shadow-sm">
                    <Text className="text-[10px] font-black text-yellow-700 uppercase">Gain : -1 semaine</Text>
                </View>
            )}
        </View>
    );
};

const UnitSection = ({ unit, completedLevels, onLevelPress, onGuidePress, locked }: { unit: Unit, completedLevels: string[], onLevelPress: (l: Level) => void, onGuidePress: () => void, locked: boolean }) => {
    const pathD = useMemo(() => {
        let d = "";
        unit.levels.forEach((_, i) => {
            const x = SCREEN_WIDTH / 2 + Math.sin(i * 1.2) * PATH_AMPLITUDE;
            const y = i * LEVEL_VERTICAL_SPACING + 50;
            if (i === 0) d += `M ${x} ${y}`;
            else {
                const prevX = SCREEN_WIDTH / 2 + Math.sin((i - 1) * 1.2) * PATH_AMPLITUDE;
                const prevY = (i - 1) * LEVEL_VERTICAL_SPACING + 50;
                const midY = (prevY + y) / 2;
                d += ` C ${prevX} ${midY}, ${x} ${midY}, ${x} ${y}`;
            }
        });
        return d;
    }, [unit.levels]);

            return (
        <View className="mb-4">
            <View style={{ backgroundColor: unit.headerColor }} className="mx-4 rounded-t-2xl rounded-b-lg p-5 flex-row justify-between items-center mb-4 border-b-4 border-black/10 shadow-sm z-10">
                <View>
                    <Text style={{ color: unit.textColor }} className="font-black text-xl uppercase tracking-wide">{unit.title}</Text>
                    <Text style={{ color: unit.textColor }} className="font-medium opacity-90 text-sm mt-1">{unit.description}</Text>
                </View>
                <TouchableOpacity onPress={onGuidePress} className="bg-white/20 p-2 rounded-full active:bg-white/30 active:scale-95" style={{transform: [{scale: 1}]}}>
                    <BookOpen color={unit.textColor} size={24} strokeWidth={2.5} />
                </TouchableOpacity>
            </View>
            {/* CORRECTION ESPACEMENT : paddingTop 40 pour que le Nudge ne soit pas caché */}
            <View className="relative pb-10 pt-10">
                <View className="absolute top-0 left-0 w-full h-full z-0 pointer-events-none"><Svg width="100%" height="100%"><Path d={pathD} stroke="white" strokeWidth="18" strokeOpacity="0.5" fill="none" strokeLinecap="round" /></Svg></View>
                {unit.levels.map((level, i) => {
                    const isCompleted = completedLevels.includes(level.id);
                    const isUnlocked = !locked && (i === 0 || completedLevels.includes(unit.levels[i-1].id) || completedLevels.includes(level.id));
                    const status = isCompleted ? 'completed' : (isUnlocked ? 'current' : 'locked');
                    const offset = Math.sin(i * 1.2) * PATH_AMPLITUDE;
                    const isBoss = i === unit.levels.length - 1; // Last level is boss
                    return (
                        <View key={level.id} style={{ transform: [{ translateX: offset }] }} className="items-center mb-[10px]">
                            <LevelNode 
                                level={level} 
                                status={status} 
                                onPress={() => onLevelPress(level)} 
                                unitColor={unit.headerColor} 
                                textColor={unit.textColor}
                                isBoss={isBoss}
                    />
                </View>
            );
                })}
            </View>
        </View>
    );
};

// --- MODALS AUXILIAIRES ---
const StartQuestModal = ({ visible, level, onClose, onStart }: any) => { 
    console.log("StartQuestModal render", { visible, levelId: level?.id });

    if (!visible || !level) return null;

    return (
        <View style={{position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, zIndex: 9999, elevation: 9999}}>
             <View className="flex-1 bg-black/50 justify-end">
                <View className="bg-white rounded-t-[32px] p-8 pb-12 items-center w-full">
                    <Text className="text-2xl font-black text-slate-700 mb-2">{level.title}</Text>
                    <Text className="text-slate-500 font-medium text-lg mb-6">{level.description}</Text>
                    {/* <Image source={require('../../assets/images/coinly/coinly.png')} className="w-60 h-60 mb-8" resizeMode="contain" /> */}
                    <TouchableOpacity onPress={onStart} className="w-full bg-[#58CC02] py-4 rounded-2xl border-b-[6px] border-[#46A302] active:scale-[0.98] active:translate-y-1 mb-4">
                        <Text className="text-white font-black text-center text-xl uppercase">C'est parti ! (-1 ⚡️)</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={onClose} className="p-2">
                        <Text className="text-slate-400 font-bold uppercase tracking-widest">Annuler</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    ); 
};
const VictoryModal = ({ visible, level, onContinue }: any) => {
    const insets = useSafeAreaInsets();
    
    return (
        <Modal visible={visible} transparent animationType="fade">
            <View className="flex-1 bg-black/80 justify-center items-center px-4">
                <Animated.View 
                    entering={ZoomIn.springify()} 
                    className="bg-white w-full rounded-[32px] items-center pt-8 px-6 overflow-hidden"
                    style={{ paddingBottom: insets.bottom + 20 }}
                >
                    <Image source={require('../../assets/images/coinly/coinly_happy.png')} className="w-48 h-48 mb-4" resizeMode="contain" />
                    <Text className="text-[#58CC02] font-black text-2xl uppercase mb-1">Niveau Terminé !</Text>
                    
                    <View className="bg-yellow-100 px-8 py-3 rounded-2xl mb-6 border-2 border-yellow-200 mt-2">
                        <Text className="text-yellow-700 font-black text-2xl text-center">+ {level.xpReward} XP</Text>
                    </View>
                    
                    <TouchableOpacity onPress={onContinue} className="bg-[#58CC02] w-full py-4 rounded-2xl border-b-[6px] border-[#46A302] active:scale-[0.98] active:translate-y-1">
                        <Text className="text-white font-black text-center text-xl uppercase">Continuer</Text>
                    </TouchableOpacity>
                </Animated.View>
            </View>
        </Modal>
    );
};
const GameOverModal = ({ visible, onQuit, onWatchAd }: any) => (<Modal visible={visible} transparent animationType="fade"><View className="flex-1 bg-black/90 justify-center items-center px-6"><Animated.View entering={ZoomIn.springify()} className="bg-white w-full rounded-[32px] items-center p-8"><Image source={require('../../assets/images/coinly/coinly_sad.png')} className="w-60 h-60 mb-8" resizeMode="contain" /><Text className="text-3xl font-black text-slate-800 text-center mb-2 uppercase">Plus de vies !</Text><TouchableOpacity onPress={onWatchAd} className="bg-[#58CC02] w-full py-4 rounded-2xl border-b-[6px] border-[#46A302] mb-4"><Text className="text-white font-black text-center text-lg uppercase">Regagner 1 vie</Text></TouchableOpacity><TouchableOpacity onPress={onQuit} className="bg-slate-200 w-full py-4 rounded-2xl border-b-[6px] border-slate-300"><Text className="text-slate-500 font-black text-center text-lg uppercase">Quitter</Text></TouchableOpacity></Animated.View></View></Modal>);

// ==============================================================================
// 5. MAIN SCREEN
// ==============================================================================

export default function QuestsScreen() {
    console.log("QuestsScreen render");
    const { netWorth, lives, streak, completeQuest, timeSaved } = useUserStore();
    const content = useMemo(() => generateContent(netWorth || 0), [netWorth]);
    const insets = useSafeAreaInsets();
    
    const [completedLevels, setCompletedLevels] = useState<string[]>(['inf_0']); 
    const [selectedLevel, setSelectedLevel] = useState<Level | null>(null);
    const [selectedUnitGuide, setSelectedUnitGuide] = useState<Unit | null>(null);
    const [isStartModalVisible, setStartModalVisible] = useState(false);
    const [isGameVisible, setGameVisible] = useState(false);
    const [isLoadingVisible, setLoadingVisible] = useState(false);

    // Animation Pulse pour la fusée
    const pulseAnim = useSharedValue(1);
    useEffect(() => {
        pulseAnim.value = withRepeat(
            withSequence(
                withTiming(1.1, { duration: 800 }),
                withTiming(1, { duration: 800 })
            ),
            -1,
            true
        );
    }, []);

    const pulseStyle = useAnimatedStyle(() => ({
        transform: [{ scale: pulseAnim.value }]
    }));

    const handleLevelPress = (level: Level) => {
        console.log("handleLevelPress called for:", level.id);
        if (lives === 0) {
            // MODE DEBUG : On laisse passer même sans vie pour tester
            // En prod : Alert.alert("Plus de vies !", "Reviens demain ou regarde une pub."); return;
        }
        console.log("Setting selected level and visible true");
        setSelectedLevel(level); 
        // setTimeout pour laisser le temps au state de se mettre à jour avant d'afficher la modal
        setTimeout(() => {
             setStartModalVisible(true);
        }, 50);
    };

    const handleGameComplete = () => {
        if (selectedLevel) {
            setCompletedLevels(prev => [...prev, selectedLevel.id]);
            completeQuest(selectedLevel.xpReward);
            setGameVisible(false); setSelectedLevel(null);
        }
    };

    return (
        <View className="flex-1 bg-[#4EC0E9]">
            <Image source={require('../../assets/images/bg_sky.png')} className="absolute w-full h-full opacity-100" resizeMode="cover" />
            <LinearGradient colors={['rgba(255,255,255,0.8)', 'rgba(255,255,255,0.4)']} style={{ position: 'absolute', width: '100%', height: '100%' }} />

            {/* HEADER GLOBAL - FOCUS GAIN */}
            <View className="flex-row justify-between items-center z-50 px-4 pb-2" style={{ paddingTop: insets.top + 5 }}>
                <View className="flex-row items-center bg-white/90 px-3 py-1.5 rounded-full border border-slate-200 shadow-sm">
                    <Animated.View style={pulseStyle}>
                        <Rocket size={18} color="#0F172A" fill="#0F172A" />
                    </Animated.View>
                    <Text className="text-slate-800 font-black ml-2 text-xs uppercase tracking-wide">
                        {timeSaved || "0"} DE LIBERTÉ
                    </Text>
                </View>
                
                <View className="flex-row items-center">
                    <View className="flex-row items-center bg-white/90 px-2.5 py-1.5 rounded-full border border-slate-200 shadow-sm mr-2">
                        <Flame size={18} color="#F97316" fill="#F97316" />
                        <Text className="text-slate-700 font-bold ml-1.5 text-xs">{streak}</Text>
                   </View>
                    <View className="flex-row items-center bg-white/90 px-2.5 py-1.5 rounded-full border border-slate-200 shadow-sm">
                        <Zap size={18} color="#EAB308" fill="#EAB308" />
                        <Text className="text-slate-700 font-bold ml-1.5 text-xs">{lives}</Text>
                   </View>
               </View>
            </View>

            <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
                {content.map((chapter) => {
                    const isLocked = netWorth < chapter.minNetWorth;
                    return (
                        <View key={chapter.id} className="mb-8">
                            <View className="mx-6 mb-6 border-t-2 border-slate-300/50 pt-4 items-center">
                                <Text className="font-black text-slate-500 uppercase tracking-widest text-xs mb-1">{isLocked ? 'Verrouillé' : 'Chapitre en cours'}</Text>
                                <Text className="font-black text-slate-800 text-xl">{chapter.title}</Text>
                                {isLocked && <View className="bg-slate-200 px-3 py-1 rounded-full mt-2"><Text className="text-xs font-bold text-slate-500">Requis : {chapter.minNetWorth}€</Text></View>}
                            </View>
                            <View className={isLocked ? 'opacity-50 grayscale' : ''} pointerEvents={isLocked ? 'none' : 'auto'}>
                                {chapter.units.map(unit => (
                                    <UnitSection 
                                        key={unit.id} unit={unit} 
                                        completedLevels={completedLevels} 
                                        onLevelPress={handleLevelPress} 
                                        onGuidePress={() => setSelectedUnitGuide(unit)}
                                        locked={isLocked} 
                                    />
                                ))}
                                </View>
                        </View>
                    );
                })}
            </ScrollView>

            <StartQuestModal 
                visible={isStartModalVisible} 
                level={selectedLevel} 
                onClose={() => setStartModalVisible(false)} 
                onStart={() => { 
                    setStartModalVisible(false); 
                    setLoadingVisible(true);
                }} 
            />
            
            <LoadingScreen 
                visible={isLoadingVisible} 
                onFinish={() => { 
                    setLoadingVisible(false); 
                    setGameVisible(true); 
                }} 
            />

            {isGameVisible && (
                <GameModal 
                    level={selectedLevel?.gameLevelId ? INFLATION_CHAPTER_LEVELS.find(l => l.id === selectedLevel.gameLevelId) || null : null} 
                    visible={isGameVisible} 
                    onClose={() => setGameVisible(false)} 
                    onComplete={handleGameComplete} 
                />
            )}
            
            <GuideModal visible={!!selectedUnitGuide} unit={selectedUnitGuide} onClose={() => setSelectedUnitGuide(null)} />
        </View>
    );
}
