export type HealthStatus = 'healthy' | 'needs_care' | 'at_risk';

export type LanguageCode = 'en' | 'hi';

export type WorkspaceMode = 'individual' | 'corporate';

export type AppRoute =
  | 'landing'
  | 'dashboard'
  | 'map'
  | 'tree-profile'
  | 'scanner'
  | 'plant'
  | 'calculator'
  | 'community'
  | 'reports'
  | 'about'
  | 'auth';

export interface PlantScanResult {
  isTreeOrPlant: boolean;
  commonName: string;
  scientificName: string;
  plantType: string;
  healthScore: number;
  healthStatus: HealthStatus;
  estimatedHeightCm: number;
  estimatedAnnualCo2Kg: number;
  observations: string[];
  careRecommendations: string[];
}

export interface NdviYearPoint {
  year: number;
  ndvi: number;
  canopyCoverPct: number;
}

export interface PlantationSite {
  id: string;
  name: string;
  region: string;
  country: string;
  climateZone: string;
  lat: number;
  lng: number;
  totalTrees: number;
  survivalRate: number;
  biodiversityIndex: number;
  speciesCount: number;
  areaHectares: number;
  imageUrl: string;
  description: string;
  ndviTimeline: NdviYearPoint[];
}

export interface TreeSpecies {
  id: string;
  commonName: string;
  scientificName: string;
  nativeRegion: string;
  annualCo2Kg: number;
  twentyYearCo2Kg: number;
  survivalRatePct: number;
  costUsd: number;
  maxHeightM: number;
  ecologicalRole: string;
}

export interface IoTSensorReading {
  soilMoisturePct: number;
  soilTempC: number;
  ambientTempC: number;
  sunlightPar: number;
  monthlyGrowthCm: number;
  batteryPct: number;
  lastSyncedAt: string;
}

export interface TreeGrowthPoint {
  month: string;
  heightCm: number;
  co2Kg: number;
}

export interface TreePhotoEntry {
  id: string;
  date: string;
  caption: string;
  heightCm: number;
  imageUrl: string;
  recordedBy: string;
}

export interface VerificationLogEntry {
  id: string;
  timestamp: string;
  eventType: 'PLANTED' | 'IOT_CHECK' | 'IRRIGATION' | 'FIELD_AUDIT' | 'ADOPTED';
  summary: string;
  actor: string;
  hash: string;
  previousHash: string;
}

export interface TreeDigitalTwin {
  id: string;
  tagCode: string;
  speciesId: string;
  speciesName: string;
  scientificName: string;
  siteId: string;
  siteName: string;
  lat: number;
  lng: number;
  plantedDate: string;
  planterName: string;
  organization?: string;
  healthScore: number;
  healthStatus: HealthStatus;
  heightCm: number;
  co2AbsorbedKg: number;
  annualCo2Kg: number;
  adoptedByUser: boolean;
  iot: IoTSensorReading;
  growthHistory: TreeGrowthPoint[];
  photoTimeline: TreePhotoEntry[];
  verificationLog: VerificationLogEntry[];
}

export interface MonthlyImpactPoint {
  month: string;
  treesPlanted: number;
  co2OffsetKg: number;
  survivalRate: number;
}

export interface LeaderboardEntry {
  id: string;
  rank: number;
  name: string;
  category: 'planter' | 'company' | 'campus';
  location: string;
  treesPlanted: number;
  co2Tons: number;
  streakDays: number;
  badge: string;
}

export interface CorporateDepartment {
  department: string;
  treesPlanted: number;
  co2OffsetTons: number;
  participants: number;
  targetTons: number;
}

export interface ChallengeItem {
  id: string;
  title: string;
  description: string;
  targetTrees: number;
  rewardBadge: string;
  endsInDays: number;
}

export interface UserProfile {
  name: string;
  email: string;
  organization: string;
  role: 'Individual Planter' | 'Corporate ESG Lead' | 'NGO Coordinator';
  streakDays: number;
  signedIn: boolean;
}
