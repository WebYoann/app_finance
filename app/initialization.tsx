import { clsx } from 'clsx';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { Lock, Rocket, ShieldCheck, Trophy, User } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StatusBar,
    Text,
    TouchableOpacity,
    UIManager,
    View,
} from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
    Easing,
    runOnJS,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSpring,
    withTiming
} from 'react-native-reanimated';
import { useUserStore } from '../store/useStore';

// Enable LayoutAnimation on Android
if (Platform.OS === 'android') {
    if (UIManager.setLayoutAnimationEnabledExperimental) {
        UIManager.setLayoutAnimationEnabledExperimental(true);
    }
}

// -----------------------------------------------------------------------------
// CONFIGURATION DYNAMIQUE PAR CLASSE
// -----------------------------------------------------------------------------
const PROFILE_CONFIG = {
    STUDENT: {
        patrimoine: { max: 15000, step: 50 },
        epargne: { max: 1000, step: 10 }
    },
    PRO: {
        patrimoine: { max: 150000, step: 500 },
        epargne: { max: 5000, step: 50 }
    },
    ENTREPRENEUR: {
        patrimoine: { max: 1000000, step: 1000 },
        epargne: { max: 20000, step: 100 }
    }
};

// -----------------------------------------------------------------------------
// COMPOSANT CUSTOM SLIDER (Juicy & Smart)
// -----------------------------------------------------------------------------
interface ChunkySliderProps {
    value: number;
    min: number;
    max: number;
    step: number;
    onChange: (val: number) => void;
    trackColor: string;
    isLocked?: boolean;
}

const ChunkySlider = ({ value, min, max, step, onChange, trackColor, isLocked = false }: ChunkySliderProps) => {
    const [width, setWidth] = useState(0);
    const progress = useSharedValue(0);
    const context = useSharedValue(0);

    useEffect(() => {
        const clamped = Math.min(Math.max(value, min), max);
        const newProgress = (clamped - min) / (max - min);
        progress.value = withSpring(newProgress, { damping: 20 });
    }, [value, min, max]);

    const pan = Gesture.Pan()
        .enabled(!isLocked)
        .onBegin(() => {
            context.value = progress.value;
        })
        .onUpdate((e) => {
            if (width === 0) return;
            const change = e.translationX / width;
            let newProgress = context.value + change;
            newProgress = Math.min(Math.max(newProgress, 0), 1);
            progress.value = newProgress;
            
            const rawValue = min + newProgress * (max - min);
            const steppedValue = Math.round(rawValue / step) * step;
            
            if (steppedValue !== value) {
                runOnJS(onChange)(steppedValue);
                runOnJS(Haptics.selectionAsync)();
            }
        });

    const animatedFillStyle = useAnimatedStyle(() => ({
        width: `${progress.value * 100}%`,
    }));

    const animatedThumbStyle = useAnimatedStyle(() => ({
        left: `${progress.value * 100}%`,
        transform: [{ translateX: -16 }, { scale: isLocked ? 1 : 1.1 }]
    }));

    return (
        <View 
            className="h-10 justify-center mb-1" 
            onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        >
            {/* Track */}
            <View className="h-5 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                <Animated.View 
                    className="h-full" 
                    style={[animatedFillStyle, { backgroundColor: isLocked ? '#94A3B8' : trackColor }]} 
                />
            </View>

            {/* Thumb (Cercle ou Cadenas) */}
            <GestureDetector gesture={pan}>
                <Animated.View 
                    className={clsx(
                        "absolute w-8 h-8 rounded-full items-center justify-center shadow-sm elevation-4 border-4",
                        isLocked ? "bg-slate-200 border-slate-300" : "bg-white border-white"
                    )}
                    style={[
                        animatedThumbStyle, 
                        { 
                            top: 4, 
                            backgroundColor: isLocked ? '#E2E8F0' : trackColor 
                        }
                    ]} 
                >
                    {isLocked && (
                        <Lock size={14} color="#64748B" />
                    )}
                </Animated.View>
            </GestureDetector>
        </View>
    );
};

// -----------------------------------------------------------------------------
// COMPOSANT SMART INPUT (Label + Input Box + Slider)
// -----------------------------------------------------------------------------
interface SmartInputProps {
    label: string;
    value: number;
    onChange: (val: number) => void;
    min: number;
    max: number;
    step: number;
    unit?: string;
    trackColor: string;
    isLocked?: boolean;
    lockedMessage?: string;
}

const SmartInput = ({
    label,
    value,
    onChange,
    min,
    max,
    step,
    unit = "",
    trackColor,
    isLocked = false,
    lockedMessage
}: SmartInputProps) => {

    const opacity = isLocked ? 0.7 : 1;
    const formattedValue = value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");

    return (
        <View className="mb-6" style={{ opacity }}>
            {/* Header: Label + Input Look */}
            <View className="flex-row justify-between items-center mb-3">
                <View>
                    <Text className="text-slate-500 font-bold text-xs uppercase tracking-wider">
                        {label}
                    </Text>
                    {isLocked && lockedMessage && (
                        <Text className="text-slate-400 text-[10px] font-bold mt-0.5">{lockedMessage}</Text>
                    )}
                </View>

                {/* Value Display (Style Input) */}
                <View className="flex-row items-center bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 min-w-[80px] justify-end">
                    <Text className="text-xl font-black text-slate-800 leading-none">
                        {formattedValue}
                    </Text>
                    {unit ? (
                        <Text className="text-slate-400 font-bold text-xs ml-1 pt-1">{unit}</Text>
                    ) : null}
                </View>
            </View>

            {/* Slider */}
            <ChunkySlider 
                value={value}
                min={min}
                max={max}
                step={step}
                onChange={onChange}
                trackColor={trackColor}
                isLocked={isLocked}
            />

            {/* Bornes */}
            {!isLocked && (
                <View className="flex-row justify-between px-1">
                    <Text className="text-slate-300 font-bold text-[9px]">{min}</Text>
                    <Text className="text-slate-300 font-bold text-[9px]">{max}</Text>
                </View>
            )}
        </View>
    );
};

// -----------------------------------------------------------------------------
// MAIN SCREEN
// -----------------------------------------------------------------------------

export default function InitializationScreen() {
    const router = useRouter();
    const setInitializationData = useUserStore((state) => state.setInitializationData);
    const completeOnboarding = useUserStore((state) => state.completeOnboarding);
    const userClass = useUserStore((state) => state.userClass);
    
    // Logique Etudiant (Conditionnelle)
    const isStudent = userClass === 'STUDENT';
    const currentConfig = PROFILE_CONFIG[userClass || 'PRO']; // Fallback PRO

    // States
    const [age, setAge] = useState(25);
    const [patrimoine, setPatrimoine] = useState(1000);
    const [epargne, setEpargne] = useState(100);
    
    // Advanced sliders
    const [livretAlloc, setLivretAlloc] = useState(50); // Par défaut 50% en sécurité
    const [bourseAlloc, setBourseAlloc] = useState(0);
    const [cryptoAlloc, setCryptoAlloc] = useState(0);
    
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    // Loading Animation State (Removed Initial Loading)
    const mascotScale = useSharedValue(1);
    const progressWidth = useSharedValue(0);

    // Initial Loading Effect - Only for breathing animation now
    useEffect(() => {
        // Start breathing animation
        mascotScale.value = withRepeat(
            withTiming(1.1, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
            -1,
            true
        );
    }, []);

    // Calcul dynamique
    useEffect(() => {
        let score = (epargne * 2) + (patrimoine * 0.05);
        
        // Bonus pour une allocation saine (Livret rempli en premier)
        if (livretAlloc > 0) score += 200;

        if (!isStudent) {
            score += (bourseAlloc * 50) + (cryptoAlloc * 20);
        }
        const maxScore = 5000; // Ajuster selon config si besoin
        const percentage = Math.min(Math.max((score / maxScore) * 100, 10), 100);
        progressWidth.value = withSpring(percentage, { damping: 15 });
    }, [epargne, patrimoine, age, bourseAlloc, cryptoAlloc, isStudent]);

    const animatedMascotStyle = useAnimatedStyle(() => ({
        transform: [{ scale: mascotScale.value }]
    }));

    const animatedProgressStyle = useAnimatedStyle(() => ({
        width: `${progressWidth.value}%`
    }));

    const handleLaunch = () => {
        setIsSubmitting(true);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

        setTimeout(() => {
            setInitializationData({
                age,
                currentSavings: patrimoine,
                monthlySavings: epargne,
                allocations: {
                    livret: livretAlloc,
                    bourse: bourseAlloc,
                    crypto: cryptoAlloc
                }
            });
            completeOnboarding();
            router.replace('/(tabs)');
        }, 2500); // 2.5 seconds loading before tabs
    };

    // ONLY SHOW LOADING SCREEN ON SUBMISSION (Before Home)
    if (isSubmitting) {
         return (
            <View className="flex-1 items-center justify-center bg-[#4EC0E9]">
                <StatusBar barStyle="light-content" />
                <Image source={require('../assets/images/bg_sky.png')} className="absolute w-full h-full opacity-60" resizeMode="cover" />
                
                {/* Breathing Mascot (Happy Coinly) */}
                <Animated.View style={animatedMascotStyle}>
                    <Image 
                        source={require('../assets/images/coinly/coinly_happy.png')}
                        className="w-64 h-64 mb-12"
                        resizeMode="contain"
                    />
                </Animated.View>

                <View className="items-center">
                    <ActivityIndicator size="large" color="#FFFFFF" className="mb-4" />
                    <Text className="text-white font-black text-xl uppercase tracking-widest drop-shadow-md">
                        Lancement de ton aventure...
                    </Text>
                </View>
            </View>
        );
    }

    return (
        <GestureHandlerRootView className="flex-1">
            <View className="flex-1 bg-[#4EC0E9]">
                <StatusBar barStyle="dark-content" />
                <Image source={require('../assets/images/bg_sky.png')} className="absolute w-full h-full opacity-100" resizeMode="cover" />

                <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} className="flex-1">
                    <View className="flex-1">
                        <ScrollView 
                            className="flex-1" 
                            showsVerticalScrollIndicator={false} 
                            contentContainerStyle={{ flexGrow: 1, paddingBottom: 160 }}
                        >
                            
                            {/* 1. HEADER */}
                            <View className="w-full items-center pt-6 pb-2 relative z-10">
                                {/* TITRE EN NOIR */}
                                <Text className="text-slate-900 font-black text-3xl text-center mb-0 drop-shadow-sm leading-8">
                                    Configurons{'\n'}ton profil !
                                </Text>
                                
                                {/* MASCOTTE GÉANTE (VISUAL HACK CENTRAGE) */}
                                {/* translate-x-32 pour compenser fortement le décalage à gauche */}
                                <View className="w-full items-center justify-center -my-24 z-0 translate-x-32">
                                    <Image 
                                        source={require('../assets/images/coinly/coinly.png')}
                                        className="w-[380px] h-[380px]"
                                        resizeMode="contain"
                                    />
                                </View>

                                {/* Barre de Liberté */}
                                <View className="w-full max-w-[320px] -mt-4 mb-2 z-10">
                                    <View className="h-5 bg-slate-900/20 rounded-full overflow-hidden border border-white/40 backdrop-blur-md">
                                        <Animated.View 
                                            className="h-full bg-yellow-400 rounded-full"
                                            style={animatedProgressStyle}
                                        />
                                    </View>
                                    <View className="flex-row justify-between mt-2 px-1">
                                        <Text className="text-slate-800 font-black text-[9px] uppercase tracking-widest opacity-70">DÉPART</Text>
                                        <Text className="text-slate-900 font-black text-[9px] uppercase tracking-widest">LIBERTÉ</Text>
                                    </View>
                                </View>
                            </View>

                            {/* 2. FORM SHEET */}
                            <View className="bg-white rounded-t-[40px] px-6 pt-8 pb-8 -mt-2 shadow-2xl z-20 min-h-screen">
                                
                                {/* BASIQUES */}
                                <View className="mb-8">
                                    <View className="flex-row items-center mb-6">
                                        <View className="bg-blue-50 p-2 rounded-xl mr-3">
                                            <User size={20} color="#2563EB" strokeWidth={3} />
                                        </View>
                                        <Text className="text-xl font-black text-slate-900 uppercase">Les Basiques</Text>
                                    </View>

                                    <SmartInput
                                        label="Ton Âge"
                                        value={age}
                                        onChange={setAge}
                                        min={18}
                                        max={80}
                                        step={1}
                                        unit="ans"
                                        trackColor="#3B82F6"
                                    />
                                    <SmartInput
                                        label="Capital Actuel"
                                        value={patrimoine}
                                        onChange={setPatrimoine}
                                        min={0}
                                        max={currentConfig.patrimoine.max}
                                        step={currentConfig.patrimoine.step}
                                        unit="€"
                                        trackColor="#10B981"
                                    />
                                    <SmartInput
                                        label="Épargne / Mois"
                                        value={epargne}
                                        onChange={setEpargne}
                                        min={0}
                                        max={currentConfig.epargne.max}
                                        step={currentConfig.epargne.step}
                                        unit="€"
                                        trackColor="#10B981"
                                    />
                                </View>

                                {/* LEVIERS */}
                                <View className="mb-4 pt-6 border-t border-slate-100">
                                    <View className="flex-row items-center mb-6">
                                        <View className={clsx("p-2 rounded-xl mr-3", isStudent ? "bg-slate-100" : "bg-purple-50")}>
                                            {isStudent ? (
                                                <Lock size={20} color="#94A3B8" strokeWidth={3} />
                                            ) : (
                                                <Trophy size={20} color="#9333EA" strokeWidth={3} />
                                            )}
                                        </View>
                                        <Text className={clsx("text-xl font-black uppercase", isStudent ? "text-slate-400" : "text-slate-900")}>
                                            Leviers
                                        </Text>
                                    </View>

                                    {/* NOUVEAU SLIDER : Épargne de Précaution */}
                                    <SmartInput
                                        label="Épargne de Précaution (Livret A, LDDS)"
                                        value={livretAlloc}
                                        onChange={setLivretAlloc}
                                        min={0}
                                        max={100}
                                        step={5}
                                        unit="%"
                                        trackColor="#10B981"
                                    />

                                    <SmartInput
                                        label="Bourse"
                                        value={bourseAlloc}
                                        onChange={setBourseAlloc}
                                        min={0}
                                        max={100}
                                        step={5}
                                        unit="%"
                                        trackColor="#8B5CF6"
                                        isLocked={isStudent}
                                        lockedMessage="Niveau Actif requis"
                                    />
                                    <SmartInput
                                        label="Crypto"
                                        value={cryptoAlloc}
                                        onChange={setCryptoAlloc}
                                        min={0}
                                        max={50}
                                        step={5}
                                        unit="%"
                                        trackColor="#F59E0B"
                                        isLocked={isStudent}
                                        lockedMessage="Trop risqué"
                                    />
                                </View>

                            </View>
                        </ScrollView>

                        {/* STICKY FOOTER */}
                        <View className="absolute bottom-0 w-full bg-white/95 px-6 pt-4 pb-8 border-t border-slate-100 shadow-lg">
                            <TouchableOpacity
                                onPress={handleLaunch}
                                activeOpacity={0.8}
                                className="w-full bg-[#FFD700] py-4 rounded-full flex-row items-center justify-center shadow-lg shadow-yellow-200 border-b-[4px] border-[#EAB308] active:border-b-0 active:translate-y-1"
                            >
                                <Text className="text-slate-900 font-black text-lg mr-2 uppercase tracking-wide">
                                    Je lance ma simulation
                                </Text>
                                <Rocket size={20} color="#0F172A" strokeWidth={3} />
                            </TouchableOpacity>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </View>
        </GestureHandlerRootView>
    );
}
