
import React, { useState, useRef, useEffect } from 'react';
import { AppSettings } from '../types';
import { Bell, Volume2, VolumeX, Vibrate, Music, Check, Play, Square } from 'lucide-react';
import { SOUND_URLS } from '../constants';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdate: (settings: AppSettings) => void;
}

const SettingsView: React.FC<SettingsViewProps> = ({ settings, onUpdate }) => {
  const [isPreviewing, setIsPreviewing] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const toggle = (key: keyof AppSettings) => {
    onUpdate({ ...settings, [key]: !settings[key] });
  };

  const stopPreview = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setIsPreviewing(false);
  };

  const handlePreview = () => {
    if (isPreviewing) {
      stopPreview();
    } else {
      const audio = new Audio(SOUND_URLS[settings.soundType]);
      audio.volume = settings.volume / 100;
      audio.onended = () => setIsPreviewing(false);
      audioRef.current = audio;
      audio.play().catch(err => {
        console.error("Playback failed:", err);
        setIsPreviewing(false);
      });
      setIsPreviewing(true);
    }
  };

  // Stop sound if settings change (to avoid confusion with old volume/type)
  useEffect(() => {
    if (isPreviewing) {
      // Update volume in real-time if playing
      if (audioRef.current) {
        audioRef.current.volume = settings.volume / 100;
      }
    }
  }, [settings.volume]);

  // Stop preview when component unmounts
  useEffect(() => {
    return () => stopPreview();
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-[35px] shadow-sm border border-slate-100 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-2xl ${settings.soundEnabled ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-400'}`}>
              {settings.soundEnabled ? <Volume2 className="w-6 h-6" /> : <VolumeX className="w-6 h-6" />}
            </div>
            <div>
              <p className="text-lg font-black text-slate-800">알람 소리</p>
              <p className="text-sm font-bold text-slate-400">알람이 울릴 때 소리를 재생합니다</p>
            </div>
          </div>
          <button 
            onClick={() => toggle('soundEnabled')}
            className={`w-16 h-8 rounded-full transition-all relative ${settings.soundEnabled ? 'bg-blue-600' : 'bg-slate-300'}`}
          >
            <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all ${settings.soundEnabled ? 'left-9' : 'left-1'}`} />
          </button>
        </div>

        {settings.soundEnabled && (
          <div className="space-y-4 pt-4 border-t border-slate-50">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <p className="text-sm font-black text-slate-500 flex items-center gap-2">
                  <Music className="w-4 h-4" /> 소리 선택
                </p>
                <button 
                  onClick={handlePreview}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl font-bold text-sm transition-all ${isPreviewing ? 'bg-red-100 text-red-600' : 'bg-blue-600 text-white shadow-sm'}`}
                >
                  {isPreviewing ? <Square className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
                  {isPreviewing ? '정지' : '소리 미리보기'}
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['bell', 'digital', 'nature'] as const).map(type => (
                  <button
                    key={type}
                    onClick={() => {
                      stopPreview();
                      onUpdate({ ...settings, soundType: type });
                    }}
                    className={`py-3 rounded-xl font-bold text-sm border-2 transition-all ${settings.soundType === type ? 'bg-blue-50 border-blue-500 text-blue-700' : 'bg-slate-50 border-slate-100 text-slate-500'}`}
                  >
                    {type === 'bell' ? '종소리' : type === 'digital' ? '디지털' : '자연'}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <p className="text-sm font-black text-slate-500">소리 크기</p>
                <span className="text-sm font-black text-blue-600">{settings.volume}%</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="100" 
                value={settings.volume} 
                onChange={(e) => onUpdate({ ...settings, volume: parseInt(e.target.value) })}
                className="w-full h-3 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
            </div>

            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-2xl">
              <div>
                <p className="text-md font-black text-blue-900">소리 점점 크게</p>
                <p className="text-xs font-bold text-blue-700/70">알람이 울릴수록 서서히 소리가 커집니다</p>
              </div>
              <button 
                onClick={() => toggle('gradualVolume')}
                className={`w-12 h-6 rounded-full transition-all relative ${settings.gradualVolume ? 'bg-blue-600' : 'bg-blue-200'}`}
              >
                <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-all ${settings.gradualVolume ? 'left-6.5' : 'left-0.5'}`} />
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white p-6 rounded-[35px] shadow-sm border border-slate-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-2xl ${settings.vibrationEnabled ? 'bg-orange-100 text-orange-600' : 'bg-slate-100 text-slate-400'}`}>
              <Vibrate className="w-6 h-6" />
            </div>
            <div>
              <p className="text-lg font-black text-slate-800">진동 알림</p>
              <p className="text-sm font-bold text-slate-400">알람이 울릴 때 진동을 함께 울립니다</p>
            </div>
          </div>
          <button 
            onClick={() => toggle('vibrationEnabled')}
            className={`w-16 h-8 rounded-full transition-all relative ${settings.vibrationEnabled ? 'bg-orange-500' : 'bg-slate-300'}`}
          >
            <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all ${settings.vibrationEnabled ? 'left-9' : 'left-1'}`} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsView;
