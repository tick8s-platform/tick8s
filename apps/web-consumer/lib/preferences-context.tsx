"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type AppLanguage = "en" | "hi" | "hinglish";

export interface SavedUpiMethod {
  id: string;
  upiId: string;
  appLabel: "GPay" | "PhonePe" | "Paytm" | "BHIM" | "Other";
  isDefault: boolean;
}

export type SocialCause = "children" | "animals" | "both";

export interface SharedMemory {
  id: string;
  author: string;
  district: string;
  eventTitle: string;
  caption: string;
  imageUrl: string;
  postedAt: string;
}

export interface SocialImpactState {
  checkoutRoundUp: boolean;
  roundUpAmountInr: 5 | 10;
  preferredCause: SocialCause;
}

export interface MenuLocaleCopy {
  menuButton: string;
  drawerTitle: string;
  guestGreeting: string;
  guestPromoBanner: string;
  loginRegister: string;
  myBookings: string;
  myBookingsSub: string;
  offlineVault: string;
  offlineVaultSub: string;
  yourWishlist: string;
  yourWishlistSub: string;
  exploreEvents: string;
  exploreEventsSub: string;
  offersCoupons: string;
  offersCouponsSub: string;
  rewardsPerks: string;
  rewardsPerksSub: string;
  socialTick8s: string;
  socialTick8sSub: string;
  switchToHost: string;
  switchToHostSub: string;
  hostDashboard: string;
  hostDashboardSub: string;
  accountSettings: string;
  accountSettingsSub: string;
  appLanguage: string;
  appLanguageSub: string;
  helpSupport: string;
  helpSupportSub: string;
  aboutTick8s: string;
  aboutTick8sSub: string;
}

export const MENU_COPY: Record<AppLanguage, MenuLocaleCopy> = {
  en: {
    menuButton: "Menu",
    drawerTitle: "Navigation & Pass Hub",
    guestGreeting: "Hey!",
    guestPromoBanner: "Unlock special offers & great benefits",
    loginRegister: "Login / Register",
    myBookings: "Your Orders & Passes",
    myBookingsSub: "View all your bookings, 15s QR passes & GST receipts",
    offlineVault: "Offline Pass Vault",
    offlineVaultSub: "0 kbps IndexedDB passes & M-tickets",
    yourWishlist: "Your Wishlist",
    yourWishlistSub: "Saved shows, artists & favourite venues",
    exploreEvents: "Explore Events",
    exploreEventsSub: "Home feed, search, and category discovery",
    offersCoupons: "Offers & Coupons",
    offersCouponsSub: "General student discounts, cashback, and promos",
    rewardsPerks: "Rewards & Member Perks",
    rewardsPerksSub: "Superstar status, Student ID & personal vouchers",
    socialTick8s: "Social Tick8's",
    socialTick8sSub: "Community impact, donations & shared group memories",
    switchToHost: "Switch to Host",
    switchToHostSub: "List your event at ₹0 setup cost & Campus Ambassador Hub",
    hostDashboard: "Host Dashboard",
    hostDashboardSub: "Live ticket sales, promoter cash ledger & gate odometer",
    accountSettings: "Accounts & Settings",
    accountSettingsSub: "Profile, saved UPI, WhatsApp alerts, devices & more",
    appLanguage: "App Language",
    appLanguageSub: "English, हिन्दी & Hinglish",
    helpSupport: "Help & Support",
    helpSupportSub: "24/7 WhatsApp concierge and grievance desk",
    aboutTick8s: "About Tick8's",
    aboutTick8sSub: "Company info, press, and careers",
  },
  hi: {
    menuButton: "मेनू",
    drawerTitle: "नेविगेशन और पास हब",
    guestGreeting: "नमस्ते!",
    guestPromoBanner: "विशेष ऑफ़र और मेंबर लाभ अनलॉक करें",
    loginRegister: "लॉगिन / रजिस्टर",
    myBookings: "मेरे ऑर्डर और पास",
    myBookingsSub: "सभी बुकिंग, 15s QR पास और GST रसीद देखें",
    offlineVault: "ऑफ़लाइन पास वॉल्ट",
    offlineVaultSub: "0 kbps IndexedDB पास और M-टिकट",
    yourWishlist: "आपकी विशलिस्ट",
    yourWishlistSub: "सेव किए गए शो, कलाकार और पसंदीदा वेन्यू",
    exploreEvents: "इवेंट्स देखें",
    exploreEventsSub: "होम फ़ीड, सर्च और कैटेगरी डिस्कवरी",
    offersCoupons: "ऑफ़र और कूपन",
    offersCouponsSub: "स्टूडेंट डिस्काउंट, कैशबैक और प्रोमो कोड",
    rewardsPerks: "रिवॉर्ड्स और मेंबर लाभ",
    rewardsPerksSub: "सुपरस्टार स्टेटस, स्टूडेंट ID और पर्सनल वाउचर",
    socialTick8s: "सोशल Tick8's",
    socialTick8sSub: "समुदाय सहायता, बच्चों व पशुओं के लिए दान और ग्रुप यादें",
    switchToHost: "होस्ट बनें",
    switchToHostSub: "₹0 सेटअप पर इवेंट लिस्ट करें और कैंपस एंबेसडर हब",
    hostDashboard: "होस्ट डैशबोर्ड",
    hostDashboardSub: "लाइव टिकट बिक्री, प्रमोटर कैश लेजर और गेट ऑडोमीटर",
    accountSettings: "अकाउंट और सेटिंग्स",
    accountSettingsSub: "प्रोफ़ाइल, सेव UPI, WhatsApp अलर्ट, डिवाइस और सेटिंग्स",
    appLanguage: "ऐप भाषा",
    appLanguageSub: "English, हिन्दी और Hinglish",
    helpSupport: "सहायता और सपोर्ट",
    helpSupportSub: "24/7 WhatsApp सहायता और शिकायत निवारण डेस्क",
    aboutTick8s: "Tick8's के बारे में",
    aboutTick8sSub: "कंपनी की जानकारी, प्रेस और करियर",
  },
  hinglish: {
    menuButton: "Menu",
    drawerTitle: "Navigation & Pass Hub",
    guestGreeting: "Hey!",
    guestPromoBanner: "Special offers aur member benefits unlock karein",
    loginRegister: "Login / Register",
    myBookings: "Aapke Orders & Passes",
    myBookingsSub: "Saari bookings, 15s QR passes aur GST receipts dekhein",
    offlineVault: "Offline Pass Vault",
    offlineVaultSub: "0 kbps IndexedDB passes aur M-tickets",
    yourWishlist: "Aapki Wishlist",
    yourWishlistSub: "Saved shows, artists aur favourite venues",
    exploreEvents: "Events Explore Karein",
    exploreEventsSub: "Home feed, instant search aur categories",
    offersCoupons: "Offers & Coupons",
    offersCouponsSub: "Student discounts, UPI cashback aur promos",
    rewardsPerks: "Rewards & Member Perks",
    rewardsPerksSub: "Superstar status, Student ID aur personal vouchers",
    socialTick8s: "Social Tick8's",
    socialTick8sSub: "Community impact, bacchon/animals donation & group memories",
    switchToHost: "Host Mode Mein Jaayein",
    switchToHostSub: "₹0 setup mein event list karein & Campus Ambassador Hub",
    hostDashboard: "Host Dashboard",
    hostDashboardSub: "Live ticket sales, promoter cash ledger aur gate odometer",
    accountSettings: "Accounts & Settings",
    accountSettingsSub: "Profile, saved UPI, WhatsApp alerts, devices & more",
    appLanguage: "App Language",
    appLanguageSub: "English, हिन्दी aur Hinglish",
    helpSupport: "Help & Support",
    helpSupportSub: "24/7 WhatsApp concierge aur grievance desk",
    aboutTick8s: "Tick8's Ke Baare Mein",
    aboutTick8sSub: "Company story, press kit aur careers",
  },
};

const LANGUAGE_STORAGE_KEY = "tick8s-language";
const UPI_STORAGE_KEY = "tick8s_saved_upi_methods";
const SOCIAL_STORAGE_KEY = "tick8s_social_impact";
const MEMORIES_STORAGE_KEY = "tick8s_shared_memories";
const PROMO_STORAGE_KEY = "tick8s_active_promo";

const DEFAULT_SOCIAL_IMPACT: SocialImpactState = {
  checkoutRoundUp: true,
  roundUpAmountInr: 5,
  preferredCause: "both",
};

const DEFAULT_MEMORIES: SharedMemory[] = [
  {
    id: "mem-genesis-sasaram",
    author: "Riya & Shershah College Crew",
    district: "Sasaram",
    eventTitle: "Genesis Fest: Rohtas After Dark",
    caption:
      "Gate scan took under 1 second offline while the stadium lights dropped for the folk-electronic set.",
    imageUrl: "/assets/events/genesis.png",
    postedAt: "Nov 2026",
  },
  {
    id: "mem-lmf-patna",
    author: "Ankit, Harsh & Hostel Wing B",
    district: "Patna",
    eventTitle: "Last Minute Folk Collective",
    caption:
      "Booked 4 squad passes with 15% off over UPI in 40 seconds and caught the acoustic encore front row.",
    imageUrl: "/assets/events/lmf.png",
    postedAt: "Nov 2026",
  },
  {
    id: "mem-unifyd-gaya",
    author: "Neha & Magadh Debate Society",
    district: "Gaya",
    eventTitle: "Unifyd Campus Mic Night",
    caption:
      "Zero network inside the auditorium basement, offline Dexie pass opened immediately at check-in.",
    imageUrl: "/assets/events/unifyd.png",
    postedAt: "Oct 2026",
  },
];

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage failures in restricted contexts
  }
}

function normalizeLanguage(value: string | null | undefined): AppLanguage {
  if (value === "hi" || value === "hinglish" || value === "en") return value;
  return "en";
}

interface PreferencesContextValue {
  language: AppLanguage;
  setLanguage: (next: AppLanguage) => void;
  copy: MenuLocaleCopy;
  savedUpis: SavedUpiMethod[];
  addSavedUpi: (upiId: string, appLabel: SavedUpiMethod["appLabel"]) => void;
  setDefaultUpi: (id: string) => void;
  removeSavedUpi: (id: string) => void;
  socialImpact: SocialImpactState;
  updateSocialImpact: (patch: Partial<SocialImpactState>) => void;
  memories: SharedMemory[];
  addMemory: (memory: Omit<SharedMemory, "id" | "postedAt">) => void;
  activePromoCode: string | null;
  setActivePromoCode: (code: string | null) => void;
  hydrated: boolean;
}

const PreferencesContext = createContext<PreferencesContextValue>({
  language: "en",
  setLanguage: () => {},
  copy: MENU_COPY.en,
  savedUpis: [],
  addSavedUpi: () => {},
  setDefaultUpi: () => {},
  removeSavedUpi: () => {},
  socialImpact: DEFAULT_SOCIAL_IMPACT,
  updateSocialImpact: () => {},
  memories: DEFAULT_MEMORIES,
  addMemory: () => {},
  activePromoCode: null,
  setActivePromoCode: () => {},
  hydrated: false,
});

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<AppLanguage>("en");
  const [savedUpis, setSavedUpis] = useState<SavedUpiMethod[]>([]);
  const [socialImpact, setSocialImpact] = useState<SocialImpactState>(
    DEFAULT_SOCIAL_IMPACT,
  );
  const [memories, setMemories] = useState<SharedMemory[]>(DEFAULT_MEMORIES);
  const [activePromoCode, setActivePromoState] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedLang = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
      const normalizedLang = normalizeLanguage(savedLang);
      setLanguageState(normalizedLang);
      document.documentElement.lang = normalizedLang === "hi" ? "hi" : "en";

      const upis = safeRead<SavedUpiMethod[]>(UPI_STORAGE_KEY, []);
      if (Array.isArray(upis)) setSavedUpis(upis);

      const impact = safeRead<Partial<SocialImpactState>>(
        SOCIAL_STORAGE_KEY,
        DEFAULT_SOCIAL_IMPACT,
      );
      setSocialImpact({ ...DEFAULT_SOCIAL_IMPACT, ...impact });

      const storedMemories = safeRead<SharedMemory[] | null>(
        MEMORIES_STORAGE_KEY,
        null,
      );
      if (Array.isArray(storedMemories) && storedMemories.length > 0) {
        setMemories(storedMemories);
      }

      const promo = window.localStorage.getItem(PROMO_STORAGE_KEY);
      if (promo) setActivePromoState(promo);
    } finally {
      setHydrated(true);
    }
  }, []);

  const setLanguage = useCallback((next: AppLanguage) => {
    setLanguageState(next);
    if (typeof document !== "undefined") {
      document.documentElement.lang = next === "hi" ? "hi" : "en";
    }
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
    } catch {
      // Ignore storage failures
    }
  }, []);

  const addSavedUpi = useCallback(
    (upiId: string, appLabel: SavedUpiMethod["appLabel"]) => {
      const clean = upiId.trim().toLowerCase();
      if (!clean) return;
      setSavedUpis((prev) => {
        const filtered = prev.filter((item) => item.upiId !== clean);
        const isFirst = filtered.length === 0;
        const next: SavedUpiMethod[] = [
          {
            id: `upi-${Date.now()}`,
            upiId: clean,
            appLabel,
            isDefault: isFirst,
          },
          ...filtered,
        ];
        safeWrite(UPI_STORAGE_KEY, next);
        return next;
      });
    },
    [],
  );

  const setDefaultUpi = useCallback((id: string) => {
    setSavedUpis((prev) => {
      const next = prev.map((item) => ({
        ...item,
        isDefault: item.id === id,
      }));
      safeWrite(UPI_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const removeSavedUpi = useCallback((id: string) => {
    setSavedUpis((prev) => {
      const remaining = prev.filter((item) => item.id !== id);
      if (remaining.length > 0 && !remaining.some((item) => item.isDefault)) {
        remaining[0] = { ...remaining[0]!, isDefault: true };
      }
      safeWrite(UPI_STORAGE_KEY, remaining);
      return remaining;
    });
  }, []);

  const updateSocialImpact = useCallback(
    (patch: Partial<SocialImpactState>) => {
      setSocialImpact((prev) => {
        const next = { ...prev, ...patch };
        safeWrite(SOCIAL_STORAGE_KEY, next);
        return next;
      });
    },
    [],
  );

  const addMemory = useCallback(
    (memory: Omit<SharedMemory, "id" | "postedAt">) => {
      setMemories((prev) => {
        const next: SharedMemory[] = [
          {
            ...memory,
            id: `mem-${Date.now()}`,
            postedAt: new Date().toLocaleDateString("en-IN", {
              month: "short",
              year: "numeric",
            }),
          },
          ...prev,
        ];
        safeWrite(MEMORIES_STORAGE_KEY, next);
        return next;
      });
    },
    [],
  );

  const setActivePromoCode = useCallback((code: string | null) => {
    setActivePromoState(code);
    try {
      if (code) {
        window.localStorage.setItem(PROMO_STORAGE_KEY, code);
      } else {
        window.localStorage.removeItem(PROMO_STORAGE_KEY);
      }
    } catch {
      // Ignore storage failures
    }
  }, []);

  const value = useMemo<PreferencesContextValue>(
    () => ({
      language,
      setLanguage,
      copy: MENU_COPY[language],
      savedUpis,
      addSavedUpi,
      setDefaultUpi,
      removeSavedUpi,
      socialImpact,
      updateSocialImpact,
      memories,
      addMemory,
      activePromoCode,
      setActivePromoCode,
      hydrated,
    }),
    [
      language,
      setLanguage,
      savedUpis,
      addSavedUpi,
      setDefaultUpi,
      removeSavedUpi,
      socialImpact,
      updateSocialImpact,
      memories,
      addMemory,
      activePromoCode,
      setActivePromoCode,
      hydrated,
    ],
  );

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  return useContext(PreferencesContext);
}
