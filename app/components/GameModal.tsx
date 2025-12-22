import Slider from '@react-native-community/slider';
import * as Haptics from 'expo-haptics';
import { ArrowRight, Heart, Info, Shield, TrendingUp, X, Zap } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
    Dimensions,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import Animated, {
    FadeIn,
    FadeOut,
    SlideInRight,
    ZoomIn,
    useAnimatedStyle,
    useSharedValue,
    withSequence,
    withTiming
} from 'react-native-reanimated';

import { GameStep } from '../../src/data/chapters';
import { useUserStore } from '../../store/useStore';

const SCREEN_WIDTH = Dimensions.get('window').width;

const formatNumber = (value: number) => {
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
};

// --- UTILITAIRES ---
const ShakeView = ({ children, trigger }: { children: React.ReactNode; trigger: number }) => {
  const offset = useSharedValue(0);
  useEffect(() => {
    if (trigger > 0) {
      offset.value = withSequence(
        withTiming(-10, { duration: 50 }),
        withTiming(10, { duration: 50 }),
        withTiming(0, { duration: 50 })
      );
    }
  }, [trigger]);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ translateX: offset.value }] }));
  return <Animated.View style={animatedStyle}>{children}</Animated.View>;
};

// --- SUB-COMPONENTS (ENGINE) ---

const DialogueView = ({ step, onNext }: { step: GameStep; onNext: () => void }) => (
  <View className="flex-1 justify-start items-center bg-white pt-0">
    {/* COINLY GÉANT - Marges drastiquement réduites */}
    <Animated.Image 
        entering={ZoomIn.duration(400)} 
        source={require('../../assets/images/coinly/coinly_teaching.png')} 
        className="w-full h-[65%] -mt-20" 
        resizeMode="contain" 
    />
    <View className="bg-slate-50 p-6 rounded-3xl w-[90%] border-2 border-slate-200 relative shadow-sm -mt-40">
        <View className="absolute -top-3 left-1/2 -ml-3 w-6 h-6 bg-slate-50 border-t-2 border-l-2 border-slate-200 transform rotate-45" />
        <Text className="text-xl font-bold text-slate-800 text-center mb-4 leading-7">"{step.content.text}"</Text>
        <TouchableOpacity onPress={onNext} className="bg-[#3B82F6] py-3 rounded-xl border-b-4 border-blue-700 active:scale-[0.98] active:translate-y-1 flex-row justify-center items-center">
            <Text className="text-white font-black uppercase mr-2 text-lg">Continuer</Text>
            <ArrowRight size={24} color="white" strokeWidth={3} />
        </TouchableOpacity>
    </View>
  </View>
);

const InteractivePriceView = ({ step, onNext }: { step: GameStep; onNext: () => void }) => {
    const [year, setYear] = useState(step.content.startYear);
    const content = step.content;
    
    // Calcul simple du prix basé sur l'année
    const progress = (year - content.startYear) / (content.endYear - content.startYear);
    const currentPrice = (content.startPrice + (progress * (content.endPrice - content.startPrice))).toFixed(2);

    return (
        <View className="flex-1 justify-center items-center px-6 pb-20">
            <Text className="text-xl font-bold text-slate-700 text-center mb-6">{content.text}</Text>
            
            {/* BLOC REGROUPÉ */}
            <View className="w-full bg-slate-50 rounded-3xl p-6 items-center border border-slate-100 shadow-sm mb-8">
                
                {/* Visuel Baguette */}
                <View className="items-center justify-center mb-2 h-24">
                    <Text className="text-8xl">🥖</Text>
                </View>

                <View className="items-center mb-6">
                    <Text className="text-5xl font-black text-[#58CC02] mb-1">{currentPrice} {content.suffix}</Text>
                    <Text className="text-slate-400 font-bold text-xl">en {year}</Text>
                </View>
                
                <Slider
                    style={{width: '100%', height: 40}}
                    minimumValue={content.startYear}
                    maximumValue={content.endYear}
                    step={1}
                    value={year}
                    onValueChange={(v) => {
                        setYear(v);
                        Haptics.selectionAsync();
                    }}
                    minimumTrackTintColor="#58CC02"
                    maximumTrackTintColor="#E5E7EB"
                    thumbTintColor="#58CC02"
                />
            </View>
            
            <TouchableOpacity onPress={onNext} className="w-full bg-[#58CC02] py-4 rounded-xl border-b-4 border-[#46A302] active:scale-[0.98] active:translate-y-1">
                <Text className="text-white font-black text-center uppercase text-lg">Valider</Text>
            </TouchableOpacity>
        </View>
    );
};

const TimeMachineView = ({ step, onNext, onError }: { step: GameStep; onNext: () => void, onError: () => void }) => {
    const [year, setYear] = useState(step.content.startYear);
    const content = step.content;

    // Calcul de la valeur restante
    const progress = (year - content.startYear) / (content.endYear - content.startYear);
    const currentValue = Math.max(0, content.initialAmount * (1 - (progress * (content.targetLossPercentage ? content.targetLossPercentage * 1.5 : 0.8)))); 
    
    // Opacité du caddie
    const opacity = Math.max(0.2, 1 - progress);

    const handleValidate = () => {
        // Validation permissive
        const isCorrect = Math.abs(currentValue - (content.initialAmount * (1 - content.targetLossPercentage))) < 150; 
        
        if (isCorrect || (progress > 0.4 && progress < 0.8)) { 
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            onNext();
        } else {
             onError();
        }
    };

    return (
        <View className="flex-1 justify-center items-center px-6 pb-20">
            <Text className="text-lg font-bold text-slate-700 text-center mb-6">{content.question}</Text>
            
            {/* BLOC REGROUPÉ */}
            <View className="w-full bg-slate-50 rounded-3xl p-6 items-center border border-slate-100 shadow-sm mb-8">
                
                <View className="h-32 justify-center items-center mb-4">
                    <Text className="text-8xl absolute" style={{ opacity: 0.1 }}>🛒</Text>
                    <Text className="text-8xl" style={{ opacity: opacity }}>🛒</Text>
                    <View className="absolute top-0 right-0 bg-red-500 rounded-full px-3 py-1 shadow-sm">
                        <Text className="text-white font-bold">-{Math.round(100 - (currentValue/content.initialAmount)*100)}%</Text>
                    </View>
                </View>

                <View className="w-full flex-row justify-between items-end mb-4 px-2">
                    <View>
                        <Text className="text-slate-400 font-bold uppercase text-[10px]">Cash (Nominal)</Text>
                        <Text className="text-xl font-black text-slate-700">{content.initialAmount}€</Text>
                    </View>
                    <View>
                        <Text className="text-slate-400 font-bold uppercase text-[10px] text-right">Pouvoir d'Achat</Text>
                        <Text className="text-3xl font-black text-[#EF4444]">{Math.round(currentValue)}€</Text>
                    </View>
                </View>
                <Text className="text-slate-500 font-medium mb-4">en {year}</Text>
                
                <Slider
                    style={{width: '100%', height: 40}}
                    minimumValue={content.startYear}
                    maximumValue={content.endYear}
                    step={1}
                    value={year}
                    onValueChange={(v) => {
                        setYear(v);
                        Haptics.selectionAsync();
                    }}
                    minimumTrackTintColor="#EF4444"
                    maximumTrackTintColor="#E5E7EB"
                    thumbTintColor="#EF4444"
                />
            </View>
            
            <TouchableOpacity onPress={handleValidate} className="w-full bg-[#3B82F6] py-4 rounded-xl border-b-4 border-blue-700 active:scale-[0.98] active:translate-y-1">
                <Text className="text-white font-black text-center uppercase text-lg">Vérifier</Text>
            </TouchableOpacity>
        </View>
    );
};

const QuizMultiView = ({ step, onResult, onNext }: { step: GameStep; onResult: (success: boolean) => void, onNext: () => void }) => {
    const [selected, setSelected] = useState<number | null>(null);
    const [submitted, setSubmitted] = useState(false);

    const handleValidate = () => {
        if (selected === null) return;
        setSubmitted(true);
        onResult(selected === step.content.correctAnswer);
    };

    return (
        <View className="flex-1 justify-center px-6 pb-20">
            <Text className="text-2xl font-black text-slate-800 text-center mb-10">{step.content.question}</Text>
            
            {step.content.options.map((option: string, index: number) => {
                let bgClass = "bg-white border-slate-200";
                let textClass = "text-slate-700";
                
                if (submitted) {
                    if (index === step.content.correctAnswer) {
                        bgClass = "bg-[#dcfce7] border-[#22c55e]";
                        textClass = "text-[#15803d]";
                    } else if (index === selected) {
                        bgClass = "bg-[#fee2e2] border-[#ef4444]";
                        textClass = "text-[#b91c1c]";
                    }
                } else if (selected === index) {
                    bgClass = "bg-blue-50 border-[#3B82F6]";
                    textClass = "text-[#1d4ed8]";
                }

                return (
                    <TouchableOpacity 
                        key={index}
                        disabled={submitted}
                        onPress={() => {
                            setSelected(index);
                            Haptics.selectionAsync();
                        }}
                        className={`w-full p-5 rounded-2xl border-2 mb-4 ${bgClass} active:scale-[0.98]`}
                    >
                        <Text className={`font-bold text-lg text-center ${textClass}`}>{option}</Text>
                    </TouchableOpacity>
                );
            })}

            {!submitted ? (
                <TouchableOpacity 
                    onPress={handleValidate}
                    disabled={selected === null}
                    className={`w-full mt-6 py-4 rounded-xl border-b-4 ${selected === null ? 'bg-slate-300 border-slate-400' : 'bg-[#58CC02] border-[#46A302] active:scale-[0.98] active:translate-y-1'}`}
                >
                    <Text className="text-white font-black text-center uppercase text-lg">Valider</Text>
                </TouchableOpacity>
            ) : (
                <TouchableOpacity 
                    onPress={onNext}
                    className="w-full mt-6 py-4 rounded-xl border-b-4 bg-[#3B82F6] border-blue-700 active:scale-[0.98] active:translate-y-1"
                >
                    <Text className="text-white font-black text-center uppercase text-lg">Continuer</Text>
                </TouchableOpacity>
            )}
            
            {submitted && step.content.explanation && (
                <Animated.View entering={FadeIn} className="mt-6 bg-blue-50 p-4 rounded-xl border border-blue-100">
                     <Text className="text-blue-800 font-medium text-center">{step.content.explanation}</Text>
                </Animated.View>
            )}
        </View>
    );
};

const ConclusionView = ({ step, onNext }: { step: GameStep; onNext: () => void }) => {
    // Gestion spécifique Level 5 pour feedback dynamique
    const { subscriptionAction, subscriptionAmount } = useUserStore();
    const content = step.content;
    
    let text = content.text;
    let buttonLabel = content.buttonLabel || "Récupérer mes XP";
    let title = content.title;
    
    // Override legacy logic (seulement si pas de titre explicite défini dans le content)
    if (!title) {
        if (subscriptionAction === 'DONE') {
            text = `Génial ! Tu viens d'économiser ${subscriptionAmount}€/mois. Ton TTM a chuté drastiquement !`;
            title = "Niveau Terminé !";
        } else if (subscriptionAction === 'LATER') {
            text = "Pas de souci. La quête a été ajoutée à ton accueil. Complète-la au plus vite pour booster ton score !";
            buttonLabel = "Compris";
            title = "Quête Reportée";
        } else {
            title = "Niveau Terminé !";
        }
    }

    // Styles personnalisés
    const isMascotXXL = content.mascotSize === 'XXL';
    const isGoldButton = content.buttonStyle === 'GOLD';
    const titleColor = content.titleColor || '#58CC02';

    return (
        <View className="flex-1 justify-center items-center px-6 bg-white">
            <Animated.Image 
                entering={ZoomIn} 
                source={require('../../assets/images/coinly/coinly_happy.png')} 
                className={`${isMascotXXL ? 'w-full h-[45%]' : 'w-64 h-64'} mb-6`} 
                resizeMode="contain" 
            />
            
            <Text className="text-3xl font-black text-center mb-4" style={{ color: titleColor }}>
                {title}
            </Text>
            
            <Text className="text-lg text-slate-700 text-center mb-2 px-4 font-bold">{text}</Text>
            
            {content.subText && (
                <Text className="text-slate-500 text-center mb-8 px-4 leading-6 font-medium">
                    {content.subText}
                </Text>
            )}

            <TouchableOpacity 
                onPress={onNext} 
                className={`w-full py-4 rounded-xl border-b-4 active:scale-[0.98] active:translate-y-1 ${isGoldButton ? 'bg-[#fbbf24] border-[#d97706]' : 'bg-[#58CC02] border-[#46A302]'}`}
            >
                <Text className={`font-black text-center text-lg uppercase ${isGoldButton ? 'text-slate-900' : 'text-white'}`}>
                    {buttonLabel}
                </Text>
            </TouchableOpacity>
        </View>
    );
};

const GameOverView = ({ onQuit, onRestart }: { onQuit: () => void, onRestart: () => void }) => (
    <View className="flex-1 justify-center items-center px-6 bg-white">
        <Animated.Image entering={ZoomIn} source={require('../../assets/images/coinly/coinly_sad.png')} className="w-64 h-64 mb-6" resizeMode="contain" />
        <Text className="text-3xl font-black text-slate-800 text-center mb-2 uppercase">Plus de vies !</Text>
        <Text className="text-lg text-slate-500 text-center mb-8 font-medium">Reviens demain ou regarde une publicité pour continuer.</Text>
        
        <TouchableOpacity onPress={onRestart} className="bg-[#58CC02] w-full py-4 rounded-xl border-b-4 border-[#46A302] active:scale-[0.98] active:translate-y-1 mb-4">
            <Text className="text-white font-black text-center text-lg uppercase">Regagner 1 vie (Pub)</Text>
        </TouchableOpacity>
        
        <TouchableOpacity onPress={onQuit} className="bg-slate-200 w-full py-4 rounded-xl border-b-4 border-slate-300 active:scale-[0.98] active:translate-y-1">
            <Text className="text-slate-500 font-black text-center text-lg uppercase">Quitter</Text>
        </TouchableOpacity>
    </View>
);


const CompoundInterestView = ({ step, onNext }: { step: GameStep; onNext: () => void }) => {
    const [year, setYear] = useState(0);
    const content = step.content;
    const initialAmount = content.initialAmount;
    
    // Formule Intérêts Composés : FV = PV * (1 + r)^n
    const investedAmount = Math.floor(initialAmount * Math.pow(1 + content.interestRate, year));
    
    return (
        <View className="flex-1 justify-center items-center px-6 pb-20">
            <Text className="text-xl font-bold text-slate-700 text-center mb-8">{content.text}</Text>
            
            {/* CARTE 1 : MATELAS (Fixe) */}
            <View className="w-full bg-slate-100 rounded-2xl p-4 mb-4 border border-slate-200 flex-row justify-between items-center opacity-80">
                <View>
                    <Text className="text-slate-500 font-bold text-xs uppercase">{content.comparisonLabel}</Text>
                    <Text className="text-2xl font-black text-slate-600">{formatNumber(initialAmount)} €</Text>
                </View>
                <Text className="text-3xl">😴</Text>
            </View>

            {/* CARTE 2 : INVESTI (Explosion) */}
            <Animated.View entering={ZoomIn.delay(200)} className="w-full bg-[#ecfdf5] rounded-2xl p-6 mb-8 border-2 border-[#10B981] shadow-sm flex-row justify-between items-center">
                 <View>
                    <Text className="text-[#059669] font-bold text-xs uppercase mb-1">{content.mainLabel}</Text>
                    <Text className="text-4xl font-black text-[#059669]">
                        {formatNumber(investedAmount)} €
                    </Text>
                    <View className="bg-[#10B981] px-2 py-1 rounded-full self-start mt-2">
                         <Text className="text-white font-bold text-xs">
                            +{formatNumber((investedAmount - initialAmount))} €
                        </Text>
                    </View>
                </View>
                <Text className="text-5xl">🚀</Text>
            </Animated.View>

            {/* SLIDER ANNÉES */}
            <View className="w-full items-center mb-8 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                <Text className="text-slate-400 font-bold mb-2 uppercase tracking-widest text-xs">Durée : {year} ans</Text>
                <Slider
                    style={{width: '100%', height: 40}}
                    minimumValue={0}
                    maximumValue={content.duration}
                    step={1}
                    value={year}
                    onValueChange={(v) => {
                        setYear(v);
                        Haptics.selectionAsync();
                    }}
                    minimumTrackTintColor="#10B981"
                    maximumTrackTintColor="#E2E8F0"
                    thumbTintColor="#10B981"
                />
            </View>
            
            <TouchableOpacity onPress={onNext} className={`w-full py-4 rounded-xl border-b-4 active:scale-[0.98] active:translate-y-1 ${year > 0 ? 'bg-[#10B981] border-[#059669]' : 'bg-slate-300 border-slate-400'}`} disabled={year === 0}>
                <Text className="text-white font-black text-center uppercase text-lg">Continuer</Text>
            </TouchableOpacity>
        </View>
    );
};

// --- NOUVEAUX COMPOSANTS LEVEL 2 & 3 ---

const RateSimulationView = ({ step, onNext }: { step: GameStep; onNext: () => void }) => {
    const [rate, setRate] = useState(2);
    const content = step.content;
    const initialAmount = content.initialAmount;
    const duration = content.duration;

    const finalAmount = Math.floor(initialAmount * Math.pow(1 + (rate / 100), duration));

    return (
        <View className="flex-1 justify-center items-center px-6 pb-20">
            <Text className="text-xl font-bold text-slate-700 text-center mb-8">{content.text}</Text>
            
            {/* RÉSULTAT */}
            <View className="items-center mb-10">
                 <Text className="text-slate-400 font-bold uppercase tracking-widest text-sm mb-2">Capital Final (20 ans)</Text>
                 <Animated.Text 
                    key={finalAmount} 
                    entering={ZoomIn.duration(300)}
                    className={`text-5xl font-black ${rate > 7 ? 'text-[#10B981]' : 'text-slate-700'}`}
                >
                    {formatNumber(finalAmount)} €
                 </Animated.Text>
                 {rate > 7 && (
                     <Animated.View entering={FadeIn} className="mt-2 bg-[#ecfdf5] px-3 py-1 rounded-full border border-[#10B981]">
                         <Text className="text-[#059669] font-bold text-xs">Wow ! Ça décolle ! 🚀</Text>
                     </Animated.View>
                 )}
            </View>

            {/* SLIDER RENDEMENT */}
            <View className="w-full items-center mb-8 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                <Text className="text-slate-500 font-bold mb-4 uppercase tracking-widest text-xs">Rendement Annuel : {rate}%</Text>
                <Slider
                    style={{width: '100%', height: 40}}
                    minimumValue={content.minRate}
                    maximumValue={content.maxRate}
                    step={1}
                    value={rate}
                    onValueChange={(v) => {
                        setRate(v);
                        Haptics.selectionAsync();
                    }}
                    minimumTrackTintColor={rate > 7 ? "#10B981" : "#3B82F6"}
                    maximumTrackTintColor="#E2E8F0"
                    thumbTintColor={rate > 7 ? "#10B981" : "#3B82F6"}
                />
                <View className="flex-row justify-between w-full mt-2">
                    <Text className="text-xs text-slate-300 font-bold">0% (Bocal)</Text>
                    <Text className="text-xs text-slate-300 font-bold">15% (Pro)</Text>
                </View>
            </View>
            
            <TouchableOpacity onPress={onNext} className="w-full py-4 rounded-xl border-b-4 bg-[#3B82F6] border-blue-700 active:scale-[0.98] active:translate-y-1">
                <Text className="text-white font-black text-center uppercase text-lg">Continuer</Text>
            </TouchableOpacity>
        </View>
    );
};

const DuelSimulationView = ({ step, onNext }: { step: GameStep; onNext: () => void }) => {
    const content = step.content;
    const [age, setAge] = useState(content.personA.startAge); // Start at youngest start age

    const calculateTotal = (person: any, currentAge: number) => {
        if (currentAge < person.startAge) return 0;
        const years = currentAge - person.startAge;
        const annualContrib = person.monthly * 12;
        const rate = content.rate;
        if (years === 0) return 0;
        
        let total = 0;
        for (let i = 0; i < years; i++) {
            total = (total + annualContrib) * (1 + rate);
        }
        return Math.floor(total);
    };

    const totalA = calculateTotal(content.personA, age);
    const totalB = calculateTotal(content.personB, age);

    // Max value for bar scaling (at endAge)
    const maxTotalA = calculateTotal(content.personA, content.endAge);
    const maxTotalB = calculateTotal(content.personB, content.endAge);
    const maxScale = Math.max(maxTotalA, maxTotalB);

    return (
        <View className="flex-1 justify-start items-center px-6 pt-10">
            <Text className="text-xl font-bold text-slate-700 text-center mb-12">Le Duel : Tôt vs Tard</Text>
            
            {/* GRAPHIQUE BARRES */}
            <View className="w-full flex-row justify-between items-end h-64 mb-8 px-4">
                {/* Person A */}
                <View className="flex-1 items-center mr-4">
                    <Text className="text-[#10B981] font-black text-lg mb-2">{totalA > 0 ? (totalA/1000).toFixed(0) + ' k€' : '0 €'}</Text>
                    <View className="w-full bg-slate-100 rounded-t-xl relative overflow-hidden h-44 flex justify-end">
                         <Animated.View 
                            style={{ height: `${(totalA / maxScale) * 100}%` }}
                            className="w-full bg-[#10B981] rounded-t-xl"
                         />
                    </View>
                    <Text className="text-sm font-bold text-slate-700 mt-3 text-center">{content.personA.name}</Text>
                    <Text className="text-xs text-slate-400 text-center font-medium">{content.personA.monthly} € / mois</Text>
                </View>

                {/* Person B */}
                <View className="flex-1 items-center ml-4">
                    <Text className="text-[#EF4444] font-black text-lg mb-2">{totalB > 0 ? (totalB/1000).toFixed(0) + ' k€' : '0 €'}</Text>
                    <View className="w-full bg-slate-100 rounded-t-xl relative overflow-hidden h-44 flex justify-end">
                         <Animated.View 
                            style={{ height: `${(totalB / maxScale) * 100}%` }}
                            className="w-full bg-[#EF4444] rounded-t-xl"
                         />
                    </View>
                    <Text className="text-sm font-bold text-slate-700 mt-3 text-center">{content.personB.name}</Text>
                    <Text className="text-xs text-slate-400 text-center font-medium">{content.personB.monthly} € / mois</Text>
                </View>
            </View>

            {/* SLIDER AGE */}
            <View className="w-full bg-white p-4 rounded-2xl border border-slate-100 shadow-sm mb-6">
                <Text className="text-slate-500 font-bold mb-2 uppercase tracking-widest text-center">Âge : {age} ans</Text>
                <Slider
                    style={{width: '100%', height: 40}}
                    minimumValue={content.personA.startAge}
                    maximumValue={content.endAge}
                    step={1}
                    value={age}
                    onValueChange={(v) => {
                        setAge(v);
                        Haptics.selectionAsync();
                    }}
                    minimumTrackTintColor="#64748B"
                    maximumTrackTintColor="#E2E8F0"
                    thumbTintColor="#64748B"
                />
            </View>
            
            <TouchableOpacity onPress={onNext} className="w-full bg-[#3B82F6] py-4 rounded-xl border-b-4 border-blue-700 active:scale-[0.98] active:translate-y-1">
                <Text className="text-white font-black text-center uppercase text-lg">Continuer</Text>
            </TouchableOpacity>
        </View>
    );
};

const Rule72View = ({ step, onNext }: { step: GameStep; onNext: () => void }) => {
    const [rate, setRate] = useState(2);
    const yearsToDouble = Math.round(72 / rate);

    return (
        <View className="flex-1 justify-center items-center px-6 pb-20">
            <Text className="text-xl font-bold text-slate-700 text-center mb-8">{step.content.text}</Text>
            
            <View className="w-full bg-indigo-50 rounded-3xl p-8 items-center border-2 border-indigo-100 mb-8">
                <Text className="text-6xl font-black text-indigo-600 mb-2">{yearsToDouble}</Text>
                <Text className="text-xl font-bold text-indigo-400 uppercase mb-8">Années pour doubler</Text>
                
                <View className="w-full">
                    <Text className="text-slate-500 font-bold mb-2 uppercase tracking-widest text-xs text-center">Si ton taux est de : {rate}%</Text>
                    <Slider
                        style={{width: '100%', height: 40}}
                        minimumValue={1}
                        maximumValue={20}
                        step={1}
                        value={rate}
                        onValueChange={(v) => {
                            setRate(v);
                            Haptics.selectionAsync();
                        }}
                        minimumTrackTintColor="#4F46E5"
                        maximumTrackTintColor="#E0E7FF"
                        thumbTintColor="#4F46E5"
                    />
                </View>
            </View>
            
            <TouchableOpacity onPress={onNext} className="w-full bg-[#3B82F6] py-4 rounded-xl border-b-4 border-blue-700 active:scale-[0.98] active:translate-y-1">
                <Text className="text-white font-black text-center uppercase text-lg">Compris !</Text>
            </TouchableOpacity>
        </View>
    );
};

const BossSimulatorView = ({ step, onNext }: { step: GameStep; onNext: () => void }) => {
    const [initial, setInitial] = useState(1000);
    const [monthly, setMonthly] = useState(100);
    const [duration, setDuration] = useState(10);
    const content = step.content;

    // Calcul FV
    // FV = Initial * (1+r)^n + Monthly * 12 * ((1+r)^n - 1)/r
    const r = content.rate;
    const n = duration;
    
    // Future Value of Initial Lump Sum
    const fvInitial = initial * Math.pow(1 + r, n);
    
    // Future Value of a Series (Annuity) - assuming end of year deposits approx for simplicity or monthly formula
    // Monthly formula: FV = P * ((1+r/12)^(n*12) - 1)/(r/12)
    const monthlyRate = r / 12;
    const months = n * 12;
    const fvSeries = monthly * (Math.pow(1 + monthlyRate, months) - 1) / monthlyRate;
    
    const total = Math.floor(fvInitial + fvSeries);
    const progress = Math.min(1, total / content.targetAmount);
    const isSuccess = total >= content.targetAmount;

    return (
        <View className="flex-1 px-6 pt-4 pb-36">
            <Text className="text-xl font-bold text-slate-700 text-center mb-4">{content.text}</Text>
            
            {/* JAUGE OBJECTIF */}
            <View className="w-full bg-slate-100 h-16 rounded-2xl mb-4 relative overflow-hidden justify-center border border-slate-200">
                <Animated.View 
                    style={{ width: `${progress * 100}%` }}
                    className={`h-full absolute left-0 top-0 bottom-0 ${isSuccess ? 'bg-[#10B981]' : 'bg-[#EF4444]'}`}
                />
                <View className="flex-row justify-between px-4 relative z-10">
                    <Text className={`font-black text-lg ${progress > 0.5 ? 'text-white' : 'text-slate-600'}`}>
                        {formatNumber(total)} €
                    </Text>
                    <Text className={`font-bold text-sm mt-1 ${progress > 0.9 ? 'text-white' : 'text-slate-400'}`}>
                        / {formatNumber(content.targetAmount)} €
                    </Text>
                </View>
            </View>

            {/* CONTROLS */}
            <View className="flex-1 justify-center space-y-4">
                {/* Initial */}
                <View>
                    <View className="flex-row justify-between mb-2">
                        <Text className="text-slate-500 font-bold text-xs uppercase">Apport Initial</Text>
                        <Text className="text-slate-800 font-black">{formatNumber(initial)} €</Text>
                    </View>
                    <Slider
                        style={{width: '100%', height: 40}}
                        minimumValue={0}
                        maximumValue={20000}
                        step={500}
                        value={initial}
                        onValueChange={(v) => { setInitial(v); Haptics.selectionAsync(); }}
                        minimumTrackTintColor="#64748B"
                        maximumTrackTintColor="#E2E8F0"
                        thumbTintColor="#64748B"
                    />
                </View>

                {/* Monthly */}
                <View>
                    <View className="flex-row justify-between mb-2">
                         <Text className="text-slate-500 font-bold text-xs uppercase">Épargne Mensuelle</Text>
                         <Text className="text-slate-800 font-black">{formatNumber(monthly)} € / mois</Text>
                    </View>
                    <Slider
                        style={{width: '100%', height: 40}}
                        minimumValue={0}
                        maximumValue={2000}
                        step={50}
                        value={monthly}
                        onValueChange={(v) => { setMonthly(v); Haptics.selectionAsync(); }}
                        minimumTrackTintColor="#64748B"
                        maximumTrackTintColor="#E2E8F0"
                        thumbTintColor="#64748B"
                    />
                </View>

                {/* Duration */}
                <View>
                    <View className="flex-row justify-between mb-2">
                         <Text className="text-slate-500 font-bold text-xs uppercase">Durée (Années)</Text>
                         <Text className="text-slate-800 font-black">{duration} ans</Text>
                    </View>
                    <Slider
                        style={{width: '100%', height: 40}}
                        minimumValue={5}
                        maximumValue={40}
                        step={1}
                        value={duration}
                        onValueChange={(v) => { setDuration(v); Haptics.selectionAsync(); }}
                        minimumTrackTintColor="#64748B"
                        maximumTrackTintColor="#E2E8F0"
                        thumbTintColor="#64748B"
                    />
                </View>
            </View>
            
            <TouchableOpacity 
                onPress={() => {
                    if (isSuccess) {
                        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                        onNext();
                    } else {
                        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
                    }
                }} 
                className={`w-full py-4 rounded-xl border-b-4 mt-4 mb-4 active:scale-[0.98] active:translate-y-1 ${isSuccess ? 'bg-[#10B981] border-[#059669]' : 'bg-slate-300 border-slate-400'}`}
            >
                <Text className="text-white font-black text-center uppercase text-lg">{isSuccess ? "Je valide mon plan !" : "Objectif non atteint"}</Text>
            </TouchableOpacity>
        </View>
    );
};

// --- LEVEL 3 COMPONENTS ---

const InfoCardView = ({ step, onNext }: { step: GameStep; onNext: () => void }) => {
    const content = step.content;
    const IconComponent = content.icon === 'SHIELD' ? Shield : content.icon === 'TRENDING_UP' ? TrendingUp : content.icon === 'ZAP' ? Zap : Info;
    
    return (
        <View className="flex-1 justify-center items-center px-6 pb-20">
            <View className="w-full bg-white rounded-3xl p-8 items-center border-2 shadow-sm" style={{borderColor: content.color}}>
                <View className="w-20 h-20 rounded-full justify-center items-center mb-6" style={{backgroundColor: content.color + '20'}}>
                    <IconComponent size={40} color={content.color} />
                </View>
                <Text className="text-2xl font-black text-slate-800 text-center mb-2">{content.title}</Text>
                <Text className="text-slate-500 text-center mb-8 leading-6 font-medium">{content.description}</Text>
                
                {/* STATS */}
                <View className="w-full space-y-4">
                    <View>
                        <View className="flex-row justify-between mb-1">
                            <Text className="text-xs font-bold text-slate-400 uppercase">Risque</Text>
                            <Text className="text-xs font-bold" style={{color: content.color}}>{content.risk}/5</Text>
                        </View>
                        <View className="h-2 bg-slate-100 rounded-full overflow-hidden">
                            <View className="h-full rounded-full" style={{width: `${(content.risk/5)*100}%`, backgroundColor: content.color}} />
                        </View>
                    </View>
                    <View>
                        <View className="flex-row justify-between mb-1">
                            <Text className="text-xs font-bold text-slate-400 uppercase">Gain Potentiel</Text>
                            <Text className="text-xs font-bold" style={{color: content.color}}>{content.reward}/5</Text>
                        </View>
                        <View className="h-2 bg-slate-100 rounded-full overflow-hidden">
                            <View className="h-full rounded-full" style={{width: `${(content.reward/5)*100}%`, backgroundColor: content.color}} />
                        </View>
                    </View>
                </View>
            </View>
            
            <TouchableOpacity onPress={onNext} className="w-full mt-8 py-4 rounded-xl border-b-4 active:scale-[0.98] active:translate-y-1" style={{backgroundColor: content.color, borderColor: content.color}}>
                <Text className="text-white font-black text-center uppercase text-lg">Compris</Text>
            </TouchableOpacity>
        </View>
    );
};

const RiskSimulationView = ({ step, onNext }: { step: GameStep; onNext: () => void }) => {
    const [risk, setRisk] = useState(0);
    const content = step.content;

    // Simulate graph bars
    const bars = Array.from({length: 20}).map((_, i) => {
        // Low risk = flat line (height ~30%)
        // High risk = random height between 10% and 100%
        const noise = Math.random();
        const height = 30 + (risk * noise * 60 * (i % 2 === 0 ? 1 : -0.5)); 
        return Math.max(10, Math.min(100, height));
    });

    return (
        <View className="flex-1 justify-center items-center px-6 pb-20">
            <Text className="text-xl font-bold text-slate-700 text-center mb-8">{content.text}</Text>
            
            <View className="w-full h-48 bg-slate-50 rounded-3xl border-2 border-slate-100 mb-8 flex-row items-end justify-between px-4 pb-4 overflow-hidden">
                {bars.map((h, i) => (
                    <Animated.View 
                        key={i} 
                        style={{height: `${h}%`, width: '4%'}} 
                        className={`rounded-t-sm ${risk > 0.5 ? 'bg-[#EF4444]' : 'bg-[#10B981]'}`}
                    />
                ))}
            </View>
            
            <View className="w-full mb-8">
                 <View className="flex-row justify-between mb-2">
                    <Text className="text-xs font-bold text-[#10B981]">Dodo (Sûr)</Text>
                    <Text className="text-xs font-bold text-[#EF4444]">Adrénaline (Risqué)</Text>
                </View>
                <Slider
                    style={{width: '100%', height: 40}}
                    minimumValue={0}
                    maximumValue={1}
                    value={risk}
                    onValueChange={setRisk}
                    minimumTrackTintColor="#EF4444"
                    maximumTrackTintColor="#10B981"
                    thumbTintColor={risk > 0.5 ? "#EF4444" : "#10B981"}
                />
            </View>

            <TouchableOpacity onPress={onNext} className="w-full bg-[#3B82F6] py-4 rounded-xl border-b-4 border-blue-700 active:scale-[0.98] active:translate-y-1">
                <Text className="text-white font-black text-center uppercase text-lg">Continuer</Text>
            </TouchableOpacity>
        </View>
    );
};

const CardSelectionView = ({ step, onNext }: { step: GameStep; onNext: () => void }) => {
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const content = step.content;

    const handleSelect = (card: any) => {
        setSelectedId(card.id);
        if (card.correct) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } else {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        }
    };

    const isCorrectSelected = content.cards.find((c: any) => c.id === selectedId)?.correct;

    return (
        <View className="flex-1 justify-center px-6 pb-20">
            <Text className="text-2xl font-black text-slate-800 text-center mb-8">{content.question}</Text>
            
            <View className="flex-row flex-wrap justify-between">
                {content.cards.map((card: any) => {
                    const isSelected = selectedId === card.id;
                    return (
                        <TouchableOpacity 
                            key={card.id}
                            onPress={() => handleSelect(card)}
                            className={`w-[30%] aspect-[3/4] rounded-xl justify-center items-center p-2 mb-4 border-2 ${isSelected ? (card.correct ? 'bg-green-100 border-green-500' : 'bg-red-100 border-red-500') : 'bg-white border-slate-200'}`}
                        >
                            <Text className="text-xs font-bold text-slate-500 mb-2 text-center">{card.title}</Text>
                            <Text className="text-lg font-black" style={{color: card.color}}>{card.value}</Text>
                        </TouchableOpacity>
                    );
                })}
            </View>

            {selectedId && (
                <View className="mt-4">
                     <Text className={`text-center font-bold mb-4 ${isCorrectSelected ? 'text-green-600' : 'text-red-500'}`}>
                        {isCorrectSelected ? "Exact ! " : "Pas tout à fait... "}
                        {content.explanation}
                     </Text>
                     {isCorrectSelected && (
                        <TouchableOpacity onPress={onNext} className="w-full bg-[#10B981] py-4 rounded-xl border-b-4 border-[#059669] active:scale-[0.98] active:translate-y-1">
                            <Text className="text-white font-black text-center uppercase text-lg">Continuer</Text>
                        </TouchableOpacity>
                     )}
                </View>
            )}
        </View>
    );
};

const AllocationBossView = ({ step, onNext }: { step: GameStep; onNext: () => void }) => {
    const [sec, setSec] = useState(33);
    const [stock, setStock] = useState(33);
    const [crypto, setCrypto] = useState(34);
    const content = step.content;

    const total = Math.round(sec + stock + crypto);
    
    // Le total doit faire 100% ET respecter les bornes minimales définies dans content
    const isTotalCorrect = total === 100;
    const isDistributionCorrect = 
        stock >= content.minStocks && 
        crypto <= content.maxCrypto && 
        sec >= content.minSecurity;
    
    const isValid = isTotalCorrect && isDistributionCorrect;
    
    // Feedback text color based on total
    const totalColor = total === 100 ? 'text-[#10B981]' : 'text-[#EF4444]';

    return (
        <View className="flex-1 px-6 pt-10 pb-36">
            <Text className="text-xl font-bold text-slate-700 text-center mb-2">{content.text}</Text>
            <Text className="text-sm font-medium text-slate-500 text-center mb-8">{content.targetDescription}</Text>
            
            <View className="bg-slate-50 p-4 rounded-2xl border border-slate-200 mb-8">
                <Text className="text-center font-bold text-slate-400 uppercase text-xs mb-1">TOTAL</Text>
                <Text className={`text-center font-black text-4xl ${totalColor}`}>{total}%</Text>
            </View>

            {/* SLIDERS */}
            <View className="space-y-6">
                <View>
                    <View className="flex-row justify-between mb-1">
                        <Text className="font-bold text-[#10B981]">Sécurité (Livrets)</Text>
                        <Text className="font-bold text-slate-700">{Math.round(sec)}%</Text>
                    </View>
                    <Slider
                        minimumValue={0} maximumValue={100} value={sec} onValueChange={setSec}
                        minimumTrackTintColor="#10B981" thumbTintColor="#10B981"
                    />
                </View>
                <View>
                    <View className="flex-row justify-between mb-1">
                        <Text className="font-bold text-[#3B82F6]">Bourse (ETF/Actions)</Text>
                        <Text className="font-bold text-slate-700">{Math.round(stock)}%</Text>
                    </View>
                    <Slider
                        minimumValue={0} maximumValue={100} value={stock} onValueChange={setStock}
                        minimumTrackTintColor="#3B82F6" thumbTintColor="#3B82F6"
                    />
                </View>
                <View>
                    <View className="flex-row justify-between mb-1">
                        <Text className="font-bold text-[#EF4444]">Crypto (Fun)</Text>
                        <Text className="font-bold text-slate-700">{Math.round(crypto)}%</Text>
                    </View>
                    <Slider
                        minimumValue={0} maximumValue={100} value={crypto} onValueChange={setCrypto}
                        minimumTrackTintColor="#EF4444" thumbTintColor="#EF4444"
                    />
                </View>
            </View>

            <View className="flex-1 justify-end">
                <TouchableOpacity 
                    disabled={!isValid}
                    onPress={() => {
                        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                        onNext();
                    }} 
                    className={`w-full py-4 rounded-xl border-b-4 active:scale-[0.98] active:translate-y-1 ${isValid ? 'bg-[#10B981] border-[#059669]' : 'bg-slate-300 border-slate-400'}`}
                >
                    <Text className="text-white font-black text-center uppercase text-lg">Tester ma stratégie</Text>
                </TouchableOpacity>
                {!isTotalCorrect && <Text className="text-center text-red-500 text-xs mt-2 font-bold">Le total doit faire exactement 100%</Text>}
                {isTotalCorrect && !isDistributionCorrect && (
                    <Text className="text-center text-orange-500 text-xs mt-2 font-bold">
                        Respecte l'objectif : Majorité Bourse, peu de Crypto.
                    </Text>
                )}
            </View>
        </View>
    );
};

// --- LEVEL 4 COMPONENTS ---

const RealRateSimulationView = ({ step, onNext }: { step: GameStep; onNext: () => void }) => {
    const [rate, setRate] = useState(2);
    const content = step.content;
    const realRate = rate - content.inflation;
    const isPositive = realRate >= 0;

    return (
        <View className="flex-1 justify-center items-center px-6 pb-20">
            <Text className="text-xl font-bold text-slate-700 text-center mb-12">{content.text}</Text>
            
            <View className="w-full bg-slate-50 rounded-3xl p-8 items-center border border-slate-200 mb-8">
                <Text className="text-xs font-bold text-slate-400 uppercase mb-2">Inflation : {content.inflation}%</Text>
                <View className="flex-row items-end mb-6">
                    <Text className="text-6xl font-black text-slate-800">{rate}</Text>
                    <Text className="text-xl font-bold text-slate-400 mb-2 ml-1">%</Text>
                </View>

                <View className={`w-full p-4 rounded-xl mb-4 ${isPositive ? 'bg-green-100' : 'bg-red-100'}`}>
                    <Text className="text-center font-bold text-slate-600 uppercase text-xs mb-1">Taux Réel</Text>
                    <Text className={`text-center font-black text-2xl ${isPositive ? 'text-green-600' : 'text-red-500'}`}>
                        {realRate > 0 ? '+' : ''}{realRate}%
                    </Text>
                </View>

                <Slider
                    style={{width: '100%', height: 40}}
                    minimumValue={content.minRate}
                    maximumValue={content.maxRate}
                    step={1}
                    value={rate}
                    onValueChange={(v) => {
                        setRate(v);
                        Haptics.selectionAsync();
                    }}
                    minimumTrackTintColor={isPositive ? "#10B981" : "#EF4444"}
                    maximumTrackTintColor="#E2E8F0"
                    thumbTintColor={isPositive ? "#10B981" : "#EF4444"}
                />
            </View>
            
            <TouchableOpacity 
                disabled={!isPositive}
                onPress={onNext} 
                className={`w-full py-4 rounded-xl border-b-4 active:scale-[0.98] active:translate-y-1 ${isPositive ? 'bg-[#10B981] border-[#059669]' : 'bg-slate-300 border-slate-400'}`}
            >
                <Text className="text-white font-black text-center uppercase text-lg">Valider ce taux</Text>
            </TouchableOpacity>
        </View>
    );
};

// --- LEVEL 5 COMPONENTS (NEW) ---

const InfoShockView = ({ step, onNext }: { step: GameStep; onNext: () => void }) => {
    const { subscriptionAmount } = useUserStore();
    // Calcul impact choc : Montant * 12 * 20 * Multiplicateur (2.5 pour coût d'opportunité)
    const lostAmount = Math.floor(subscriptionAmount * 12 * 20 * 2.5);

    return (
        <View className="flex-1 justify-center items-center px-6 pb-20">
            <Animated.Image entering={ZoomIn} source={require('../../assets/images/coinly/coinly_etonnee.png')} className="w-48 h-48 mb-6" resizeMode="contain" />
            
            <Text className="text-xl font-bold text-slate-700 text-center mb-6">
                {step.content.text.replace('{amount}', subscriptionAmount.toString())}
            </Text>

            <View className="w-full bg-red-50 p-6 rounded-3xl border-2 border-red-100 items-center mb-6 shadow-sm">
                <Text className="text-red-400 font-bold uppercase text-xs mb-2">Perte estimée (20 ans)</Text>
                <Text className="text-5xl font-black text-[#EF4444] text-center mb-1">
                    - {formatNumber(lostAmount)} €
                </Text>
                <Text className="text-red-400 font-bold text-xs">PERDUS À JAMAIS</Text>
            </View>

            <Text className="text-slate-500 font-medium text-center mb-10 px-4 leading-6">
                {step.content.subText}
            </Text>

            <TouchableOpacity onPress={onNext} className="w-full bg-[#EF4444] py-4 rounded-xl border-b-4 border-red-700 active:scale-[0.98] active:translate-y-1">
                <Text className="text-white font-black text-center uppercase text-lg">C'est énorme...</Text>
            </TouchableOpacity>
        </View>
    );
};

const OnOffSimulatorView = ({ step, onNext }: { step: GameStep; onNext: () => void }) => {
    const { subscriptionAmount } = useUserStore();
    const [monthsPaused, setMonthsPaused] = useState(3);
    const content = step.content;

    // Calcul économie simple : Montant * Mois * 20 ans
    const savedAmount = subscriptionAmount * monthsPaused * 20;

    return (
        <View className="flex-1 justify-center items-center px-6 pb-20">
            <Text className="text-2xl font-black text-slate-800 text-center mb-2">{content.title}</Text>
            <Text className="text-slate-500 font-medium text-center mb-8">{content.text}</Text>

            <View className="w-full bg-slate-50 rounded-3xl p-6 items-center border border-slate-200 mb-8">
                <View className="mb-6 items-center">
                    <Text className="text-4xl font-black text-slate-800 mb-1">{monthsPaused} mois</Text>
                    <Text className="text-xs font-bold text-slate-400 uppercase">de pause / an</Text>
                </View>

                <Slider
                    style={{width: '100%', height: 40}}
                    minimumValue={0}
                    maximumValue={12}
                    step={1}
                    value={monthsPaused}
                    onValueChange={(v) => {
                        setMonthsPaused(v);
                        Haptics.selectionAsync();
                    }}
                    minimumTrackTintColor="#10B981"
                    maximumTrackTintColor="#E2E8F0"
                    thumbTintColor="#10B981"
                />
            </View>

            <View className="w-full bg-[#ecfdf5] p-6 rounded-2xl border-2 border-[#10B981] items-center mb-8 shadow-sm">
                <Text className="text-[#059669] font-bold uppercase text-xs mb-1">Économie directe (20 ans)</Text>
                <Animated.Text 
                    key={savedAmount}
                    entering={ZoomIn.duration(300)}
                    className="text-4xl font-black text-[#059669]"
                >
                    + {formatNumber(savedAmount)} €
                </Animated.Text>
            </View>

            <TouchableOpacity onPress={onNext} className="w-full bg-[#10B981] py-4 rounded-xl border-b-4 border-[#059669] active:scale-[0.98] active:translate-y-1">
                <Text className="text-white font-black text-center uppercase text-lg">J'aime cette stratégie</Text>
            </TouchableOpacity>
        </View>
    );
};

// --- LEVEL 5 COMPONENTS ---

const SubscriptionCalculatorView = ({ step, onNext }: { step: GameStep; onNext: () => void }) => {
    const { setSubscriptionAmount } = useUserStore();
    const [amount, setAmount] = useState(15);
    const content = step.content;
    
    // Calcul perte sur 20 ans (x12 mois x20 ans x1.5 intérêts composés approx)
    const lostAmount = Math.floor(amount * 12 * 20 * 1.5);

    const handleNext = () => {
        setSubscriptionAmount(amount);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        onNext();
    };

    return (
        <View className="flex-1 justify-center items-center px-6 pb-20">
            <Text className="text-xl font-bold text-slate-700 text-center mb-8">{content.text}</Text>
            
            <View className="w-full bg-slate-50 rounded-3xl p-8 items-center border border-slate-200 mb-8">
                <Text className="text-6xl font-black text-slate-800 mb-2">{amount}€</Text>
                <Text className="text-sm font-bold text-slate-400 uppercase mb-8">par mois</Text>
                
                <Slider
                    style={{width: '100%', height: 40}}
                    minimumValue={content.min}
                    maximumValue={content.max}
                    step={1}
                    value={amount}
                    onValueChange={(v) => {
                        setAmount(v);
                        Haptics.selectionAsync();
                    }}
                    minimumTrackTintColor="#EF4444"
                    maximumTrackTintColor="#E2E8F0"
                    thumbTintColor="#EF4444"
                />
            </View>

            <View className="w-full bg-[#fef2f2] p-6 rounded-2xl border-2 border-[#EF4444] items-center mb-8 shadow-sm">
                <Text className="text-[#991b1b] font-bold uppercase text-xs mb-1">Coût total (20 ans)</Text>
                <Animated.Text 
                    key={lostAmount}
                    entering={ZoomIn.duration(300)}
                    className="text-4xl font-black text-[#EF4444]"
                >
                    - {formatNumber(lostAmount)} €
                </Animated.Text>
            </View>

            <TouchableOpacity onPress={handleNext} className="w-full bg-[#3B82F6] py-4 rounded-xl border-b-4 border-blue-700 active:scale-[0.98] active:translate-y-1">
                <Text className="text-white font-black text-center uppercase text-lg">Valider ce montant</Text>
            </TouchableOpacity>
        </View>
    );
};

const ActionChoiceView = ({ step, onNext }: { step: GameStep; onNext: () => void }) => {
    const { setSubscriptionAction } = useUserStore();
    const content = step.content;

    const handleChoice = (action: 'DONE' | 'LATER' | 'NEXT') => {
        if (action !== 'NEXT') {
            setSubscriptionAction(action);
        }
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        onNext();
    };

    return (
        <View className="flex-1 justify-center items-center px-6 pb-20">
            <Text className="text-2xl font-black text-slate-800 text-center mb-12">{content.text}</Text>
            
            <TouchableOpacity 
                onPress={() => handleChoice(content.choiceA.action)}
                className="w-full bg-[#10B981] p-6 rounded-2xl border-b-4 border-[#059669] mb-4 active:scale-[0.98] active:translate-y-1 flex-row items-center justify-between"
            >
                <Text className="text-white font-black text-lg">{content.choiceA.label}</Text>
                <View className="bg-white/20 p-2 rounded-full"><ArrowRight color="white" size={20} /></View>
            </TouchableOpacity>

            <TouchableOpacity 
                onPress={() => handleChoice(content.choiceB.action)}
                className="w-full bg-slate-100 p-6 rounded-2xl border-b-4 border-slate-200 active:scale-[0.98] active:translate-y-1 flex-row items-center justify-between"
            >
                <Text className="text-slate-500 font-bold text-lg">{content.choiceB.label}</Text>
                <ArrowRight color="#94A3B8" size={20} />
            </TouchableOpacity>
        </View>
    );
};


// --- MAIN ENGINE ---

export default function GameModal({ visible, level, onClose, onComplete }: any) {
    const { lives, loseLife } = useUserStore();
    const [stepIndex, setStepIndex] = useState(0);
    const [shake, setShake] = useState(0);
    const [isGameOver, setGameOver] = useState(false);
    
    // IMPORTANT : On utilise le level passé en prop, mais si c'est undefined (au montage), on return null.
    // Cependant, pour éviter le crash "undefined steps", on check.
    const currentLevelData = level;
    
    // RESET STATE ON OPEN
    useEffect(() => {
        if (visible) {
            setStepIndex(0);
            setShake(0);
            setGameOver(false);
        }
    }, [visible]);

    if (!visible || !currentLevelData) return null;

    // Protection contre index out of bounds
    const currentStep = currentLevelData.steps[stepIndex];
    if (!currentStep) return null;

    const handleNext = () => {
        // Logique spécifique pour la Conclusion
        // Si forceAction est défini (ex: LATER pour activer la quête), on l'applique avant de fermer
        if (currentStep.type === 'CONCLUSION' && currentStep.content?.forceAction) {
            const { setSubscriptionAction } = useUserStore.getState();
            setSubscriptionAction(currentStep.content.forceAction);
        }

        if (stepIndex < currentLevelData.steps.length - 1) {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setStepIndex(prev => prev + 1);
        } else {
            onComplete();
        }
    };

    const handleQuizResult = (success: boolean) => {
        if (success) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            // setTimeout(handleNext, 1500); // Auto-next retiré pour laisser le temps de lire l'explication
        } else {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            setShake(s => s + 1);
            loseLife();
            if (lives <= 1) {
                setTimeout(() => setGameOver(true), 500); // Petit délai pour laisser l'anim de shake
            }
        }
    };

    const handleSimpleError = () => {
         Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
         setShake(s => s + 1);
         loseLife();
         if (lives <= 1) {
             setTimeout(() => setGameOver(true), 500);
         }
    };

    const renderContent = () => {
        if (isGameOver) {
            return <GameOverView onQuit={onClose} onRestart={() => { /* TODO: Ad logic */ onClose(); }} />;
        }

        switch (currentStep.type) {
            case 'DIALOGUE': return <DialogueView step={currentStep} onNext={handleNext} />;
            case 'INTERACTIVE_PRICE': return <InteractivePriceView step={currentStep} onNext={handleNext} />;
            case 'TIME_MACHINE': return <TimeMachineView step={currentStep} onNext={handleNext} onError={handleSimpleError} />;
            case 'COMPOUND_INTEREST': return <CompoundInterestView step={currentStep} onNext={handleNext} />;
            case 'RATE_SIMULATION': return <RateSimulationView step={currentStep} onNext={handleNext} />;
            case 'DUEL_SIMULATION': return <DuelSimulationView step={currentStep} onNext={handleNext} />;
            case 'RULE_72': return <Rule72View step={currentStep} onNext={handleNext} />;
            case 'BOSS_SIMULATOR': return <BossSimulatorView step={currentStep} onNext={handleNext} />;
            case 'INFO_CARD': return <InfoCardView step={currentStep} onNext={handleNext} />;
            case 'INFO_SHOCK': return <InfoShockView step={currentStep} onNext={handleNext} />;
            case 'RISK_SIMULATION': return <RiskSimulationView step={currentStep} onNext={handleNext} />;
            case 'CARD_SELECTION': return <CardSelectionView step={currentStep} onNext={handleNext} />;
            case 'ALLOCATION_BOSS': return <AllocationBossView step={currentStep} onNext={handleNext} />;
            case 'REAL_RATE_SIMULATION': return <RealRateSimulationView step={currentStep} onNext={handleNext} />;
            case 'SUBSCRIPTION_CALCULATOR': return <SubscriptionCalculatorView step={currentStep} onNext={handleNext} />;
            case 'ON_OFF_SIMULATOR': return <OnOffSimulatorView step={currentStep} onNext={handleNext} />;
            case 'ACTION_CHOICE': return <ActionChoiceView step={currentStep} onNext={handleNext} />;
            case 'QUIZ_MULTI': return <QuizMultiView step={currentStep} onResult={handleQuizResult} onNext={handleNext} />;
            case 'CONCLUSION': return <ConclusionView step={currentStep} onNext={handleNext} />;
            default: return (
                <View className="flex-1 justify-center items-center">
                    <Text>Type non supporté: {currentStep.type}</Text>
                    <TouchableOpacity onPress={handleNext} className="mt-4 p-4 bg-slate-200"><Text>Skip</Text></TouchableOpacity>
                </View>
            );
        }
    };

    // Utilisation d'une Vue Absolue au lieu de Modal pour éviter les problèmes de freeze
    return (
        <View style={{position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, zIndex: 9999, elevation: 9999, backgroundColor: 'white'}}>
            <View className="flex-1 bg-white pt-12">
                {/* HEADER */}
                <View className="px-6 pb-4 border-b border-slate-100 flex-row items-center justify-between">
                    <TouchableOpacity onPress={onClose}><X size={24} color="#64748B" /></TouchableOpacity>
                    <View className="flex-1 mx-4 h-6 bg-slate-100 rounded-full overflow-hidden relative justify-center">
                        <Animated.View 
                            layout={SlideInRight} 
                            style={{ width: `${((stepIndex + 1) / currentLevelData.steps.length) * 100}%` }} 
                            className="h-full bg-[#58CC02] absolute left-0 top-0 bottom-0" 
                        />
                        <Text className="text-xs font-black text-slate-500 text-center z-10 w-full" style={{textShadowColor: 'white', textShadowRadius: 1}}>
                            {stepIndex + 1} / {currentLevelData.steps.length}
                        </Text>
                    </View>
                    <View className="flex-row items-center"><Heart size={20} fill="#EF4444" color="#EF4444" /><Text className="ml-2 font-black text-slate-700">{lives}</Text></View>
                </View>

                {/* CONTENT */}
                <ShakeView trigger={shake}>
                    <Animated.View key={currentStep.id} entering={FadeIn.duration(300)} exiting={FadeOut.duration(200)} className="h-full">
                        {renderContent()}
                    </Animated.View>
                </ShakeView>
            </View>
        </View>
    );
}