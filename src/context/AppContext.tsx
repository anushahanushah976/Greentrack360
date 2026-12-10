import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import rawData from '../data/mockData.json';
import { translations } from '../i18n/translations';
import type {
  AppRoute,
  ChallengeItem,
  CorporateDepartment,
  LanguageCode,
  LeaderboardEntry,
  MonthlyImpactPoint,
  PlantationSite,
  PlantScanResult,
  TreeDigitalTwin,
  TreeSpecies,
  UserProfile,
  WorkspaceMode,
} from '../types/greentrack';

interface AppContextValue {
  route: AppRoute;
  setRoute: (route: AppRoute) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  language: LanguageCode;
  toggleLanguage: () => void;
  t: (key: string) => string;
  workspaceMode: WorkspaceMode;
  setWorkspaceMode: (mode: WorkspaceMode) => void;
  sites: PlantationSite[];
  speciesList: TreeSpecies[];
  trees: TreeDigitalTwin[];
  monthlyImpact: MonthlyImpactPoint[];
  leaderboard: LeaderboardEntry[];
  corporateDepartments: CorporateDepartment[];
  challenges: ChallengeItem[];
  selectedTreeId: string;
  setSelectedTreeId: (id: string) => void;
  openTreeProfile: (id: string) => void;
  prefillPlantCount: number | null;
  setPrefillPlantCount: (count: number | null) => void;
  annualFootprintTons: number;
  setAnnualFootprintTons: (tons: number) => void;
  user: UserProfile;
  signIn: (profile: Partial<UserProfile>) => void;
  signOut: () => void;
  plantTrees: (params: {
    speciesId: string;
    siteId: string;
    quantity: number;
    dedication?: string;
    photos?: string[];
  }) => TreeDigitalTwin[];
  addTreePhotos: (params: {
    treeId: string;
    photos: string[];
    caption?: string;
    heightCm?: number;
  }) => void;
  adoptTree: (treeId: string) => void;
  irrigateTree: (treeId: string) => void;
  refreshIoTReadings: () => void;
  registerScannedTree: (params: {
    scan: PlantScanResult;
    siteId: string;
    imageDataUrl: string;
  }) => TreeDigitalTwin;
  attachScanToTree: (params: {
    treeId: string;
    scan: PlantScanResult;
    imageDataUrl: string;
  }) => void;
  userPlantedCount: number;
  userOffsetTons: number;
  assistantOpen: boolean;
  setAssistantOpen: (open: boolean) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_TREES_KEY = 'greentrack360_trees_v1';
const STORAGE_USER_KEY = 'greentrack360_user_v1';
const STORAGE_FOOTPRINT_KEY = 'greentrack360_footprint_v1';
const STORAGE_THEME_KEY = 'greentrack360_theme_v1';
const STORAGE_PLANTED_BY_USER_KEY = 'greentrack360_user_planted_count_v1';

function createDeterministicHash(seed: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x12345678;
  for (let i = 0; i < seed.length; i++) {
    const c = seed.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193);
    h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b);
  }
  const partA = (h1 >>> 0).toString(16).padStart(8, '0');
  const partB = (h2 >>> 0).toString(16).padStart(8, '0');
  return `0x${partA}${partB}${(partA + partB).slice(0, 24)}`;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<AppRoute>('landing');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>('individual');
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const sites = rawData.sites as PlantationSite[];
  const speciesList = rawData.species as TreeSpecies[];
  const monthlyImpact = rawData.monthlyImpact as MonthlyImpactPoint[];
  const leaderboard = rawData.leaderboard as LeaderboardEntry[];
  const corporateDepartments = rawData.corporateDepartments as CorporateDepartment[];
  const challenges = rawData.challenges as ChallengeItem[];

  const [trees, setTrees] = useState<TreeDigitalTwin[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_TREES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as TreeDigitalTwin[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback to bundled JSON
    }
    return rawData.trees as TreeDigitalTwin[];
  });

  const [selectedTreeId, setSelectedTreeId] = useState<string>(trees[0]?.id ?? 'GT-2026-WG-0147');
  const [prefillPlantCount, setPrefillPlantCount] = useState<number | null>(null);

  const [annualFootprintTons, setAnnualFootprintTonsState] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_FOOTPRINT_KEY);
      return saved ? Number(saved) || 6.4 : 6.4;
    } catch {
      return 6.4;
    }
  });

  const [userPlantedCount, setUserPlantedCount] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PLANTED_BY_USER_KEY);
      return saved ? Number(saved) || 7 : 7;
    } catch {
      return 7;
    }
  });

  const [user, setUser] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_USER_KEY);
      if (saved) return JSON.parse(saved) as UserProfile;
    } catch {
      // Fallback
    }
    return {
      name: 'Ananya Deshmukh',
      email: 'ananya@terrapulse.org',
      organization: 'TerraPulse Labs',
      role: 'Individual Planter',
      streakDays: 14,
      signedIn: true,
    };
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TREES_KEY, JSON.stringify(trees));
    } catch {
      // Ignore
    }
  }, [trees]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(user));
    } catch {
      // Ignore
    }
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PLANTED_BY_USER_KEY, String(userPlantedCount));
    } catch {
      // Ignore
    }
  }, [userPlantedCount]);

  const setAnnualFootprintTons = (tons: number) => {
    setAnnualFootprintTonsState(tons);
    try {
      localStorage.setItem(STORAGE_FOOTPRINT_KEY, String(tons));
    } catch {
      // Ignore
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 4000);
  };

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  const toggleLanguage = () => setLanguage((prev) => (prev === 'en' ? 'hi' : 'en'));
  const t = (key: string) => translations[language][key] ?? translations.en[key] ?? key;

  const openTreeProfile = (id: string) => {
    setSelectedTreeId(id);
    setRoute('tree-profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const signIn = (profile: Partial<UserProfile>) => {
    setUser((prev) => ({
      ...prev,
      ...profile,
      signedIn: true,
    }));
    showToast(`Signed in as ${profile.name ?? user.name}`);
  };

  const signOut = () => {
    setUser((prev) => ({ ...prev, signedIn: false }));
    showToast('Signed out of GreenTrack 360 session');
  };

  const plantTrees = ({
    speciesId,
    siteId,
    quantity,
    dedication,
    photos,
  }: {
    speciesId: string;
    siteId: string;
    quantity: number;
    dedication?: string;
    photos?: string[];
  }): TreeDigitalTwin[] => {
    const species = speciesList.find((s) => s.id === speciesId) ?? speciesList[0];
    const site = sites.find((s) => s.id === siteId) ?? sites[0];
    const nowIso = new Date().toISOString();
    const dateStr = nowIso.slice(0, 10);
    const created: TreeDigitalTwin[] = [];

    // Mint up to 5 individual digital twins per batch into the active registry so map & list stay responsive
    const twinsToCreate = Math.min(quantity, 5);
    for (let i = 0; i < twinsToCreate; i++) {
      const suffix = Math.floor(1000 + Math.random() * 8999);
      const id = `GT-2026-NW-${suffix}`;
      const jitterLat = site.lat + (Math.random() - 0.5) * 0.016;
      const jitterLng = site.lng + (Math.random() - 0.5) * 0.016;
      const plantHash = createDeterministicHash(`${id}-${nowIso}-${user.name}`);

      created.push({
        id,
        tagCode: `NW-${suffix}`,
        speciesId: species.id,
        speciesName: species.commonName,
        scientificName: species.scientificName,
        siteId: site.id,
        siteName: site.name,
        lat: Number(jitterLat.toFixed(4)),
        lng: Number(jitterLng.toFixed(4)),
        plantedDate: dateStr,
        planterName: user.name,
        organization: dedication?.trim() || user.organization,
        healthScore: 95,
        healthStatus: 'healthy',
        heightCm: 44,
        co2AbsorbedKg: Number((species.annualCo2Kg * 0.1).toFixed(1)),
        annualCo2Kg: species.annualCo2Kg,
        adoptedByUser: true,
        iot: {
          soilMoisturePct: 61,
          soilTempC: 21.8,
          ambientTempC: 24.5,
          sunlightPar: 825,
          monthlyGrowthCm: 6.5,
          batteryPct: 99,
          lastSyncedAt: 'Just now',
        },
        growthHistory: [
          { month: 'Month 0', heightCm: 44, co2Kg: 1.8 },
          { month: 'Month 1 (Est)', heightCm: 51, co2Kg: 3.9 },
        ],
        photoTimeline:
          photos && photos.length > 0
            ? photos.map((imgUrl, idx) => ({
                id: `ph-${suffix}-${idx}`,
                date: dateStr,
                caption: dedication
                  ? `Planting day photo #${idx + 1} in ${site.name} (${dedication}).`
                  : `Planting day photo #${idx + 1} verified at ${site.name}.`,
                heightCm: 44,
                imageUrl: imgUrl,
                recordedBy: `${user.name} · Field Upload`,
              }))
            : [
                {
                  id: `ph-${suffix}`,
                  date: dateStr,
                  caption: dedication
                    ? `Planted in ${site.name} (${dedication}).`
                    : `Sapling planted and GPS-verified at ${site.name}.`,
                  heightCm: 44,
                  imageUrl: '/src/assets/images/tree_sapling_timeline_1796910430231.jpg',
                  recordedBy: `${user.name} · Field Crew`,
                },
              ],
        verificationLog: [
          {
            id: `log-${suffix}`,
            timestamp: nowIso.replace('T', ' ').slice(0, 19) + ' UTC',
            eventType: 'PLANTED',
            summary: `Minted Digital Twin (${quantity > 1 && i === 0 ? `Batch of ${quantity} trees` : 'Single Sapling'}) at ${site.name}`,
            actor: user.name,
            hash: plantHash,
            previousHash: '0x0000000000000000000000000000000000000000',
          },
        ],
      });
    }

    setTrees((prev) => [...created, ...prev]);
    setUserPlantedCount((prev) => prev + quantity);
    setUser((prev) => ({ ...prev, streakDays: prev.streakDays + 1 }));
    if (created[0]) {
      setSelectedTreeId(created[0].id);
    }
    showToast(`Planted ${quantity} ${species.commonName} ${quantity === 1 ? 'tree' : 'trees'} in ${site.name}`);
    return created;
  };

  const addTreePhotos = ({
    treeId,
    photos,
    caption,
    heightCm,
  }: {
    treeId: string;
    photos: string[];
    caption?: string;
    heightCm?: number;
  }) => {
    if (!photos.length) return;
    const nowIso = new Date().toISOString();
    const nowStr = nowIso.replace('T', ' ').slice(0, 19) + ' UTC';
    const dateStr = nowIso.slice(0, 10);

    setTrees((prev) =>
      prev.map((tree) => {
        if (tree.id !== treeId) return tree;
        const lastHash = tree.verificationLog[tree.verificationLog.length - 1]?.hash ?? '0x0';
        const nextHeight = heightCm && heightCm > 0 ? Math.max(tree.heightCm, heightCm) : tree.heightCm;
        const newEntries = photos.map((imgUrl, idx) => ({
          id: `ph-up-${Date.now()}-${idx}`,
          date: dateStr,
          caption: caption?.trim() || `Field progress photo #${idx + 1} uploaded by ${user.name}`,
          heightCm: nextHeight,
          imageUrl: imgUrl,
          recordedBy: `${user.name} · Photo Upload`,
        }));
        return {
          ...tree,
          heightCm: nextHeight,
          photoTimeline: [...newEntries, ...tree.photoTimeline],
          verificationLog: [
            ...tree.verificationLog,
            {
              id: `photo-log-${Date.now()}`,
              timestamp: nowStr,
              eventType: 'FIELD_AUDIT',
              summary: `Uploaded ${photos.length} field verification ${photos.length === 1 ? 'photo' : 'photos'} (${nextHeight} cm)`,
              actor: user.name,
              hash: createDeterministicHash(`${tree.id}-${nowStr}-photos-${photos.length}`),
              previousHash: lastHash,
            },
          ],
        };
      })
    );
    showToast(`Uploaded ${photos.length} ${photos.length === 1 ? 'photo' : 'photos'} to ${treeId}`);
  };

  const adoptTree = (treeId: string) => {
    const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
    setTrees((prev) =>
      prev.map((tree) => {
        if (tree.id !== treeId) return tree;
        const nextAdopted = !tree.adoptedByUser;
        const lastHash = tree.verificationLog[tree.verificationLog.length - 1]?.hash ?? '0x0';
        const nextLog = nextAdopted
          ? [
              ...tree.verificationLog,
              {
                id: `adopt-${Date.now()}`,
                timestamp: nowStr,
                eventType: 'ADOPTED' as const,
                summary: `Tree adopted by ${user.name} for monthly photo & IoT alerts`,
                actor: user.name,
                hash: createDeterministicHash(`${tree.id}-${nowStr}-adopt`),
                previousHash: lastHash,
              },
            ]
          : tree.verificationLog;
        return { ...tree, adoptedByUser: nextAdopted, verificationLog: nextLog };
      })
    );
    showToast('Adoption status updated — monthly growth & moisture alerts active');
  };

  const irrigateTree = (treeId: string) => {
    const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
    setTrees((prev) =>
      prev.map((tree) => {
        if (tree.id !== treeId) return tree;
        const lastHash = tree.verificationLog[tree.verificationLog.length - 1]?.hash ?? '0x0';
        return {
          ...tree,
          healthScore: Math.min(96, tree.healthScore + 24),
          healthStatus: 'healthy',
          iot: {
            ...tree.iot,
            soilMoisturePct: 56,
            lastSyncedAt: 'Just now',
          },
          verificationLog: [
            ...tree.verificationLog,
            {
              id: `irr-${Date.now()}`,
              timestamp: nowStr,
              eventType: 'IRRIGATION',
              summary: 'Drip irrigation dispatched; soil moisture restored to 56%',
              actor: 'Field Irrigation Unit',
              hash: createDeterministicHash(`${tree.id}-${nowStr}-irrigate`),
              previousHash: lastHash,
            },
          ],
        };
      })
    );
    showToast('Irrigation crew dispatched — sensor moisture restored to 56%');
  };

  const refreshIoTReadings = () => {
    setTrees((prev) =>
      prev.map((tree) => {
        const delta = Math.round((Math.random() - 0.5) * 4);
        const moisture = Math.max(15, Math.min(88, tree.iot.soilMoisturePct + delta));
        const tempDelta = Number(((Math.random() - 0.5) * 0.8).toFixed(1));
        return {
          ...tree,
          iot: {
            ...tree.iot,
            soilMoisturePct: moisture,
            soilTempC: Number((tree.iot.soilTempC + tempDelta).toFixed(1)),
            lastSyncedAt: 'Just now',
          },
        };
      })
    );
    showToast('LoRaWAN IoT sensor packets synced across all sites');
  };

  const registerScannedTree = ({
    scan,
    siteId,
    imageDataUrl,
  }: {
    scan: PlantScanResult;
    siteId: string;
    imageDataUrl: string;
  }): TreeDigitalTwin => {
    const site = sites.find((s) => s.id === siteId) ?? sites[0];
    const nowIso = new Date().toISOString();
    const dateStr = nowIso.slice(0, 10);
    const suffix = Math.floor(1000 + Math.random() * 8999);
    const id = `GT-2026-SC-${suffix}`;
    const plantHash = createDeterministicHash(`${id}-${nowIso}-${scan.commonName}`);
    const jitterLat = site.lat + (Math.random() - 0.5) * 0.014;
    const jitterLng = site.lng + (Math.random() - 0.5) * 0.014;

    const newTwin: TreeDigitalTwin = {
      id,
      tagCode: `SC-${suffix}`,
      speciesId: 'scanned-species',
      speciesName: scan.commonName,
      scientificName: scan.scientificName,
      siteId: site.id,
      siteName: site.name,
      lat: Number(jitterLat.toFixed(4)),
      lng: Number(jitterLng.toFixed(4)),
      plantedDate: dateStr,
      planterName: user.name,
      organization: user.organization,
      healthScore: scan.healthScore,
      healthStatus: scan.healthStatus,
      heightCm: Math.max(15, scan.estimatedHeightCm),
      co2AbsorbedKg: Number((scan.estimatedAnnualCo2Kg * 0.2).toFixed(1)),
      annualCo2Kg: Math.max(2, scan.estimatedAnnualCo2Kg),
      adoptedByUser: true,
      iot: {
        soilMoisturePct: scan.healthStatus === 'at_risk' ? 21 : scan.healthStatus === 'needs_care' ? 30 : 57,
        soilTempC: 22.4,
        ambientTempC: 25.6,
        sunlightPar: 830,
        monthlyGrowthCm: scan.healthStatus === 'healthy' ? 6.2 : 2.8,
        batteryPct: 98,
        lastSyncedAt: 'Just now',
      },
      growthHistory: [
        { month: 'Initial Scan', heightCm: Math.max(15, scan.estimatedHeightCm), co2Kg: 2.1 },
      ],
      photoTimeline: [
        {
          id: `ph-scan-${suffix}`,
          date: dateStr,
          caption: `${scan.plantType} scanned: ${scan.observations[0] ?? 'Field scan verified.'}`,
          heightCm: Math.max(15, scan.estimatedHeightCm),
          imageUrl: imageDataUrl,
          recordedBy: `${user.name} · Optical AI Scan`,
        },
      ],
      verificationLog: [
        {
          id: `log-scan-${suffix}`,
          timestamp: nowIso.replace('T', ' ').slice(0, 19) + ' UTC',
          eventType: 'PLANTED',
          summary: `Individual ${scan.commonName} scanned & minted (Health Score: ${scan.healthScore}/100)`,
          actor: user.name,
          hash: plantHash,
          previousHash: '0x0000000000000000000000000000000000000000',
        },
      ],
    };

    setTrees((prev) => [newTwin, ...prev]);
    setUserPlantedCount((prev) => prev + 1);
    setSelectedTreeId(newTwin.id);
    showToast(`Registered ${scan.commonName} as Digital Twin ${newTwin.id}`);
    return newTwin;
  };

  const attachScanToTree = ({
    treeId,
    scan,
    imageDataUrl,
  }: {
    treeId: string;
    scan: PlantScanResult;
    imageDataUrl: string;
  }) => {
    const nowIso = new Date().toISOString();
    const nowStr = nowIso.replace('T', ' ').slice(0, 19) + ' UTC';
    const dateStr = nowIso.slice(0, 10);

    setTrees((prev) =>
      prev.map((tree) => {
        if (tree.id !== treeId) return tree;
        const lastHash = tree.verificationLog[tree.verificationLog.length - 1]?.hash ?? '0x0';
        const updatedHeight = Math.max(tree.heightCm, scan.estimatedHeightCm);
        return {
          ...tree,
          healthScore: scan.healthScore,
          healthStatus: scan.healthStatus,
          heightCm: updatedHeight,
          photoTimeline: [
            {
              id: `ph-audit-${Date.now()}`,
              date: dateStr,
              caption: `Scanner check-up (${scan.healthScore}/100): ${scan.observations[0] ?? 'Optical vigor check'}`,
              heightCm: updatedHeight,
              imageUrl: imageDataUrl,
              recordedBy: `${user.name} · Optical Scan`,
            },
            ...tree.photoTimeline,
          ],
          verificationLog: [
            ...tree.verificationLog,
            {
              id: `audit-${Date.now()}`,
              timestamp: nowStr,
              eventType: 'FIELD_AUDIT',
              summary: `Optical scan audit recorded: ${scan.commonName} vigor ${scan.healthScore}/100`,
              actor: user.name,
              hash: createDeterministicHash(`${tree.id}-${nowStr}-${scan.healthScore}`),
              previousHash: lastHash,
            },
          ],
        };
      })
    );
    setSelectedTreeId(treeId);
    showToast(`Updated ${treeId} with new optical scan & verification hash`);
  };

  // User's personal offset in metric tons (combining planted batch + adopted trees' cumulative CO2 + simulated baseline portfolio)
  const userOffsetTons = useMemo(() => {
    const trackedKg = trees
      .filter((tr) => tr.adoptedByUser || tr.planterName === user.name)
      .reduce((sum, tr) => sum + tr.co2AbsorbedKg + tr.annualCo2Kg, 0);
    const batchKg = userPlantedCount * 24.5 * 4; // 4-year verified commitment factor for planted batch
    return Number(((trackedKg + batchKg) / 1000).toFixed(2));
  }, [trees, user.name, userPlantedCount]);

  return (
    <AppContext.Provider
      value={{
        route,
        setRoute,
        theme,
        toggleTheme,
        language,
        toggleLanguage,
        t,
        workspaceMode,
        setWorkspaceMode,
        sites,
        speciesList,
        trees,
        monthlyImpact,
        leaderboard,
        corporateDepartments,
        challenges,
        selectedTreeId,
        setSelectedTreeId,
        openTreeProfile,
        prefillPlantCount,
        setPrefillPlantCount,
        annualFootprintTons,
        setAnnualFootprintTons,
        user,
        signIn,
        signOut,
        plantTrees,
        addTreePhotos,
        adoptTree,
        irrigateTree,
        refreshIoTReadings,
        registerScannedTree,
        attachScanToTree,
        userPlantedCount,
        userOffsetTons,
        assistantOpen,
        setAssistantOpen,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
