import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface Mission {
  id: string;
  title: string;
  description: string;
  xp: number;
  completed: boolean;
  category: "confidence" | "social" | "presence" | "communication";
}

export interface PersonalityScore {
  confidence: number;
  expressiveness: number;
  presence: number;
  communication: number;
}

export interface PersonalityVersion {
  id: string;
  name: string;
  tagline: string;
  traits: string[];
  gradientColors: string[];
}

export interface UserStats {
  name: string;
  level: number;
  xp: number;
  xpToNext: number;
  streak: number;
  totalMissionsCompleted: number;
  lastScanDate: string | null;
  pro: boolean;
  onboarded: boolean;
  goals: string[];
  anxietyLevel: number;
}

interface AppContextType {
  user: UserStats;
  missions: Mission[];
  personality: PersonalityScore;
  versions: PersonalityVersion[];
  activeVersionId: string | null;
  completeMission: (id: string) => void;
  setActiveVersion: (id: string) => void;
  updatePersonality: (scores: PersonalityScore) => void;
  resetDailyMissions: () => void;
  completeOnboarding: (payload: Partial<Pick<UserStats, "name" | "goals" | "anxietyLevel">>) => void;
  togglePro: () => void;
}

const DEFAULT_MISSIONS: Mission[] = [
  {
    id: "m1",
    title: "Hold eye contact",
    description: "Maintain eye contact for 3 seconds during a conversation",
    xp: 50,
    completed: false,
    category: "confidence",
  },
  {
    id: "m2",
    title: "Speak up",
    description: "Add one extra sentence to a conversation today",
    xp: 40,
    completed: false,
    category: "communication",
  },
  {
    id: "m3",
    title: "Give a genuine compliment",
    description: "Tell someone something you genuinely appreciate about them",
    xp: 60,
    completed: false,
    category: "social",
  },
  {
    id: "m4",
    title: "Power pose",
    description: "Stand tall for 2 minutes before a challenge",
    xp: 30,
    completed: false,
    category: "presence",
  },
  {
    id: "m5",
    title: "Start a conversation",
    description: "Initiate a conversation with someone you don't know well",
    xp: 80,
    completed: false,
    category: "social",
  },
];

const DEFAULT_VERSIONS: PersonalityVersion[] = [
  {
    id: "confident",
    name: "Confident You",
    tagline: "Owns every room",
    traits: ["Decisive", "Assertive", "Magnetic", "Fearless"],
    gradientColors: ["#7C3AED", "#A78BFA"],
  },
  {
    id: "social",
    name: "Social You",
    tagline: "Lights up the vibe",
    traits: ["Warm", "Funny", "Engaging", "Energetic"],
    gradientColors: ["#EC4899", "#F9A8D4"],
  },
  {
    id: "leader",
    name: "Leader You",
    tagline: "People follow naturally",
    traits: ["Visionary", "Calm", "Inspiring", "Strategic"],
    gradientColors: ["#06B6D4", "#67E8F9"],
  },
  {
    id: "focused",
    name: "Focused You",
    tagline: "Deep work, deep impact",
    traits: ["Disciplined", "Sharp", "Intentional", "Resilient"],
    gradientColors: ["#10B981", "#6EE7B7"],
  },
];

const DEFAULT_USER: UserStats = {
  name: "Legend",
  level: 1,
  xp: 0,
  xpToNext: 200,
  streak: 0,
  totalMissionsCompleted: 0,
  lastScanDate: null,
  pro: false,
  onboarded: false,
  goals: [],
  anxietyLevel: 2,
};

const DEFAULT_PERSONALITY: PersonalityScore = {
  confidence: 0,
  expressiveness: 0,
  presence: 0,
  communication: 0,
};

const AppContext = createContext<AppContextType | null>(null);
const STORAGE_KEY = "aurax_app_state";

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserStats>(DEFAULT_USER);
  const [missions, setMissions] = useState<Mission[]>(DEFAULT_MISSIONS);
  const [personality, setPersonality] = useState<PersonalityScore>(DEFAULT_PERSONALITY);
  const [activeVersionId, setActiveVersionId] = useState<string | null>(null);

  useEffect(() => {
    loadState();
  }, []);

  const loadState = async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved.user) setUser({ ...DEFAULT_USER, ...saved.user });
        if (saved.missions) setMissions(saved.missions);
        if (saved.personality) setPersonality(saved.personality);
        if (saved.activeVersionId !== undefined) setActiveVersionId(saved.activeVersionId);
      }
    } catch {}
  };

  const saveState = useCallback(async (u: UserStats, m: Mission[], p: PersonalityScore, av: string | null) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ user: u, missions: m, personality: p, activeVersionId: av }));
    } catch {}
  }, []);

  const completeMission = useCallback((id: string) => {
    setMissions((prev) => {
      const mission = prev.find((m) => m.id === id);
      if (!mission || mission.completed) return prev;
      const updated = prev.map((m) => (m.id === id ? { ...m, completed: true } : m));
      setUser((prevUser) => {
        const newXP = prevUser.xp + mission.xp;
        const newTotal = prevUser.totalMissionsCompleted + 1;
        let level = prevUser.level;
        let xpToNext = prevUser.xpToNext;
        let remainingXP = newXP;
        while (remainingXP >= xpToNext) {
          remainingXP -= xpToNext;
          level += 1;
          xpToNext = Math.floor(xpToNext * 1.4);
        }
        const newUser: UserStats = { ...prevUser, xp: remainingXP, xpToNext, level, totalMissionsCompleted: newTotal };
        saveState(newUser, updated, personality, activeVersionId);
        return newUser;
      });
      return updated;
    });
  }, [personality, activeVersionId, saveState]);

  const setActiveVersion = useCallback((id: string) => {
    const newId = activeVersionId === id ? null : id;
    setActiveVersionId(newId);
    setUser((prev) => {
      const newUser = { ...prev, streak: prev.streak + (newId ? 1 : 0) };
      saveState(newUser, missions, personality, newId);
      return newUser;
    });
  }, [activeVersionId, missions, personality, saveState]);

  const updatePersonality = useCallback((scores: PersonalityScore) => {
    const today = new Date().toDateString();
    setPersonality(scores);
    setUser((prev) => {
      const newUser = { ...prev, lastScanDate: today };
      saveState(newUser, missions, scores, activeVersionId);
      return newUser;
    });
  }, [missions, activeVersionId, saveState]);

  const resetDailyMissions = useCallback(() => {
    setMissions(DEFAULT_MISSIONS);
  }, []);

  const completeOnboarding = useCallback((payload: Partial<Pick<UserStats, "name" | "goals" | "anxietyLevel">>) => {
    setUser((prev) => {
      const newUser = { ...prev, ...payload, onboarded: true };
      saveState(newUser, missions, personality, activeVersionId);
      return newUser;
    });
  }, [missions, personality, activeVersionId, saveState]);

  const togglePro = useCallback(() => {
    setUser((prev) => {
      const newUser = { ...prev, pro: !prev.pro };
      saveState(newUser, missions, personality, activeVersionId);
      return newUser;
    });
  }, [missions, personality, activeVersionId, saveState]);

  return (
    <AppContext.Provider value={{ user, missions, personality, versions: DEFAULT_VERSIONS, activeVersionId, completeMission, setActiveVersion, updatePersonality, resetDailyMissions, completeOnboarding, togglePro }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
