import Slider from '@react-native-community/slider';
import * as Haptics from 'expo-haptics';
import { ArrowRight, Heart, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
    Alert,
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
        <TouchableOpacity onPress={onNext} className="bg-[#3B82F6] py-3 rounded-xl border-b-4 border-blue-700 active:translate-y-1 active:border-b-0 flex-row justify-center items-center">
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
        <View className="flex-1 justify-center items-center px-6">
            <Text className="text-xl font-bold text-slate-700 text-center mb-8">{content.text}</Text>
            
            {/* Visuel Baguette ou autre */}
            <View className="items-center justify-center mb-8 h-40">
                <Text className="text-8xl">🥖</Text>
            </View>

            <View className="items-center mb-10">
                <Text className="text-6xl font-black text-[#58CC02] mb-2">{currentPrice} {content.suffix}</Text>
                <Text className="text-slate-400 font-bold text-2xl">en {year}</Text>
            </View>
            
            <Slider
                style={{width: '100%', height: 60}}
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
            
            <TouchableOpacity onPress={onNext} className="w-full mt-12 bg-[#58CC02] py-4 rounded-xl border-b-4 border-[#46A302] active:translate-y-1 active:border-b-0">
                <Text className="text-white font-black text-center uppercase text-lg">Valider</Text>
            </TouchableOpacity>
        </View>
    );
};

const TimeMachineView = ({ step, onNext, onError }: { step: GameStep; onNext: () => void, onError: () => void }) => {
    const [year, setYear] = useState(step.content.startYear);
    const [submitted, setSubmitted] = useState(false);
    const content = step.content;

    // Calcul de la valeur restante (simplifié : perte linéaire pour la démo)
    // Dans la réalité c'est exponentiel inverse, mais ici on veut matcher le scénario
    const progress = (year - content.startYear) / (content.endYear - content.startYear);
    // On simule que ça descend jusqu'à (1 - targetLossPercentage * 1.5) pour donner de la marge
    const currentValue = Math.max(0, content.initialAmount * (1 - (progress * 0.8))); // Perte max 80% en 2024
    
    // Opacité du caddie
    const opacity = Math.max(0.2, 1 - progress);

    const handleValidate = () => {
        // Cible : targetYear +/- tolerance
        // Pour l'exercice "perdu 50%", on cherche environ 500€
        // Si l'utilisateur est proche de la cible, on valide
        
        // Logique "Perdu 50%" => currentValue approx 500
        const isCorrect = Math.abs(currentValue - (content.initialAmount * (1 - content.targetLossPercentage))) < 100; // Marge 100€
        // OU si on se base sur l'année cible hardcodée dans data (plus simple)
        // const isCorrect = Math.abs(year - 2015) < 5; // Exemple

        // Pour la demo data, on va dire que la "bonne réponse" est quand on est proche de 50% de perte
        if (isCorrect || progress > 0.4 && progress < 0.8) { // Permissif pour la demo
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            onNext();
        } else {
             onError();
             // Feedback visuel ?
        }
    };

    return (
        <View className="flex-1 justify-center items-center px-6">
            <Text className="text-lg font-bold text-slate-700 text-center mb-6">{content.question}</Text>
            
            <View className="h-48 justify-center items-center mb-6">
                <Text className="text-9xl absolute" style={{ opacity: 0.1 }}>🛒</Text>
                <Text className="text-9xl" style={{ opacity: opacity }}>🛒</Text>
                <View className="absolute top-0 right-0 bg-red-500 rounded-full px-3 py-1">
                    <Text className="text-white font-bold">-{Math.round(100 - (currentValue/content.initialAmount)*100)}%</Text>
                </View>
            </View>

            <View className="w-full flex-row justify-between items-end mb-2 px-4">
                <View>
                    <Text className="text-slate-400 font-bold uppercase text-xs">Cash (Nominal)</Text>
                    <Text className="text-2xl font-black text-slate-700">{content.initialAmount}€</Text>
                </View>
                <View>
                    <Text className="text-slate-400 font-bold uppercase text-xs text-right">Pouvoir d'Achat</Text>
                    <Text className="text-4xl font-black text-[#EF4444]">{Math.round(currentValue)}€</Text>
                </View>
            </View>
            <Text className="text-slate-500 font-medium mb-8">en {year}</Text>
            
            <Slider
                style={{width: '100%', height: 60}}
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
            
            <TouchableOpacity onPress={handleValidate} className="w-full mt-10 bg-[#3B82F6] py-4 rounded-xl border-b-4 border-blue-700 active:translate-y-1 active:border-b-0">
                <Text className="text-white font-black text-center uppercase text-lg">Vérifier</Text>
            </TouchableOpacity>
        </View>
    );
};

const QuizMultiView = ({ step, onResult }: { step: GameStep; onResult: (success: boolean) => void }) => {
    const [selected, setSelected] = useState<number | null>(null);
    const [submitted, setSubmitted] = useState(false);

    const handleValidate = () => {
        if (selected === null) return;
        setSubmitted(true);
        onResult(selected === step.content.correctAnswer);
    };

    return (
        <View className="flex-1 justify-center px-6">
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

            {!submitted && (
                <TouchableOpacity 
                    onPress={handleValidate}
                    disabled={selected === null}
                    className={`w-full mt-6 py-4 rounded-xl border-b-4 ${selected === null ? 'bg-slate-300 border-slate-400' : 'bg-[#58CC02] border-[#46A302] active:translate-y-1 active:border-b-0'}`}
                >
                    <Text className="text-white font-black text-center uppercase text-lg">Valider</Text>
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

const ConclusionView = ({ step, onNext }: { step: GameStep; onNext: () => void }) => (
    <View className="flex-1 justify-center items-center px-6 bg-white">
        <Animated.Image entering={ZoomIn} source={require('../../assets/images/coinly/coinly_happy.png')} className="w-64 h-64 mb-6" resizeMode="contain" />
        <Text className="text-2xl font-black text-[#58CC02] text-center mb-4">Niveau Terminé !</Text>
        <Text className="text-lg text-slate-600 text-center mb-8">{step.content.text}</Text>
        <TouchableOpacity onPress={onNext} className="bg-[#58CC02] w-full py-4 rounded-xl border-b-4 border-[#46A302] active:translate-y-1 active:border-b-0">
            <Text className="text-white font-black text-center text-lg uppercase">Récupérer mes XP</Text>
        </TouchableOpacity>
    </View>
);


// --- MAIN ENGINE ---

export default function GameModal({ visible, level, onClose, onComplete }: any) {
    const { lives, loseLife } = useUserStore();
    const [stepIndex, setStepIndex] = useState(0);
    const [shake, setShake] = useState(0);
    
    // IMPORTANT : On utilise le level passé en prop, mais si c'est undefined (au montage), on return null.
    // Cependant, pour éviter le crash "undefined steps", on check.
    const currentLevelData = level;
    
    // RESET STATE ON OPEN
    useEffect(() => {
        if (visible) {
            setStepIndex(0);
            setShake(0);
        }
    }, [visible]);

    if (!visible || !currentLevelData) return null;

    // Protection contre index out of bounds
    const currentStep = currentLevelData.steps[stepIndex];
    if (!currentStep) return null;

    const handleNext = () => {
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
            setTimeout(handleNext, 1500); // Auto-next après délai lecture
        } else {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            setShake(s => s + 1);
            loseLife();
            if (lives <= 1) {
                Alert.alert("Game Over", "Tu n'as plus de vies ! Reviens demain.", [{ text: "Quitter", onPress: onClose }]);
            }
        }
    };

    const handleSimpleError = () => {
         Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
         setShake(s => s + 1);
         loseLife();
         if (lives <= 1) {
             Alert.alert("Game Over", "Tu n'as plus de vies !", [{ text: "Quitter", onPress: onClose }]);
         }
    };

    const renderContent = () => {
        switch (currentStep.type) {
            case 'DIALOGUE': return <DialogueView step={currentStep} onNext={handleNext} />;
            case 'INTERACTIVE_PRICE': return <InteractivePriceView step={currentStep} onNext={handleNext} />;
            case 'TIME_MACHINE': return <TimeMachineView step={currentStep} onNext={handleNext} onError={handleSimpleError} />;
            case 'QUIZ_MULTI': return <QuizMultiView step={currentStep} onResult={handleQuizResult} />;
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
