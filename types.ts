
export interface Medication {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  frequency: number; // times per day
  scheduledTimes: string[]; // HH:mm format
  scheduledNames: string[]; // Name for each round (e.g., "아침", "공복")
  isActive: boolean;
  color: string;
}

export interface MedicationLog {
  date: string; // YYYY-MM-DD
  medicationId: string;
  doseIndex: number;
  takenAt: string; // HH:mm
}

export interface AlarmInstance {
  id: string;
  medicationId: string;
  medicationName: string;
  scheduledTime: string;
  scheduledName?: string;
  originalTime: string;
  snoozeUntil?: number; // timestamp
}

export enum AlarmAction {
  TAKEN = 'TAKEN',
  SKIP = 'SKIP',
  SNOOZE = 'SNOOZE'
}

export interface AppSettings {
  soundEnabled: boolean;
  soundType: 'bell' | 'digital' | 'nature';
  volume: number;
  gradualVolume: boolean;
  vibrationEnabled: boolean;
}
