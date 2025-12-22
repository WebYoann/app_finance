import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  ArrowRight,
  Flame,
  Gift,
  Heart,
  Play,
  Shield,
  TrendingUp,
  Zap
} from 'lucide-react-native';
import React, { useState } from 'react';
import { Dimensions, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, Stop, LinearGradient as SvgLinearGradient } from 'react-native-svg';

// Stores & Components
// Assure-toi que ces chemins sont corrects par rapport à ton projet
import DailyCheckInModal from '../../components/DailyCheckInModal';
import GameModal from '../components/GameModal'; // Import GameModal
import { useUserStore } from '../../store/useStore';
import { INFLATION_CHAPTER_LEVELS, QUEST_VALIDATION_LEVEL } from '../../src/data/chapters'; // Import Levels

const SCREEN_WIDTH = Dimensions.get('window').width;

// --- CONFIGURATION DE LA JAUGE ---
const CIRCLE_SIZE = SCREEN_WIDTH * 0.90;
const STROKE_WIDTH = 32;
const RADIUS = (CIRCLE_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const ARC_LENGTH = CIRCUMFERENCE * 0.70;

// --- INTERFACE TYPESCRIPT ---
interface GameCardProps {
  children: React.ReactNode;
  color?: string;
  borderColor?: string;
  className?: string;
  onPress?: () => void;
}

// --- COMPOSANT : JUICY CARD ---
const GameCard = ({ 
  children, 
  color = "white", 
  borderColor = "#E2E8F0", 
  className = "", 
  onPress 
}: GameCardProps) => {
  const Container = onPress ? TouchableOpacity : View;
  
  return (
    <Container 
      activeOpacity={0.9} 
      onPress={onPress}
      className={`bg-${color} rounded-[32px] border border-slate-100 border-b-[6px] p-4 shadow-sm ${className}`}
      style={{ borderColor: borderColor }}
    >
      {children}
    </Container>
  );
};

export default function HomeScreen() {
  const router = useRouter();
  const { name, netWorth, streak, lives, monthlySavings, ttmYears, subscriptionAction } = useUserStore();
  const [showRoutine, setShowRoutine] = useState(false);
  const [showLevel5, setShowLevel5] = useState(false); // State for Quest Modal
  const insets = useSafeAreaInsets();

  // Données Simulées
  const yearsToGoal = ttmYears || "---"; // Utilisation de ttmYears depuis le store
  const nextMilestone = 5000;
  const safeNetWorth = netWorth || 0;
  const progressToMilestone = Math.min(100, (safeNetWorth / nextMilestone) * 100);
  
  // Calcul SVG
  const strokeDashoffset = ARC_LENGTH - (progressToMilestone / 100) * ARC_LENGTH;
  const initialRotation = 144;

  const displayTTM = () => {
      if (yearsToGoal === "∞" || yearsToGoal === "0.0") return yearsToGoal;
      return yearsToGoal;
  };

  const displayUnit = () => {
      if (yearsToGoal === "∞") return "";
      return "ans";
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#4EC0E9' }}> 
      <Image 
        source={require('../../assets/images/bg_sky.png')} 
        className="absolute w-full h-full opacity-100" 
        resizeMode="cover" 
      />
      <LinearGradient 
        colors={['rgba(255,255,255,0.8)', 'rgba(255,255,255,0.4)']} 
        style={{ position: 'absolute', width: '100%', height: '100%' }} 
      />

      {/* --- LAYER 2: CONTENT (The actual dashboard) --- */}
      <View className="flex-1" style={{ paddingTop: insets.top + 10 }}>
        <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
          
          {/* --- HEADER : GAMIFIÉ --- */}
          <View className="flex-row justify-between items-center px-6 mb-4">
             {/* Niveau / Avatar */}
             <View className="flex-row items-center">
                <View className="bg-white rounded-full border-[3px] border-white shadow-sm mr-3">
                   <View className="w-12 h-12 bg-yellow-400 rounded-full items-center justify-center border-b-4 border-yellow-500">
                      <Text className="text-2xl">😎</Text>
                   </View>
                </View>
                <View>
                   <Text 
                    className="text-white font-black text-xl shadow-sm" 
                    style={{ textShadowColor: 'rgba(0,0,0,0.2)', textShadowOffset: {width: 1, height: 1}, textShadowRadius: 3 }}
                   >
                     {name || 'Joueur'}
                   </Text>
                   <View className="bg-black/20 px-3 py-0.5 rounded-full self-start border border-white/20">
                     <Text className="text-white text-[10px] font-bold uppercase">Niveau 1</Text>
                   </View>
                </View>
             </View>
             
             {/* Compteurs (Vies & Streak) */}
             <View className="flex-row">
                <View className="flex-row items-center bg-white px-3 py-1.5 rounded-full border-b-[3px] border-slate-200 mr-3">
                   <Flame size={20} color="#F97316" fill="#F97316" />
                   <Text className="text-orange-500 font-black ml-1.5 text-base">{streak || 0}</Text>
                </View>
                <View className="flex-row items-center bg-white px-3 py-1.5 rounded-full border-b-[3px] border-slate-200">
                   <Heart size={20} color="#EF4444" fill="#EF4444" />
                   <Text className="text-red-500 font-black ml-1.5 text-base">{lives || 3}</Text>
                </View>
             </View>
          </View>

          {/* --- HERO : LE RÉACTEUR TTM --- */}
          {/* Marge réduite (mt-4) pour remonter le tout */}
          <View className="items-center justify-center mt-4 mb-6 relative">
              
              {/* Le Cercle SVG */}
              <View style={{ width: CIRCLE_SIZE, height: CIRCLE_SIZE }}>
                  <Svg width={CIRCLE_SIZE} height={CIRCLE_SIZE}>
                      <Defs>
                          <SvgLinearGradient id="progressGrad" x1="0" y1="0" x2="1" y2="0">
                              <Stop offset="0" stopColor="#4ADE80" />
                              <Stop offset="1" stopColor="#22C55E" />
                          </SvgLinearGradient>
                      </Defs>
                      <Circle
                          stroke="rgba(255,255,255,0.5)" cx={CIRCLE_SIZE / 2} cy={CIRCLE_SIZE / 2} r={RADIUS}
                          strokeWidth={STROKE_WIDTH} strokeDasharray={`${ARC_LENGTH} ${CIRCUMFERENCE}`}
                          strokeLinecap="round" fill="none" rotation={initialRotation}
                          origin={`${CIRCLE_SIZE / 2}, ${CIRCLE_SIZE / 2}`}
                      />
                      <Circle
                          stroke="url(#progressGrad)" cx={CIRCLE_SIZE / 2} cy={CIRCLE_SIZE / 2} r={RADIUS}
                          strokeWidth={STROKE_WIDTH} strokeDasharray={`${ARC_LENGTH} ${CIRCUMFERENCE}`}
                          strokeDashoffset={strokeDashoffset} strokeLinecap="round" fill="none"
                          rotation={initialRotation} origin={`${CIRCLE_SIZE / 2}, ${CIRCLE_SIZE / 2}`}
                      />
                  </Svg>
                  
                  {/* CIBLE (Coffre) - Ajusté légèrement */}
                  <View className="absolute bottom-[16%] right-[10%] bg-white p-2 rounded-full shadow-lg border-2 border-yellow-400 rotate-12">
                     <Gift size={20} color="#F59E0B" fill="#FCD34D" />
                  </View>
              </View>

              {/* CONTENU CENTRAL : AJUSTEMENT "SANDWICH" */}
              {/* top-[-40px] remonte drastiquement le tout pour le centrer dans le cercle */}
              <View className="absolute items-center justify-center top-[-40px] w-full h-full" style={{ zIndex: 50 }}>
                  
                  {/* MASCOTTE : w-64 h-64 + Marge négative augmentée pour coller au texte */}
                  <Image 
                    source={require('../../assets/images/coinly/coinly_argent.png')} 
                    className="w-72 h-64 mb-[-60px]"
                    style={{ zIndex: 20 }}
                    resizeMode="contain"
                  />
                  
                  {/* GROUPE TEXTE : Compacté */}
                  {/* pt-0 et suppression des espaces superflus */}
                  <View className="items-center pt-0" style={{ zIndex: 1000, elevation: 100 }}>
                    <Text 
                        className="text-white font-bold uppercase text-[10px] tracking-widest opacity-90 mb-0 shadow-sm"
                        style={{ textShadowColor: 'rgba(0,0,0,0.3)', textShadowOffset: {width: 1, height: 1}, textShadowRadius: 4 }}
                    >
                        Liberté dans
                    </Text>
                    
                    {/* CORRECTION CLIP : mt-[-10px] pour remonter malgré le padding interne */}
                    <Text 
                        className="text-7xl font-black text-white mt-[-10px] pt-4" 
                        style={{ 
                            lineHeight: 85,
                            textShadowColor: 'rgba(0,0,0,0.2)', 
                            textShadowOffset: {width: 0, height: 4}, 
                            textShadowRadius: 8 
                        }}
                    >
                        {displayTTM()}<Text className="text-4xl" style={{ lineHeight: 85 }}>{displayUnit()}</Text>
                    </Text>
                    
                    {/* Badge remonté (mt-2) */}
                    <View className="bg-white px-4 py-1.5 rounded-full mt-2 shadow-md border-2 border-white">
                       <Text className="text-[#4EC0E9] font-black text-[10px] uppercase tracking-wide">
                           Prochain objectif : {nextMilestone}€ 🎯
                       </Text>
                    </View>
                  </View>
              </View>
          </View>

          {/* --- SECTION ACTION (Le "Dock" de contrôle) --- */}
          <View className="px-5">
              
              {/* GROS BOUTON : CONTINUER */}
              <TouchableOpacity 
                activeOpacity={0.9}
                onPress={() => router.push('/(tabs)/quests')}
                className="w-full bg-[#FFC800] rounded-[30px] border border-[#D9A300] border-b-[8px] p-1 shadow-sm mb-5"
              >
                  <View className="flex-row items-center justify-between px-6 py-5">
                      <View>
                          <Text className="text-[#714E08] font-black text-xl uppercase tracking-wider">
                              C'est parti !
                          </Text>
                          <Text className="text-[#8B6E26] font-bold text-sm mt-1">
                              Module : Le budget invincible
                          </Text>
                      </View>
                      <View className="bg-white rounded-full p-4 shadow-sm">
                           <Play size={32} color="#D9A300" fill="#FFC800" />
                      </View>
                  </View>
              </TouchableOpacity>

              {/* GRID STATS */}
              <View className="flex-row justify-between mb-5">
                  {/* Carte Patrimoine */}
                  <View style={{ width: '48%' }}>
                    <GameCard color="white" borderColor="#CBD5E1" className="pt-5 pb-5 h-full">
                        <View className="bg-blue-100 w-10 h-10 rounded-full items-center justify-center mb-3">
                            <Shield size={20} color="#3B82F6" strokeWidth={3} />
                        </View>
                        <Text className="text-slate-400 font-extrabold text-[11px] uppercase tracking-wide">Patrimoine</Text>
                        <Text className="text-slate-800 font-black text-2xl">{safeNetWorth} €</Text>
                        <Text className="text-green-500 font-bold text-xs mt-1 bg-green-100 self-start px-2 py-0.5 rounded-lg">
                            +12% 🚀
                        </Text>
                    </GameCard>
                  </View>

                  {/* Carte Épargne */}
                  <View style={{ width: '48%' }}>
                    <GameCard color="white" borderColor="#CBD5E1" className="pt-5 pb-5 h-full">
                        <View className="bg-emerald-100 w-10 h-10 rounded-full items-center justify-center mb-3">
                            <TrendingUp size={20} color="#10B981" strokeWidth={3} />
                        </View>
                        <Text className="text-slate-400 font-extrabold text-[11px] uppercase tracking-wide">Épargne/Mois</Text>
                        <Text className="text-slate-800 font-black text-2xl">+{monthlySavings || 0} €</Text>
                        <View className="w-full bg-slate-100 h-2 rounded-full mt-2 overflow-hidden">
                            <View className="bg-emerald-400 h-full w-[60%]" />
                        </View>
                    </GameCard>
                  </View>
              </View>
              
              {/* QUÊTE SECONDAIRE (Dashboard Logic) */}
              {subscriptionAction === 'LATER' && (
                  <TouchableOpacity 
                    onPress={() => setShowLevel5(true)}
                    activeOpacity={0.95}
                    className="w-full bg-white rounded-[24px] border-l-[6px] border-slate-100 border-l-orange-500 shadow-sm p-4 mb-5 flex-row items-center"
                  >
                      <View className="bg-orange-100 p-3 rounded-full mr-4">
                          <Gift size={24} color="#F97316" fill="#FDBA74" />
                      </View>
                      <View className="flex-1">
                          <Text className="text-orange-600 font-black text-xs uppercase tracking-wider mb-1">🎯 Mission en cours</Text>
                          <Text className="text-slate-800 font-bold text-lg leading-6">Chasse au Gaspi</Text>
                          <Text className="text-slate-500 text-xs font-medium mt-1">Coupe une dépense pour mettre à jour ton TTM.</Text>
                      </View>
                      <View className="bg-orange-500 px-3 py-2 rounded-xl">
                           <Text className="text-white font-bold text-xs">J'AI RÉSILIÉ</Text>
                      </View>
                  </TouchableOpacity>
              )}

              {/* BILAN RAPIDE */}
              <GameCard 
                onPress={() => setShowRoutine(true)}
                color="white" 
                borderColor="#CBD5E1" 
                className="flex-row items-center py-4"
              >
                 <View className="bg-purple-100 p-3 rounded-2xl mr-4">
                     <Zap size={24} color="#9333EA" fill="#D8B4FE" />
                 </View>
                 <View className="flex-1">
                     <Text className="text-slate-800 font-black text-lg">Bilan Rapide</Text>
                     <Text className="text-slate-500 font-bold text-xs">As-tu dépensé aujourd'hui ?</Text>
                 </View>
                 <ArrowRight size={24} color="#CBD5E1" strokeWidth={3} />
              </GameCard>

          </View>
        </ScrollView>
      </View>

      <DailyCheckInModal 
        visible={showRoutine} 
        onClose={() => setShowRoutine(false)} 
      />

      {/* GAME MODAL POUR QUÊTE SECONDAIRE */}
      <GameModal 
        visible={showLevel5} 
        level={QUEST_VALIDATION_LEVEL} // Niveau de Validation Spécial
        onClose={() => setShowLevel5(false)}
        onComplete={() => setShowLevel5(false)}
      />
    </View>
  );
}
