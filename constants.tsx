
export const COLORS = [
  'bg-blue-500',
  'bg-green-500',
  'bg-purple-500',
  'bg-orange-500',
  'bg-pink-500',
  'bg-teal-500'
];

export const SNOOZE_OPTIONS = [
  { label: '10분 뒤', value: 10 },
  { label: '30분 뒤', value: 30 },
  { label: '1시간 뒤', value: 60 },
  { label: '2시간 뒤', value: 120 },
];

export const SOUND_URLS = {
  bell: 'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3',
  digital: 'https://assets.mixkit.co/active_storage/sfx/995/995-preview.mp3',
  nature: 'https://assets.mixkit.co/active_storage/sfx/1110/1110-preview.mp3',
};

export const DEFAULT_SETTINGS = {
  soundEnabled: true,
  soundType: 'bell' as const,
  volume: 80,
  gradualVolume: true,
  vibrationEnabled: true,
};
