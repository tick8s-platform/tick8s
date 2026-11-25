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

export const DISTRICTS = [
  {
    name: "Sasaram",
    state: "BR",
    note: "Home ground",
    icon: "/assets/cities/sasaram.png",
    lat: 24.9514,
    lng: 84.0315,
  },
  {
    name: "Patna",
    state: "BR",
    note: "Big city lineups",
    icon: "/assets/cities/patna.png",
    lat: 25.5941,
    lng: 85.1376,
  },
  {
    name: "Gaya",
    state: "BR",
    note: "Theatre & culture",
    icon: "/assets/cities/gaya.png",
    lat: 24.7914,
    lng: 85.0002,
  },
  {
    name: "Dehri-on-Sone",
    state: "BR",
    note: "Maidan fests",
    icon: "/assets/cities/dehri-on-sone.png",
    lat: 24.9061,
    lng: 84.1816,
  },
  {
    name: "Aurangabad",
    state: "BR",
    note: "Emerging scene",
    icon: "/assets/cities/aurangabad.png",
    lat: 24.7536,
    lng: 84.3742,
  },
] as const;

export type DistrictName = (typeof DISTRICTS)[number]["name"];

export const DEFAULT_DISTRICT: DistrictName = "Sasaram";
const DISTRICT_STORAGE_KEY = "tick8s-district";

function normalizeDistrict(value: string | null | undefined): DistrictName {
  if (!value) return DEFAULT_DISTRICT;
  const matched = DISTRICTS.find(
    (d) => d.name.toLowerCase() === value.trim().toLowerCase()
  );
  return matched ? matched.name : DEFAULT_DISTRICT;
}

export function findNearestDistrict(lat: number, lng: number): DistrictName {
  let best: DistrictName = DEFAULT_DISTRICT;
  let bestDistSq = Number.POSITIVE_INFINITY;
  for (const city of DISTRICTS) {
    const dLat = city.lat - lat;
    const dLng = city.lng - lng;
    const distSq = dLat * dLat + dLng * dLng;
    if (distSq < bestDistSq) {
      bestDistSq = distSq;
      best = city.name;
    }
  }
  return best;
}

interface DistrictContextValue {
  district: DistrictName;
  setDistrict: (nextDistrict: string) => void;
  hydrated: boolean;
}

const DistrictContext = createContext<DistrictContextValue>({
  district: DEFAULT_DISTRICT,
  setDistrict: () => {},
  hydrated: false,
});

export function DistrictProvider({ children }: { children: ReactNode }) {
  const [district, setDistrictState] = useState<DistrictName>(DEFAULT_DISTRICT);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(DISTRICT_STORAGE_KEY);
      if (saved) {
        setDistrictState(normalizeDistrict(saved));
      }
    } catch {
      // Ignore storage access restrictions in private browsing
    } finally {
      setHydrated(true);
    }

    const handleStorage = (event: StorageEvent) => {
      if (event.key === DISTRICT_STORAGE_KEY && event.newValue) {
        setDistrictState(normalizeDistrict(event.newValue));
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const setDistrict = useCallback((nextDistrict: string) => {
    const normalized = normalizeDistrict(nextDistrict);
    setDistrictState(normalized);
    try {
      window.localStorage.setItem(DISTRICT_STORAGE_KEY, normalized);
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const value = useMemo(
    () => ({ district, setDistrict, hydrated }),
    [district, setDistrict, hydrated]
  );

  return (
    <DistrictContext.Provider value={value}>
      {children}
    </DistrictContext.Provider>
  );
}

export function useDistrict() {
  return useContext(DistrictContext);
}
