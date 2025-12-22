import Slider from '@react-native-community/slider';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
    ArrowUpRight,
    Bitcoin,
    ChevronLeft,
    Lock,
    RotateCcw,
    Save,
    ShieldCheck,
    TrendingUp,
    Wallet
} from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Dimensions, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Circle, Defs, Stop, LinearGradient as SvgLinearGradient } from 'react-native-svg';
import { MonthlySavingBreakdown, useUserStore } from '../../store/useStore';

// --- CONFIGURATION DU CERCLE ---
const SCREEN_WIDTH = Dimensions.get('window').width;
const CIRCLE_SIZE = SCREEN_WIDTH * 0.85; 
const STROKE_WIDTH = 32;
const RADIUS = (CIRCLE_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const ARC_LENGTH = CIRCUMFERENCE * 0.75; 

const MILESTONES = [
    { amount: 5000, name: "Matelas de Sécurité" },
    { amount: 10000, name: "Premier Cap" },
    { amount: 50000, name: "L'Élan" },
    { amount: 100000, name: "Les 6 Chiffres" },
    { amount: 500000, name: "Demi-Million" },
    { amount: 1000000, name: "Le Million" }
];

// --- PROPS ---
interface GameCardProps {
    children: React.ReactNode; 
    className?: string;        
}

const GameCard = ({ children, className = "" }: GameCardProps) => (
    <View className={`bg-white rounded-[32px] border border-slate-100 border-b-[6px] border-b-slate-200 p-5 shadow-sm ${className}`}>
        {children}
    </View>
);

export default function CalculatorScreen() {
    const router = useRouter();
    const { netWorth, monthlySavingBreakdown, setUserData, setSavingBreakdown, isInvestmentUnlocked } = useUserStore();
    const [simSavingsBreakdown, setSimSavingsBreakdown] = useState<MonthlySavingBreakdown>(monthlySavingBreakdown || { cash: 0, invest: 0, crypto: 0 });

    // --- CALCULS ---
    const nextMilestone = MILESTONES.find(m => m.amount > netWorth) || MILESTONES[MILESTONES.length - 1];

    const calculatedSimRate = useMemo(() => {
        const { cash, invest, crypto } = simSavingsBreakdown;
        const total = cash + invest + crypto;
        if (total === 0) return 3.0;
        const weighted = ((cash * 3.0) + (invest * 7.0) + (crypto * 12.0)) / total;
        return parseFloat(weighted.toFixed(1));
    }, [simSavingsBreakdown]);

    const simTotalSavings = simSavingsBreakdown.cash + simSavingsBreakdown.invest + simSavingsBreakdown.crypto;

    const calculateYearsToTarget = (targetAmount: number, savings: number, rate: number, currentWealth: number) => {
        if (currentWealth >= targetAmount) return 0;
        if (savings <= 0 && currentWealth <= 0) return 999; 
        let balance = currentWealth;
        let monthlyRate = (rate / 100) / 12;
        let months = 0;
        while (balance < targetAmount && months < 1200) {
            balance = balance * (1 + monthlyRate) + savings;
            months++;
        }
        return parseFloat((months / 12).toFixed(1));
    };

    const yearsToNextLevel = calculateYearsToTarget(nextMilestone.amount, simTotalSavings, calculatedSimRate, netWorth);
    const yearsToMillion = calculateYearsToTarget(1000000, simTotalSavings, calculatedSimRate, netWorth);
    const hasChanges = JSON.stringify(simSavingsBreakdown) !== JSON.stringify(monthlySavingBreakdown);

    // --- VISUEL CERCLE ---
    const progressToMilestone = Math.min(100, (netWorth / nextMilestone.amount) * 100);
    const strokeDashoffset = ARC_LENGTH - (progressToMilestone / 100) * ARC_LENGTH;
    const initialRotation = 135; 

    // --- HANDLERS ---
    const handleUpdateSavings = (key: keyof MonthlySavingBreakdown, value: number) => setSimSavingsBreakdown(prev => ({ ...prev, [key]: value }));
    const handleReset = () => setSimSavingsBreakdown(monthlySavingBreakdown);
    const handleSave = () => {
        setSavingBreakdown(simSavingsBreakdown);
        setUserData({ returnRate: calculatedSimRate });
        router.back();
    };

    const displayTime = (years: number) => {
        if (years > 99) return "∞";
        if (years < 1 && years > 0) return `${Math.ceil(years * 12)}`;
        return `${years}`;
    };

    const timeUnit = (years: number) => {
        if (years > 99) return "";
        if (years < 1 && years > 0) return "mois";
        return "ans";
    };

    return (
        <View className="flex-1 bg-[#4EC0E9]">
            
            {/* 1. FOND DE JEU (SKY WORLD) */}
            <Image 
                source={require('../../assets/images/bg_sky.png')} 
                className="absolute w-full h-full" 
                resizeMode="cover" 
            />
            <LinearGradient
                colors={['transparent', 'rgba(255,255,255,0.2)']}
                style={{ position: 'absolute', width: '100%', height: '100%' }}
            />

            {/* --- HEADER SIMPLE --- */}
            <View className="absolute top-0 left-0 right-0 z-30 pt-4 pb-2 px-6 flex-row items-center">
                <TouchableOpacity onPress={() => router.back()} className="bg-white p-2 rounded-xl border-b-4 border-slate-200 mr-4">
                    <ChevronLeft color="#334155" size={24} />
                </TouchableOpacity>
                <Text className="text-white font-black text-2xl uppercase shadow-sm" style={{ textShadowColor: 'rgba(0,0,0,0.2)', textShadowOffset: {width: 1, height: 1}, textShadowRadius: 3 }}>
                    Simulateur
                </Text>
            </View>

            <ScrollView 
                contentContainerStyle={{ paddingBottom: 160, paddingTop: 70 }}
                showsVerticalScrollIndicator={false}
            >
                {/* --- 1. JAUGE PRINCIPALE --- */}
                <View className="items-center justify-center mb-6 relative">
                    <View style={{ width: CIRCLE_SIZE, height: CIRCLE_SIZE }}>
                        <Svg width={CIRCLE_SIZE} height={CIRCLE_SIZE}>
                            <Defs>
                                <SvgLinearGradient id="grad" x1="0" y1="0" x2="1" y2="0">
                                    <Stop offset="0" stopColor="#4ADE80" />
                                    <Stop offset="1" stopColor="#22C55E" />
                                </SvgLinearGradient>
                            </Defs>
                            {/* Track */}
                            <Circle
                                stroke="rgba(255,255,255,0.5)" cx={CIRCLE_SIZE / 2} cy={CIRCLE_SIZE / 2} r={RADIUS}
                                strokeWidth={STROKE_WIDTH} strokeDasharray={`${ARC_LENGTH} ${CIRCUMFERENCE}`}
                                strokeLinecap="round" fill="none" rotation={initialRotation}
                                origin={`${CIRCLE_SIZE / 2}, ${CIRCLE_SIZE / 2}`}
                            />
                            {/* Progress */}
                            <Circle
                                stroke="url(#grad)" cx={CIRCLE_SIZE / 2} cy={CIRCLE_SIZE / 2} r={RADIUS}
                                strokeWidth={STROKE_WIDTH} strokeDasharray={`${ARC_LENGTH} ${CIRCUMFERENCE}`}
                                strokeDashoffset={strokeDashoffset} strokeLinecap="round" fill="none"
                                rotation={initialRotation} origin={`${CIRCLE_SIZE / 2}, ${CIRCLE_SIZE / 2}`}
                            />
                        </Svg>
                    </View>

                    {/* CONTENU CENTRAL */}
                    {/* top-[-40px] pour recentrer (correction coupe) */}
                    <View className="absolute items-center justify-center top-[-40px] w-full h-full">
                        
                        {/* COINLY */}
                        {/* mb-[-60px] pour coller au texte */}
                        <Image 
                            source={require('../../assets/images/coinly/coinly_argent.png')} 
                            className="w-56 h-56 mb-[-60px] opacity-90"
                            resizeMode="contain"
                        />

                        {/* INFO CENTRALE */}
                        <View className="items-center z-10 pt-0">
                            <View className="bg-white px-3 py-1 rounded-full border border-white/50 mb-0 shadow-sm">
                                <Text className="text-[#4EC0E9] text-[10px] font-black uppercase tracking-widest">
                                    Cap : {nextMilestone.name}
                                </Text>
                            </View>

                            <Text 
                                className="text-7xl font-black text-white mt-[-10px] pt-4" 
                                style={{ 
                                    lineHeight: 85,
                                    textShadowColor: 'rgba(0,0,0,0.2)', 
                                    textShadowOffset: {width: 0, height: 4}, 
                                    textShadowRadius: 8 
                                }}
                            >
                                 {displayTime(yearsToNextLevel)}
                                 <Text className="text-4xl" style={{ lineHeight: 85 }}>{timeUnit(yearsToNextLevel)}</Text>
                            </Text>

                            <Text className="text-white font-bold text-xs uppercase tracking-wide opacity-90 shadow-sm mt-[-5px]" style={{ textShadowColor: 'rgba(0,0,0,0.3)', textShadowOffset: {width: 1, height: 1}, textShadowRadius: 2 }}>
                                avant les {nextMilestone.amount.toLocaleString()} €
                            </Text>
                        </View>
                    </View>
                </View>

                {/* --- 2. STATS RAPIDES --- */}
                <View className="flex-row justify-between px-6 -mt-8 mb-6 z-20">
                    <View style={{ width: '48%' }}>
                        <GameCard className="items-center py-3">
                            <Text className="text-slate-400 text-[10px] uppercase font-bold mb-1">Le Million</Text>
                            <Text className="text-slate-800 font-black text-xl">
                                {displayTime(yearsToMillion)} <Text className="text-sm font-bold text-slate-500">ans</Text>
                            </Text>
                        </GameCard>
                    </View>
                    <View style={{ width: '48%' }}>
                        <GameCard className="items-center py-3">
                            <Text className="text-slate-400 text-[10px] uppercase font-bold mb-1">Rendement</Text>
                            <View className="flex-row items-center">
                                <Text className="text-indigo-600 font-black text-xl mr-1">{calculatedSimRate}%</Text>
                                <TrendingUp size={16} color="#4F46E5" />
                            </View>
                        </GameCard>
                    </View>
                </View>

                {/* --- 3. PANNEAU DE CONTRÔLE --- */}
                <View className="px-5">
                    <GameCard className="w-full">
                        <Text className="text-slate-800 font-black text-xl mb-6 text-center uppercase tracking-wide">
                            Ajuste ta stratégie
                        </Text>

                        {/* CASH (Renommé en Épargne de Précaution) */}
                        <View className="mb-6">
                            <View className="flex-row justify-between items-center mb-3">
                                <View className="flex-row items-center">
                                    <View className="bg-emerald-100 p-2.5 rounded-xl border-b-2 border-emerald-200 mr-3"><ShieldCheck size={20} color="#059669" /></View>
                                    <View>
                                        <Text className="text-slate-800 font-bold text-base">Épargne de Précaution</Text>
                                        <Text className="text-slate-400 text-xs font-bold">Livret A, LDDS</Text>
                                    </View>
                                </View>
                                <View className="bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-100">
                                    <Text className="font-black text-emerald-600 text-lg">+{simSavingsBreakdown.cash} €</Text>
                                </View>
                            </View>
                            <Slider
                                style={{ width: '100%', height: 40 }} minimumValue={0} maximumValue={1500} step={50}
                                value={simSavingsBreakdown.cash} onValueChange={(v) => handleUpdateSavings('cash', v)}
                                minimumTrackTintColor="#10B981" maximumTrackTintColor="#E2E8F0" thumbTintColor="#10B981"
                            />
                        </View>

                        {/* INVEST (FOG OF WAR) */}
                        <View className="mb-6 relative">
                            {/* OVERLAY SI VERROUILLÉ */}
                            {!isInvestmentUnlocked && (
                                <View className="absolute top-0 left-0 right-0 bottom-0 bg-white/70 z-20 justify-center items-center rounded-xl backdrop-blur-sm" pointerEvents="auto">
                                    <View className="bg-slate-800 px-4 py-3 rounded-xl flex-row items-center shadow-lg">
                                        <Lock size={16} color="#F8FAFC" className="mr-2" />
                                        <Text className="text-white font-bold text-xs">Atteins 5 000€ de patrimoine pour débloquer ces leviers !</Text>
                                    </View>
                                </View>
                            )}

                            <View style={{ opacity: isInvestmentUnlocked ? 1 : 0.4 }} pointerEvents={isInvestmentUnlocked ? 'auto' : 'none'}>
                                <View className="flex-row justify-between items-center mb-3">
                                    <View className="flex-row items-center">
                                        <View className="bg-purple-100 p-2.5 rounded-xl border-b-2 border-purple-200 mr-3"><ArrowUpRight size={20} color="#9333EA" /></View>
                                        <View>
                                            <Text className="text-slate-800 font-bold text-base">Investissement</Text>
                                            <Text className="text-slate-400 text-xs font-bold">Bourse, Immo</Text>
                                        </View>
                                    </View>
                                    <View className="bg-purple-50 px-3 py-1 rounded-lg border border-purple-100">
                                        <Text className="font-black text-purple-600 text-lg">+{simSavingsBreakdown.invest} €</Text>
                                    </View>
                                </View>
                                <Slider
                                    style={{ width: '100%', height: 40 }} minimumValue={0} maximumValue={3000} step={100}
                                    value={simSavingsBreakdown.invest} onValueChange={(v) => handleUpdateSavings('invest', v)}
                                    minimumTrackTintColor="#9333EA" maximumTrackTintColor="#E2E8F0" thumbTintColor="#9333EA"
                                />
                            </View>
                        </View>

                        {/* CRYPTO (FOG OF WAR) */}
                        <View className="mb-2 relative">
                            {/* OVERLAY SI VERROUILLÉ */}
                            {!isInvestmentUnlocked && (
                                <View className="absolute top-0 left-0 right-0 bottom-0 bg-white/70 z-20 justify-center items-center rounded-xl backdrop-blur-sm" pointerEvents="auto">
                                    {/* Pas besoin de répéter le message ici, c'est explicite avec celui du dessus */}
                                </View>
                            )}

                            <View style={{ opacity: isInvestmentUnlocked ? 1 : 0.4 }} pointerEvents={isInvestmentUnlocked ? 'auto' : 'none'}>
                                <View className="flex-row justify-between items-center mb-3">
                                    <View className="flex-row items-center">
                                        <View className="bg-yellow-100 p-2.5 rounded-xl border-b-2 border-yellow-200 mr-3"><Bitcoin size={20} color="#D97706" /></View>
                                        <View>
                                            <Text className="text-slate-800 font-bold text-base">Spéculation</Text>
                                            <Text className="text-slate-400 text-xs font-bold">Crypto, Or</Text>
                                        </View>
                                    </View>
                                    <View className="bg-yellow-50 px-3 py-1 rounded-lg border border-yellow-100">
                                        <Text className="font-black text-yellow-600 text-lg">+{simSavingsBreakdown.crypto} €</Text>
                                    </View>
                                </View>
                                <Slider
                                    style={{ width: '100%', height: 40 }} minimumValue={0} maximumValue={1000} step={50}
                                    value={simSavingsBreakdown.crypto} onValueChange={(v) => handleUpdateSavings('crypto', v)}
                                    minimumTrackTintColor="#F59E0B" maximumTrackTintColor="#E2E8F0" thumbTintColor="#F59E0B"
                                />
                            </View>
                        </View>
                    </GameCard>
                </View>

                {/* --- BARRE D'ACTIONS FLOTTANTE (Désormais dans le flux) --- */}
                {hasChanges && (
                    <View className="flex-row px-6 mt-4 mb-2 z-50">
                        <TouchableOpacity 
                            onPress={handleReset} 
                            className="flex-1 bg-white border border-slate-200 border-b-[6px] border-b-slate-300 py-4 rounded-[24px] flex-row justify-center items-center mr-4 active:mt-1 active:border-b-0 shadow-sm"
                        >
                            <RotateCcw size={20} color="#64748B" />
                        </TouchableOpacity>
                        
                        <TouchableOpacity 
                            onPress={handleSave} 
                            className="flex-[3] bg-[#FFC800] border border-[#D9A300] border-b-[6px] border-b-[#D9A300] py-4 rounded-[24px] flex-row justify-center items-center active:mt-1 active:border-b-0 shadow-sm"
                        >
                            <Save size={20} color="#714E08" className="mr-2" />
                            <Text className="font-black text-[#714E08] text-lg uppercase">Appliquer</Text>
                        </TouchableOpacity>
                    </View>
                )}
            </ScrollView>
        </View>
    );
}
