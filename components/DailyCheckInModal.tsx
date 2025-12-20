import { Star, Wallet, X, TrendingUp, AlertCircle, CheckCircle2 } from 'lucide-react-native';
import React, { useState, useMemo } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Text, TextInput, TouchableOpacity, View, Image } from 'react-native';
import { useUserStore } from '../store/useStore';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';

interface DailyCheckInModalProps {
  visible: boolean;
  onClose: () => void;
}

type Step = 'expenses' | 'savings' | 'result';

export default function DailyCheckInModal({ visible, onClose }: DailyCheckInModalProps) {
  const [step, setStep] = useState<Step>('expenses');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [savedAmount, setSavedAmount] = useState('');
  
  const { addDailyRecord, netWorth, ttmYears } = useUserStore();

  const handleClose = () => {
    setStep('expenses');
    setExpenseAmount('');
    setSavedAmount('');
    onClose();
  };

  const handleNext = () => {
    if (step === 'expenses') setStep('savings');
    else if (step === 'savings') {
        // Validation et Calcul
        const expense = parseFloat(expenseAmount) || 0;
        const saved = parseFloat(savedAmount) || 0;
        
        // Mise à jour du store
        addDailyRecord(expense, saved);
        
        setStep('result');
    }
  };

  // Calcul de l'impact sur le TTM (Jours de liberté gagnés/perdus)
  const impactData = useMemo(() => {
      const expense = parseFloat(expenseAmount) || 0;
      const saved = parseFloat(savedAmount) || 0;
      const netImpact = saved - expense;

      // Projection sur 20 ans à 7% : FV = PV * (1+r)^n
      // On simplifie : Combien cette somme vaudrait dans 20 ans ?
      // FV = netImpact * (1.07)^20
      // 1.07^20 ≈ 3.87
      const futureValue = netImpact * 3.87;
      
      // Conversion en "Jours de liberté" (hypothetique : 1 jour de liberté = 50€ de rente future nécessaire ?)
      // C'est une gamification, on reste simple : 10€ investis ajd = ~1 jour de liberté gagné plus tard
      const daysImpact = Math.round(netImpact / 10); 

      return {
          netImpact,
          futureValue,
          daysImpact,
          isPositive: netImpact >= 0
      };
  }, [expenseAmount, savedAmount]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View className="flex-1 bg-black/60 justify-center items-center px-6">
        <KeyboardAvoidingView 
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            className="w-full"
        >
            <View className="bg-white w-full rounded-[32px] p-6 items-center shadow-2xl relative overflow-hidden">
                
                {step !== 'result' && (
                    <TouchableOpacity onPress={handleClose} className="absolute top-4 right-4 z-10 bg-slate-100 p-2 rounded-full">
                        <X size={20} color="#94A3B8" />
                    </TouchableOpacity>
                )}

                {/* --- ÉTAPE 1 : DÉPENSES --- */}
                {step === 'expenses' && (
                    <Animated.View entering={FadeInDown} className="w-full items-center">
                        <Image source={require('../assets/images/coinly/coinly_teaching.png')} className="w-32 h-32 mb-4" resizeMode="contain" />
                        
                        <Text className="text-xl font-black text-slate-800 text-center mb-2">Bilan du jour 🌙</Text>
                        <Text className="text-slate-500 text-center mb-6 font-medium">As-tu fait une dépense 'Plaisir' imprévue aujourd'hui ?</Text>

                        <View className="flex-row items-center justify-center mb-6 bg-slate-50 rounded-2xl w-full py-4 border border-slate-200">
                            <TextInput
                                value={expenseAmount}
                                onChangeText={setExpenseAmount}
                                placeholder="0"
                                keyboardType="numeric"
                                className="text-4xl font-black text-slate-900 text-center min-w-[80px]"
                                placeholderTextColor="#CBD5E1"
                            />
                            <Text className="text-2xl font-black text-slate-400 ml-2">€</Text>
                        </View>

                        <TouchableOpacity onPress={handleNext} className="w-full bg-[#FFC800] py-4 rounded-2xl border-b-4 border-[#D9A300] active:border-b-0 active:mt-1 items-center">
                            <Text className="text-[#714E08] font-black text-lg uppercase">Suivant</Text>
                        </TouchableOpacity>
                    </Animated.View>
                )}

                {/* --- ÉTAPE 2 : ÉPARGNE --- */}
                {step === 'savings' && (
                    <Animated.View entering={FadeInDown} className="w-full items-center">
                        <Image source={require('../assets/images/coinly/coinly_argent.png')} className="w-32 h-32 mb-4" resizeMode="contain" />
                        
                        <Text className="text-xl font-black text-slate-800 text-center mb-2">L'Épargne cachée 🐿️</Text>
                        <Text className="text-slate-500 text-center mb-6 font-medium">As-tu économisé sur quelque chose ? (Vélo, Café maison...)</Text>

                        <View className="flex-row items-center justify-center mb-6 bg-green-50 rounded-2xl w-full py-4 border border-green-100">
                            <TextInput
                                value={savedAmount}
                                onChangeText={setSavedAmount}
                                placeholder="0"
                                keyboardType="numeric"
                                className="text-4xl font-black text-green-600 text-center min-w-[80px]"
                                placeholderTextColor="#86EFAC"
                            />
                            <Text className="text-2xl font-black text-green-400 ml-2">€</Text>
                        </View>

                        <TouchableOpacity onPress={handleNext} className="w-full bg-green-500 py-4 rounded-2xl border-b-4 border-green-700 active:border-b-0 active:mt-1 items-center">
                            <Text className="text-white font-black text-lg uppercase">Calculer l'impact</Text>
                        </TouchableOpacity>
                    </Animated.View>
                )}

                {/* --- ÉTAPE 3 : RÉSULTAT --- */}
                {step === 'result' && (
                    <Animated.View entering={ZoomIn} className="w-full items-center pt-4">
                        
                        {/* Mascotte selon le résultat */}
                        <Image 
                            source={impactData.isPositive || impactData.netImpact === 0
                                ? require('../assets/images/coinly/coinly_happy.png') 
                                : require('../assets/images/coinly/coinly_sad.png')} 
                            className="w-40 h-40 mb-6" 
                            resizeMode="contain" 
                        />

                        {/* Titre */}
                        <Text className={`text-2xl font-black text-center mb-2 ${impactData.isPositive ? 'text-green-600' : 'text-slate-700'}`}>
                            {impactData.netImpact > 0 ? "BRAVO ! 🎉" : (impactData.netImpact < 0 ? "Aïe... Courage !" : "Rien à signaler 👍")}
                        </Text>

                        {/* Impact Explication */}
                        {impactData.netImpact !== 0 ? (
                            <View className={`w-full p-4 rounded-2xl border-2 mb-6 ${impactData.isPositive ? 'bg-green-50 border-green-200' : 'bg-orange-50 border-orange-200'}`}>
                                <Text className="text-center font-bold text-slate-700 text-lg mb-1">
                                    Impact sur ta liberté :
                                </Text>
                                <Text className={`text-center font-black text-3xl ${impactData.isPositive ? 'text-green-600' : 'text-orange-500'}`}>
                                    {impactData.isPositive ? '+' : ''}{impactData.daysImpact} Jours 🚀
                                </Text>
                                <Text className="text-center text-xs text-slate-400 mt-2 italic">
                                    Projection sur 20 ans : {impactData.futureValue.toFixed(0)}€
                                </Text>
                            </View>
                        ) : (
                            <Text className="text-slate-500 text-center font-medium mb-8 text-lg">
                                La discipline est la clé de la réussite. Continue comme ça !
                            </Text>
                        )}

                        <TouchableOpacity onPress={handleClose} className="w-full bg-slate-800 py-4 rounded-2xl border-b-4 border-slate-900 active:border-b-0 active:mt-1 items-center">
                            <Text className="text-white font-black text-lg uppercase">Valider et Fermer</Text>
                        </TouchableOpacity>

                    </Animated.View>
                )}

            </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}
