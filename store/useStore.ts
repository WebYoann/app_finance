import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

// --- Types ---

export type DailyLog = {
  id: string;
  date: string;
  type: 'EPARGNE' | 'DEPENSE_PLAISIR' | 'IMPREVU';
  amount: number;
  description?: string;
};

export type AssetBreakdown = {
  cash: number;      // Livrets, Comptes (~3%)
  invest: number;    // Bourse, Immo (~7%)
  crypto: number;    // Crypto (~10%)
};

export type MonthlySavingBreakdown = {
  cash: number;   // Épargne mensuelle vers Livrets/Comptes
  invest: number; // Épargne mensuelle vers Bourse/Immo
  crypto: number; // Épargne mensuelle vers Crypto
};

export type UserTag = 'NOVICE' | 'SECURITE_INCOMPLETE' | 'EPC_SECURISEE' | 'INVESTISSEUR' | 'ECOUREUIL' | 'PANIER_PERCE';

// --- Helper: TTM Calculation ---
const calculateTTMValue = (currentWealth: number, monthlySavings: number, annualReturn: number, target: number = 1000000): string => {
  if (currentWealth >= target) return "0.0";
  
  // Si l'épargne est nulle/négative et le rendement faible ou nul, impossible d'atteindre le million
  if (monthlySavings <= 0 && annualReturn <= 0) return "∞";
  
  const monthlyRate = (annualReturn / 100) / 12;
  
  // Cas simple: Taux nul
  if (monthlyRate === 0) {
      if (monthlySavings <= 0) return "∞"; // Pas de croissance
      const monthsNeeded = (target - currentWealth) / monthlySavings;
      return (monthsNeeded / 12).toFixed(1);
  }

  // Formule avec Intérêts Composés + Apport Mensuel (PMT)
  // N = ln( (FV * r + PMT) / (PV * r + PMT) ) / ln(1 + r)
  try {
      const numerator = (target * monthlyRate) + monthlySavings;
      const denominator = (currentWealth * monthlyRate) + monthlySavings;
      
      if (denominator <= 0 || numerator / denominator <= 0) return "∞"; // Cas mathématiquement impossible (log négatif)

      const months = Math.log(numerator / denominator) / Math.log(1 + monthlyRate);
      
      if (!isFinite(months) || months < 0) return "∞";
      if (months > 1200) return "> 100"; // Cap à 100 ans

      return (months / 12).toFixed(1);
  } catch (e) {
      return "∞";
  }
};

// --- Helper: Weighted Rate Calculation ---
const calculateWeightedRate = (breakdown: MonthlySavingBreakdown): number => {
    const total = breakdown.cash + breakdown.invest + breakdown.crypto;
    if (total <= 0) return 5.0; // Taux par défaut si pas d'épargne
    
    // Cash: 3%, Invest: 7%, Crypto: 10%
    const weightedSum = (breakdown.cash * 3) + (breakdown.invest * 7) + (breakdown.crypto * 10);
    return parseFloat((weightedSum / total).toFixed(1));
};

interface UserState {
  // --- 1. Identité & Profil ---
  name: string;
  age: number;
  userClass: 'STUDENT' | 'PRO' | 'ENTREPRENEUR' | null;
  goal: string;
  isOnboarded: boolean;
  isGuest: boolean;
  tags: UserTag[];

  // --- 2. Données Financières ---
  netWorth: number;
  securityGoal: number;
  monthlySavings: number; // Total de l'épargne déclarée (MENSUEL)
  monthlySavingBreakdown: MonthlySavingBreakdown;
  realAverageSavings: number; // Moyenne calculée sur l'historique (QUOTIDIEN)
  returnRate: number;
  assets: AssetBreakdown;

  // --- 3. Gamification & Routine ---
  streak: number;
  xp: number;
  timeSaved: string; // Temps de liberté gagné
  ttmYears: string;  // NOUVEAU: Time To Million (Dynamique)
  totalSavedFromRoutine: number; // NOUVEAU : Total économisé via la routine
  isInvestmentUnlocked: boolean; // NOUVEAU : Débloqué si NetWorth >= 5000
  lastCheckInDate: string | null;
  dailyLogs: DailyLog[];
  lastCompletedQuestDate: string | null;
  subscriptionAction: 'DONE' | 'LATER' | null;
  subscriptionAmount: number; // NOUVEAU: Montant de l'abonnement identifié

  // --- NOUVEAU : SYSTÈME DE VIES ---
  lives: number;
  lastLifeLossDate: string | null;

  // --- Actions ---
  setUserData: (data: Partial<UserState>) => void;
  setUserClass: (userClass: 'STUDENT' | 'PRO' | 'ENTREPRENEUR') => void;
  setInitializationData: (data: { age: number; currentSavings: number; monthlySavings: number; allocations?: { livret: number; bourse: number; crypto: number } }) => void;
  completeOnboarding: () => void;
  
  setLastCheckInDate: (date: string) => void;
  
  submitDailyUpdate: (type: DailyLog['type'], amount: number) => void;
  setAssets: (assets: AssetBreakdown) => void;
  setSavingBreakdown: (breakdown: MonthlySavingBreakdown) => void;
  completeQuest: (xpEarned: number) => void;
  resetStore: () => void;
  
  loseLife: () => void;
  checkLivesRecovery: () => void;

  addDailyRecord: (expense: number, saved: number) => void;
  addToSavings: (amount: number) => void;
  createAccount: () => void;
  setSubscriptionAction: (status: 'DONE' | 'LATER') => void;
  setSubscriptionAmount: (amount: number) => void;
  applySubscriptionSavings: (amount: number) => void;

  calculateTTM: (targetAmount?: number) => string;  
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      // --- Valeurs Initiales ---
      name: '',
      age: 25,
      userClass: null,
      goal: 'security',
      isOnboarded: false,
      isGuest: true,
      tags: ['NOVICE', 'SECURITE_INCOMPLETE'],

      assets: { cash: 0, invest: 0, crypto: 0 },

      netWorth: 1500,
      securityGoal: 3000,
      monthlySavings: 200, 
      monthlySavingBreakdown: { cash: 100, invest: 100, crypto: 0 },
      
      realAverageSavings: 200 / 30.4, 
      returnRate: 5.0, // Défaut

      streak: 0,
      xp: 0,
      timeSaved: '1.5 mois',
      ttmYears: '14.0', // Init
      totalSavedFromRoutine: 0,
      isInvestmentUnlocked: false,
      lastCheckInDate: null,
      dailyLogs: [],
      lastCompletedQuestDate: null,
      subscriptionAction: null,
      subscriptionAmount: 15, // Valeur par défaut

      lives: 3,
      lastLifeLossDate: null,

      // --- Actions ---

      loseLife: () => {
          const state = get();
          if (state.lives > 0) {
              set({ 
                  lives: state.lives - 1,
                  lastLifeLossDate: new Date().toISOString()
              });
          }
      },

      checkLivesRecovery: () => {
          const state = get();
          if (state.lives < 3 && state.lastLifeLossDate) {
              const lastLoss = new Date(state.lastLifeLossDate).getTime();
              const now = new Date().getTime();
              const hoursPassed = (now - lastLoss) / (1000 * 60 * 60);

              if (hoursPassed >= 24) {
                  set({ lives: 3, lastLifeLossDate: null });
              }
          }
      },

      addToSavings: (amount) => {
          const state = get();
          set({ totalSavedFromRoutine: state.totalSavedFromRoutine + amount });
      },

      createAccount: () => {
          set({ isGuest: false });
      },

      setSubscriptionAmount: (amount) => {
          set({ subscriptionAmount: amount });
      },

      applySubscriptionSavings: (amount) => {
          const state = get();
          // Ajout définitif à l'épargne mensuelle
          const newMonthlySavings = state.monthlySavings + amount;
          const newRealSavings = state.realAverageSavings + (amount / 30.4);

          const newTTM = calculateTTMValue(state.netWorth, newMonthlySavings, state.returnRate);

          set({
              monthlySavings: newMonthlySavings,
              realAverageSavings: newRealSavings,
              ttmYears: newTTM,
              subscriptionAmount: amount, // On met à jour aussi le montant stocké pour référence
              subscriptionAction: 'DONE' // On valide la quête
          });
      },

      setSubscriptionAction: (status) => {
          set({ subscriptionAction: status });
      },

      setAssets: (newAssets: AssetBreakdown) => {
        const state = get();
        const total = newAssets.cash + newAssets.invest + newAssets.crypto;

        // Recalcul du TTM avec le nouveau patrimoine
        const newTTM = calculateTTMValue(total, state.monthlySavings, state.returnRate);
        
        // Mise à jour du verrouillage (Fog of War)
        const unlocked = total >= 5000;

        set({
          assets: newAssets,
          netWorth: total,
          ttmYears: newTTM,
          isInvestmentUnlocked: unlocked
        });
      },

      setSavingBreakdown: (breakdown: MonthlySavingBreakdown) => {
        const state = get();
        const total = breakdown.cash + breakdown.invest + breakdown.crypto;
        
        // 1. Calcul du nouveau taux pondéré basé sur l'épargne
        const newRate = calculateWeightedRate(breakdown);

        // 2. Recalcul du TTM
        const newTTM = calculateTTMValue(state.netWorth, total, newRate);

        set({
          monthlySavingBreakdown: breakdown,
          monthlySavings: total,
          realAverageSavings: total / 30.4,
          returnRate: newRate,
          ttmYears: newTTM
        });
      },

      setInitializationData: ({ age, currentSavings, monthlySavings, allocations }) => {
        const target = 1000000;
        
        let breakdown = { 
            cash: Math.floor(monthlySavings * 0.5), 
            invest: Math.floor(monthlySavings * 0.5), 
            crypto: 0 
        };

        if (allocations) {
            // Conversion des pourcentages en montants réels
            // allocations.livret -> cash (Sécurisé)
            // allocations.bourse -> invest
            // allocations.crypto -> crypto
            
            const cashAmount = Math.floor(monthlySavings * (allocations.livret / 100));
            const investAmount = Math.floor(monthlySavings * (allocations.bourse / 100));
            const cryptoAmount = Math.floor(monthlySavings * (allocations.crypto / 100));
            
            breakdown = {
                cash: cashAmount,
                invest: investAmount,
                crypto: cryptoAmount
            };
        }

        // 1. Calcul du rendement pondéré initial
        const newRate = calculateWeightedRate(breakdown);
        
        // 2. Calcul du TTM précis (avec intérêts composés)
        const ttmCompound = calculateTTMValue(currentSavings, monthlySavings, newRate, target);

        set({
            age,
            netWorth: currentSavings,
            monthlySavings,
            ttmYears: ttmCompound,
            returnRate: newRate,
            // On initialise le breakdown avec les valeurs fournies ou par défaut
            monthlySavingBreakdown: breakdown
        });
      },

      setUserData: (data) => set((state) => ({ ...state, ...data })),
      setUserClass: (userClass) => set({ userClass }),

      completeOnboarding: () => {
        const state = get();
        let newTags = [...state.tags];
        if (state.goal === 'security' && !newTags.includes('SECURITE_INCOMPLETE')) {
          newTags.push('SECURITE_INCOMPLETE');
        }
        set({ isOnboarded: true, tags: newTags });
      },

      setLastCheckInDate: (date) => {
        set({ lastCheckInDate: date });
      },

      completeQuest: (xpEarned) => {
        set((state) => ({
          xp: state.xp + xpEarned,
          lastCompletedQuestDate: new Date().toISOString().split('T')[0]
        }));
      },

      submitDailyUpdate: (type, amount) => {
        const state = get();
        const today = new Date().toISOString().split('T')[0];

        const newLog: DailyLog = {
          id: Math.random().toString(36).substr(2, 9),
          date: today,
          type,
          amount,
        };

        let moneyMove = 0;
        if (type === 'EPARGNE') moneyMove = amount;
        else if (type === 'DEPENSE_PLAISIR' || type === 'IMPREVU') moneyMove = -amount;
        
        const newNetWorth = state.netWorth + moneyMove;
        
        // Recalcul TTM suite changement patrimoine
        const newTTM = calculateTTMValue(newNetWorth, state.monthlySavings, state.returnRate);
        const unlocked = newNetWorth >= 5000;

        let newStreak = state.streak;
        let newXp = state.xp;
        if (state.lastCheckInDate !== today) {
          newStreak += 1;
          newXp += 100;
        }

        let newTags = [...state.tags];
        if (newNetWorth >= state.securityGoal) {
          newTags = newTags.filter(t => t !== 'SECURITE_INCOMPLETE');
          if (!newTags.includes('EPC_SECURISEE')) newTags.push('EPC_SECURISEE');
        } else {
          if (!newTags.includes('SECURITE_INCOMPLETE')) newTags.push('SECURITE_INCOMPLETE');
          newTags = newTags.filter(t => t !== 'EPC_SECURISEE');
        }

        let newRealSavings = state.realAverageSavings;
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const recentSavingsLogs = state.dailyLogs
          .filter(log => log.type === 'EPARGNE' && new Date(log.date) >= thirtyDaysAgo)
          .map(log => log.amount)
          .concat(type === 'EPARGNE' ? [amount] : []); 

        if (recentSavingsLogs.length > 0) {
            const totalSavings = recentSavingsLogs.reduce((sum, current) => sum + current, 0);
            newRealSavings = totalSavings / 30; 
        }

        set({
          dailyLogs: [...state.dailyLogs, newLog],
          netWorth: newNetWorth,
          streak: newStreak,
          xp: newXp,
          lastCheckInDate: today,
          tags: newTags,
          realAverageSavings: newRealSavings,
          ttmYears: newTTM,
          isInvestmentUnlocked: unlocked
        });
      },

      addDailyRecord: (expense: number, saved: number) => {
          const { submitDailyUpdate, addToSavings } = get();
          if (expense > 0) submitDailyUpdate('DEPENSE_PLAISIR', expense);
          if (saved > 0) {
              submitDailyUpdate('EPARGNE', saved);
              addToSavings(saved);
          }
          // Si rien, on met juste à jour la streak via un log vide ou une autre méthode si besoin
          // Ici on assume que submitDailyUpdate gère la streak
          if (expense === 0 && saved === 0) {
             // Cas "Rien à signaler" : on force une mise à jour pour la streak
             submitDailyUpdate('EPARGNE', 0); 
          }
      },

      calculateTTM: (targetAmount?: number) => {
          // Utilitaire exposé pour calculs ponctuels (ex: simulateur avec valeurs custom)
          const state = get();
          return calculateTTMValue(state.netWorth, state.monthlySavings, state.returnRate, targetAmount);
      },

      resetStore: () => set({ 
        netWorth: 1500, 
        streak: 0, 
        dailyLogs: [], 
        tags: ['NOVICE', 'SECURITE_INCOMPLETE'],
        assets: { cash: 0, invest: 0, crypto: 0 },
        monthlySavings: 200,
        monthlySavingBreakdown: { cash: 100, invest: 100, crypto: 0 },
        realAverageSavings: 200 / 30.4, 
        returnRate: 5.0,
        isOnboarded: false,
        isGuest: true,
        lastCompletedQuestDate: null,
        lives: 3,
        lastLifeLossDate: null,
        timeSaved: '1.5 mois',
        ttmYears: '14.0',
        totalSavedFromRoutine: 0,
        isInvestmentUnlocked: false,
        subscriptionAction: null,
        subscriptionAmount: 15
      }),
    }),
    {
      name: 'coinly-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
