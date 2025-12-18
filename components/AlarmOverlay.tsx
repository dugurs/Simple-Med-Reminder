
import React, { useState, useEffect, useRef } from 'react';
import { AlarmInstance, AlarmAction, AppSettings } from '../types';
import { Pill, Check, X, BellRing, Clock } from 'lucide-react';
import { SNOOZE_OPTIONS, SOUND_URLS } from '../constants';

interface AlarmOverlayProps {
  alarm: AlarmInstance;
  settings: AppSettings;
  onAction: (action: AlarmAction, snoozeMinutes?: number) => void;
}

const AlarmOverlay: React.FC<AlarmOverlayProps> = ({ alarm, settings, onAction }) => {
  const [showSnoozeOptions, setShowSnoozeOptions] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentVolume, setCurrentVolume] = useState(settings.gradualVolume ? 10 : settings.volume);

  useEffect(() => {
    // Sound logic
    if (settings.soundEnabled) {
      audioRef.current = new Audio(SOUND_URLS[settings.soundType]);
      audioRef.current.loop = true;
      audioRef.current.volume = currentVolume / 100;
      audioRef.current.play().catch(e => console.log("Auto-play blocked:", e));

      if (settings.gradualVolume) {
        const interval = setInterval(() => {
          setCurrentVolume(v => {
            const next = Math.min(v + 5, settings.volume);
            if (audioRef.current) audioRef.current.volume = next / 100;
            return next;
          });
        }, 2000);
        return () => clearInterval(interval);
      }
    }

    // Vibration logic
    if (settings.vibrationEnabled && 'vibrate' in navigator) {
      navigator.vibrate([500, 500, 500, 500, 500]);
      const vibInterval = setInterval(() => {
        navigator.vibrate([500, 500, 500, 500, 500]);
      }, 3000);
      return () => clearInterval(vibInterval);
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if ('vibrate' in navigator) {
        navigator.vibrate(0);
      }
    };
  }, []);

  // Update volume if gradual volume is active
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = currentVolume / 100;
    }
  }, [currentVolume]);

  const handleAction = (action: AlarmAction, snooze?: number) => {
    if (audioRef.current) audioRef.current.pause();
    if ('vibrate' in navigator) navigator.vibrate(0);
    onAction(action, snooze);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-blue-600 flex flex-col items-center justify-center p-6 text-white text-center">
      <div className="mb-6 relative">
        <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center animate-ping absolute inset-0"></div>
        <div className="w-24 h-24 bg-white/40 rounded-full flex items-center justify-center animate-pulse relative z-10">
          <Pill className="w-12 h-12 text-white" />
        </div>
      </div>

      <div className="space-y-2 mb-10">
        <h2 className="text-2xl font-bold opacity-90">{alarm.scheduledName || '약 드실'} 시간이에요!</h2>
        <p className="text-5xl font-black tracking-tight mb-2">{alarm.medicationName}</p>
        <div className="flex items-center justify-center gap-2 text-xl bg-white/10 px-6 py-2 rounded-full inline-flex mx-auto border border-white/20">
          <BellRing className="w-5 h-5" />
          <span>{alarm.scheduledTime} 예약됨</span>
        </div>
      </div>

      {!showSnoozeOptions ? (
        <div className="w-full max-w-sm space-y-4">
          <button
            onClick={() => handleAction(AlarmAction.TAKEN)}
            className="w-full py-6 bg-white text-blue-600 rounded-3xl text-3xl font-black shadow-2xl flex flex-col items-center justify-center gap-1 active:scale-95 transition-transform"
          >
            <div className="flex items-center gap-3">
              <Check className="w-8 h-8 stroke-[4px]" />
              <span>네, 먹었어요</span>
            </div>
          </button>
          <button
            onClick={() => setShowSnoozeOptions(true)}
            className="w-full py-5 bg-blue-500 text-white border-2 border-white/40 rounded-3xl text-2xl font-bold flex items-center justify-center gap-4 active:scale-95 transition-transform"
          >
            <X className="w-7 h-7 stroke-[3px]" />
            아니요 (미루기)
          </button>
        </div>
      ) : (
        <div className="w-full max-w-sm space-y-3 animate-slide-up">
          <h3 className="text-2xl font-bold mb-4">언제 드실 예정인가요?</h3>
          {SNOOZE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => handleAction(AlarmAction.SNOOZE, opt.value)}
              className="w-full py-5 bg-white/20 hover:bg-white/30 text-white border-2 border-white/40 rounded-3xl text-xl font-bold flex items-center justify-center gap-3 active:scale-95 transition-all"
            >
              <Clock className="w-6 h-6" />
              {opt.label} 미루기
            </button>
          ))}
          <button
            onClick={() => handleAction(AlarmAction.SKIP)}
            className="w-full py-5 bg-red-500 text-white rounded-3xl text-xl font-bold shadow-lg mt-4"
          >
            오늘은 안 먹을래요
          </button>
          <button
            onClick={() => setShowSnoozeOptions(false)}
            className="w-full py-4 text-white/70 text-lg font-medium"
          >
            뒤로가기
          </button>
        </div>
      )}
    </div>
  );
};

export default AlarmOverlay;
