import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Brain, Check, Gamepad2, Play, Rocket } from "lucide-react-native";
import React, { useState } from "react";
import {
    Dimensions,
    Image,
    ScrollView,
    StatusBar,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useUserStore } from "../store/useStore";

const { width } = Dimensions.get('window');

type UserClass = "STUDENT" | "PRO" | "ENTREPRENEUR";

interface RPGClass {
  id: UserClass;
  title: string;
  image: any;
  imageClasses: string; // New property for custom sizing
  color: string;
  stats: { label: string; value: number; color: string }[];
  difficulty: string;
  flavorText: string;
}

const RPG_CLASSES: RPGClass[] = [
  {
    id: "STUDENT",
    title: "L'Étudiant",
    image: require('../assets/images/coinly/coinly_student.png'),
    imageClasses: "w-[650px] h-[650px] -mb-44",
    color: "#3B82F6",
    difficulty: "DÉBUTANT",
    flavorText: "Le maître du temps. Pauvre en or, mais riche en avenir.",
    stats: [
      { label: "TEMPS", value: 90, color: "bg-green-500" },
      { label: "CAPITAL", value: 10, color: "bg-red-500" },
      { label: "RISQUE", value: 20, color: "bg-blue-500" }
    ]
  },
  {
    id: "PRO",
    title: "Le Jeune Actif",
    image: require('../assets/images/coinly/coinly_pro.png'),
    imageClasses: "w-[650px] h-[650px] -mb-48",
    color: "#10B981",
    difficulty: "INTERMÉDIAIRE",
    flavorText: "La force tranquille. Un flux d'or régulier pour bâtir l'empire.",
    stats: [
      { label: "TEMPS", value: 40, color: "bg-yellow-500" },
      { label: "CAPITAL", value: 60, color: "bg-green-500" },
      { label: "RISQUE", value: 40, color: "bg-blue-500" }
    ]
  },
  {
    id: "ENTREPRENEUR",
    title: "L'Entrepreneur",
    image: require('../assets/images/coinly/coinly_entrepreneur.png'),
    imageClasses: "w-[360px] h-[360px] -mb-14",
    color: "#F59E0B",
    difficulty: "EXPERT",
    flavorText: "Le conquérant. Prêt à tout perdre pour tout gagner.",
    stats: [
      { label: "TEMPS", value: 10, color: "bg-red-500" },
      { label: "CAPITAL", value: 90, color: "bg-green-500" },
      { label: "RISQUE", value: 90, color: "bg-red-500" }
    ]
  }
];

const RPGStatBar = ({ label, value, color }: { label: string; value: number; color: string }) => (
    <View className="flex-row items-center mb-2">
        <Text className="text-slate-500 font-bold text-[10px] w-14 text-right mr-2">{label}</Text>
        <View className="flex-1 h-3 bg-slate-200 rounded-full overflow-hidden">
            <View className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
        </View>
    </View>
);

export default function OnboardingScreen() {
  const router = useRouter();
  const [step, setStep] = useState<'WELCOME' | 'SELECTION'>('WELCOME');
  const [selectedClass, setSelectedClass] = useState<UserClass | null>(null);
  const setUserClass = useUserStore((state) => state.setUserClass);

  const handleClassSelect = (classId: UserClass) => {
    setSelectedClass(classId);
  };

  const handleValidation = () => {
    if (selectedClass) {
        setUserClass(selectedClass);
        router.push("/initialization");
    }
  };

  const renderWelcome = () => (
    <View className="flex-1 justify-between items-center">
       <View className="items-center mt-12 w-full">
            {/* Header Badge */}
            <View className="bg-slate-900/10 px-4 py-1 rounded-full border border-slate-900/10 backdrop-blur-sm mb-10">
                <Text className="text-slate-900 font-bold text-xs uppercase tracking-widest">
                    FINANCE RPG • v1.0
                </Text>
            </View>

            {/* HERO SECTION */}
            <View className="items-center w-full px-4 relative z-10 -mt-20">
                {/* MASCOTTE AVEC OMBRE AU SOL */}
                <View className="items-center mb-6">
                    <View className="w-80 h-80 z-10">
                        <Image 
                            source={require('../assets/images/coinly/coinly_argent.png')}
                            className="w-full h-full"
                            resizeMode="contain"
                        />
                    </View>
                    {/* Shadow Ground */}
                    <View className="w-56 h-6 bg-black/10 rounded-[100%] -mt-24 transform scale-x-125 blur-sm" />
                </View>

                {/* TITRE */}
                <Text 
                    className="text-slate-900 font-black text-4xl text-center leading-[1.1] mb-2" 
                    style={{ 
                        textShadowColor: 'rgba(255,255,255,0.6)', 
                        textShadowOffset: {width: 0, height: 2}, 
                        textShadowRadius: 4 
                    }}
                >
                    Ton Premier{"\n"}
                    <Text className="text-orange-500">Million</Text> commence ici
                </Text>

                {/* SUBTITLE */}
                <Text className="text-slate-600 text-center text-lg leading-6 font-semibold px-4 mb-6">
                    Ne laisse pas dormir ton argent. Relève des défis, apprends les règles cachées et accélère ta route vers la liberté.
                </Text>
            </View>
        </View>

        {/* FEATURES HIGHLIGHTS */}
        <View className="flex-row justify-center items-center mb-8 w-full px-4">
             <View className="items-center mx-3">
                <View className="bg-white p-3 rounded-2xl shadow-sm mb-2">
                    <Gamepad2 size={24} color="#475569" />
                </View>
                <Text className="text-[10px] uppercase font-bold text-slate-600 tracking-wider">Quêtes & Jeux</Text>
             </View>
             
             <View className="items-center mx-3">
                <View className="bg-white p-3 rounded-2xl shadow-sm mb-2">
                    <Brain size={24} color="#475569" />
                </View>
                <Text className="text-[10px] uppercase font-bold text-slate-600 tracking-wider">Savoir</Text>
             </View>

             <View className="items-center mx-3">
                <View className="bg-white p-3 rounded-2xl shadow-sm mb-2">
                    <Rocket size={24} color="#475569" />
                </View>
                <Text className="text-[10px] uppercase font-bold text-slate-600 tracking-wider">Vers le Million</Text>
             </View>
        </View>

        {/* Action Button & Footer */}
        <View className="w-full items-center pb-8">
            <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => setStep('SELECTION')}
                className="bg-yellow-400 w-full max-w-sm py-5 rounded-full flex-row items-center justify-center shadow-lg border-b-[4px] border-yellow-500 mb-6"
            >
                <Play size={24} color="#0F172A" fill="#0F172A" className="mr-3" />
                <Text className="text-slate-900 font-extrabold text-xl uppercase tracking-wide">
                    COMMENCER L'AVENTURE
                </Text>
            </TouchableOpacity>
            
            <Text className="text-slate-500 text-[10px] font-medium uppercase tracking-wide">
                🛡️ 100% Sécurisé • Données stockées localement
            </Text>
        </View>
    </View>
  );

  const renderSelection = () => (
    <View className="flex-1 w-full">
        <View className="items-center mb-6 mt-2">
            <Text className="text-slate-900 text-2xl font-black text-center mb-2">
                Quel est ton profil de départ ?
            </Text>
            <Text className="text-slate-600 text-center text-sm px-8 font-medium">
                Ton point de départ détermine ta stratégie. Pas d'inquiétude, tu pourras évoluer.
            </Text>
        </View>

        <ScrollView 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 160 }}
            className="w-full"
        >
            {RPG_CLASSES.map((item) => {
                const isSelected = selectedClass === item.id;
                
                return (
                    <TouchableOpacity
                        key={item.id}
                        activeOpacity={0.95}
                        onPress={() => handleClassSelect(item.id)}
                        className={`bg-white rounded-[32px] mb-6 overflow-hidden relative ${
                            isSelected 
                            ? 'border-[4px] border-yellow-400 border-b-[8px] border-b-yellow-600 shadow-2xl scale-[1.02]' 
                            : 'border-[3px] border-slate-900 border-b-[8px] border-b-black shadow-xl'
                        }`}
                    >
                         {/* SELECTED GLOW */}
                         {isSelected && <View className="absolute inset-0 bg-yellow-400/5 pointer-events-none z-0" />}
                        
                        {/* CHECK MARK (Top Right) */}
                        {isSelected && (
                            <View className="absolute top-4 right-4 bg-yellow-400 rounded-full p-2 border-2 border-white shadow-sm z-20">
                                <Check size={20} color="white" strokeWidth={4} />
                            </View>
                        )}

                        {/* 1. HERO STAGE */}
                        <View className="h-[260px] items-center justify-end relative z-10 mt-4 overflow-visible">
                            {/* Focused Glow (Expanded) */}
                            <View 
                                className="absolute w-60 h-60 rounded-[40px] opacity-20 mb-8"
                                style={{ backgroundColor: item.color }}
                            />
                            {/* Avatar (Massive & Dynamic) */}
                            <Image 
                                source={item.image} 
                                className={item.imageClasses} 
                                resizeMode="contain" 
                            />
                        </View>

                        {/* 2. IDENTITY */}
                        <View className="items-center px-4">
                            <Text className="text-3xl font-black text-slate-900 text-center uppercase tracking-wider mt-2">
                                {item.title}
                            </Text>
                            <Text className="text-slate-500 italic text-center px-2 my-2 leading-5">
                                "{item.flavorText}"
                            </Text>
                        </View>

                        {/* 3. SPECS (Body) */}
                        <View className="px-5 pb-6 w-full">
                            {/* Stats Grid */}
                             <View className="bg-slate-50 rounded-2xl p-3 border border-slate-100 mb-4">
                                 {item.stats.map((stat, idx) => (
                                     <RPGStatBar key={idx} label={stat.label} value={stat.value} color={stat.color} />
                                 ))}
                             </View>

                            {/* Difficulty Footer */}
                            <View className="bg-slate-900 rounded-xl p-3 items-center border border-slate-800 shadow-sm">
                                <Text className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">
                                    Difficulté Estimée
                                </Text>
                                <Text className={`font-black text-lg uppercase ${
                                    item.difficulty === 'DÉBUTANT' ? 'text-[#4ADE80]' : 
                                    item.difficulty === 'INTERMÉDIAIRE' ? 'text-[#FACC15]' : 'text-[#F87171]'
                                }`}>
                                    {item.difficulty}
                                </Text>
                            </View>
                        </View>
                    </TouchableOpacity>
                );
            })}
        </ScrollView>

        {/* Validation Button */}
        <View className="absolute bottom-6 left-0 right-0">
             <TouchableOpacity
                onPress={handleValidation}
                disabled={!selectedClass}
                activeOpacity={0.9}
                className={`py-4 px-8 rounded-full flex-row items-center justify-center shadow-lg border-b-[4px] ${
                    selectedClass 
                    ? 'bg-[#FFC800] border-[#E0B000]' 
                    : 'bg-slate-300 border-slate-400'
                }`}
            >
                <Text className={`font-black text-lg uppercase ${selectedClass ? 'text-slate-900' : 'text-slate-500'}`}>
                    {selectedClass ? "Valider ce profil" : "Sélectionne une classe"}
                </Text>
            </TouchableOpacity>
        </View>
    </View>
  );

  return (
    <View className="flex-1 bg-[#4EC0E9]">
      <StatusBar barStyle={step === 'WELCOME' ? "dark-content" : "light-content"} />

      <Image 
        source={require('../assets/images/bg_sky.png')} 
        className="absolute w-full h-full opacity-100" 
        resizeMode="cover" 
      />
      <LinearGradient 
        colors={['rgba(255,255,255,0.8)', 'rgba(255,255,255,0.4)']} 
        style={{ position: 'absolute', width: '100%', height: '100%' }} 
      />

      <SafeAreaView className="flex-1 px-6">
        {step === 'WELCOME' ? renderWelcome() : renderSelection()}
      </SafeAreaView>
    </View>
  );
}
