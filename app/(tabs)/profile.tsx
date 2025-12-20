import React from 'react';
import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
    Bell,
    ChevronRight,
    CircleHelp,
    CreditCard,
    Flame,
    LogOut,
    PiggyBank,
    Settings,
    Shield,
    Trophy,
    User,
    Zap
} from 'lucide-react-native';
import { useUserStore } from '../../store/useStore';

export default function ProfileScreen() {
    const { name, netWorth, xp, streak, lives, isGuest, createAccount, resetStore, totalSavedFromRoutine } = useUserStore();

    const handleCreateAccount = () => {
        createAccount();
        // Simulation d'un flow d'inscription
    };

    return (
        <View className="flex-1 bg-[#F8FAFC]">
            {/* Fond Header */}
            <View className="h-64 w-full absolute top-0">
                <Image source={require('../../assets/images/bg_sky.png')} className="w-full h-full" resizeMode="cover" />
                <LinearGradient
                    colors={['rgba(59, 130, 246, 0)', 'rgba(248, 250, 252, 1)']}
                    style={{ position: 'absolute', width: '100%', height: '100%' }}
                />
            </View>

            <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
                
                {/* HEADER PROFIL */}
                <View className="items-center pt-20 px-6 mb-8">
                    <View className="bg-white p-1 rounded-full shadow-lg mb-4">
                        <Image source={require('../../assets/images/coinly/coinly.png')} className="w-24 h-24 rounded-full bg-slate-50" resizeMode="contain" />
                        <View className="absolute bottom-0 right-0 bg-green-500 w-6 h-6 rounded-full border-4 border-white" />
                    </View>
                    <Text className="text-2xl font-black text-slate-800 mb-1">{isGuest ? "Invité" : name || "Coinly User"}</Text>
                    <Text className="text-slate-500 font-medium text-sm bg-white/50 px-3 py-1 rounded-full">Membre depuis 2023</Text>
                </View>

                {/* --- CARTE DE STATISTIQUES (IMPACT ROUTINE) --- */}
                {totalSavedFromRoutine > 0 && (
                    <View className="mx-6 mb-8 bg-white p-5 rounded-3xl shadow-sm border border-slate-100 flex-row items-center relative overflow-hidden">
                        {/* Décoration d'arrière-plan */}
                        <View className="absolute -right-6 -bottom-6 w-24 h-24 bg-pink-50 rounded-full" />
                        
                        <View className="bg-pink-100 p-3 rounded-2xl mr-4">
                            <PiggyBank size={28} color="#DB2777" fill="#FBCFE8" />
                        </View>
                        
                        <View className="flex-1">
                            <Text className="text-slate-800 font-black text-3xl">{totalSavedFromRoutine} €</Text>
                            <Text className="text-slate-500 font-bold text-xs uppercase tracking-wide">Économisés grâce à tes routines</Text>
                        </View>
                    </View>
                )}

                {/* GRID STATS */}
                <View className="flex-row flex-wrap justify-between px-6 mb-8">
                    <View className="w-[48%] bg-white p-4 rounded-2xl shadow-sm mb-4 border border-slate-100">
                        <View className="flex-row items-center mb-2">
                            <Flame size={20} color="#F97316" fill="#F97316" />
                            <Text className="text-slate-400 font-bold text-xs ml-2 uppercase">Série</Text>
                        </View>
                        <Text className="text-2xl font-black text-slate-800">{streak} Jours</Text>
                    </View>

                    <View className="w-[48%] bg-white p-4 rounded-2xl shadow-sm mb-4 border border-slate-100">
                        <View className="flex-row items-center mb-2">
                            <Shield size={20} color="#3B82F6" fill="#3B82F6" />
                            <Text className="text-slate-400 font-bold text-xs ml-2 uppercase">Patrimoine</Text>
                        </View>
                        <Text className="text-2xl font-black text-slate-800">{netWorth.toLocaleString()}€</Text>
                    </View>

                    <View className="w-[48%] bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                        <View className="flex-row items-center mb-2">
                            <Trophy size={20} color="#EAB308" fill="#EAB308" />
                            <Text className="text-slate-400 font-bold text-xs ml-2 uppercase">Niveau</Text>
                        </View>
                        <Text className="text-2xl font-black text-slate-800">{Math.floor(xp / 1000) + 1}</Text>
                        <Text className="text-slate-400 text-xs font-medium">{xp % 1000} / 1000 XP</Text>
                    </View>

                    <View className="w-[48%] bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                        <View className="flex-row items-center mb-2">
                            <Zap size={20} color="#EF4444" fill="#EF4444" />
                            <Text className="text-slate-400 font-bold text-xs ml-2 uppercase">Énergie</Text>
                        </View>
                        <Text className="text-2xl font-black text-slate-800">{lives} / 3</Text>
                        <Text className="text-green-500 text-xs font-bold">Plein dans 4h</Text>
                    </View>
                </View>

                {/* HOOK GUEST */}
                {isGuest && (
                    <View className="mx-6 mb-8">
                        <LinearGradient
                            colors={['#3B82F6', '#2563EB']}
                            className="rounded-3xl p-6 shadow-lg relative overflow-hidden"
                        >
                            <View className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-2xl" />
                            
                            <View className="flex-row items-start justify-between mb-4">
                                <View className="flex-1 mr-4">
                                    <Text className="text-white font-black text-xl mb-2">Sauvegarde ta progression ! 💾</Text>
                                    <Text className="text-blue-100 font-medium leading-5">
                                        Crée un compte gratuit pour ne jamais perdre tes XP, ton TTM et tes badges.
                                    </Text>
                                </View>
                                <View className="bg-white/20 p-3 rounded-full">
                                    <User size={24} color="white" />
                                </View>
                            </View>

                            <TouchableOpacity 
                                onPress={handleCreateAccount}
                                className="bg-white w-full py-3 rounded-xl items-center active:opacity-90"
                            >
                                <Text className="text-blue-600 font-black text-sm uppercase">Créer mon profil</Text>
                            </TouchableOpacity>
                        </LinearGradient>
                    </View>
                )}

                {/* MENU RÉGLAGES */}
                <View className="mx-6 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden mb-8">
                    <MenuItem icon={<Bell size={20} color="#64748B" />} label="Notifications" />
                    <MenuItem icon={<CreditCard size={20} color="#64748B" />} label="Abonnement Premium" badge="PRO" />
                    <MenuItem icon={<Settings size={20} color="#64748B" />} label="Réglages de l'app" />
                    <MenuItem icon={<CircleHelp size={20} color="#64748B" />} label="Aide & Support" last />
                </View>

                {/* DANGER ZONE */}
                <TouchableOpacity onPress={resetStore} className="mx-6 py-4 items-center flex-row justify-center opacity-50">
                    <LogOut size={16} color="#EF4444" />
                    <Text className="text-red-500 font-bold ml-2 text-sm">Déconnexion / Reset</Text>
                </TouchableOpacity>

            </ScrollView>
        </View>
    );
}

const MenuItem = ({ icon, label, badge, last }: any) => (
    <TouchableOpacity className={`flex-row items-center p-4 ${!last ? 'border-b border-slate-100' : ''} active:bg-slate-50`}>
        <View className="w-8 items-center">{icon}</View>
        <Text className="flex-1 text-slate-700 font-bold ml-3 text-base">{label}</Text>
        {badge && <View className="bg-yellow-100 px-2 py-0.5 rounded text-xs mr-2"><Text className="text-yellow-700 font-black text-[10px]">{badge}</Text></View>}
        <ChevronRight size={20} color="#CBD5E1" />
    </TouchableOpacity>
);
