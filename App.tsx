
import React, { useState, useEffect, useMemo } from 'react';
import Header from './components/Header';
import MedicationForm from './components/MedicationForm';
import MedicationDetail from './components/MedicationDetail';
import AlarmOverlay from './components/AlarmOverlay';
import HistoryView from './components/HistoryView';
import SettingsView from './components/SettingsView';
import { Medication, AlarmInstance, AlarmAction, MedicationLog, AppSettings } from './types';
import { Plus, Bell, Calendar, ChevronRight, CheckCircle2, Circle, Pill, History, Settings, ListChecks, Clock } from 'lucide-react';
import { DEFAULT_SETTINGS } from './constants';

const MEDS_KEY = 'silver_med_data';
const LOGS_KEY = 'silver_med_logs';
const SETTINGS_KEY = 'silver_med_settings';

const getLocalDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

type ViewType = 'today' | 'history' | 'settings';

const App: React.FC = () => {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [logs, setLogs] = useState<MedicationLog[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [activeView, setActiveView] = useState<ViewType>('today');
  const [activeAlarm, setActiveAlarm] = useState<AlarmInstance | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [viewingMedId, setViewingMedId] = useState<string | null>(null);
  const [editingMed, setEditingMed] = useState<Medication | null>(null);
  const [snoozedAlarms, setSnoozedAlarms] = useState<AlarmInstance[]>([]);

  const todayStr = getLocalDateString();

  useEffect(() => {
    const savedMeds = localStorage.getItem(MEDS_KEY);
    const savedLogs = localStorage.getItem(LOGS_KEY);
    const savedSettings = localStorage.getItem(SETTINGS_KEY);
    if (savedMeds) try { setMedications(JSON.parse(savedMeds)); } catch (e) { console.error(e); }
    if (savedLogs) try { setLogs(JSON.parse(savedLogs)); } catch (e) { console.error(e); }
    if (savedSettings) try { setSettings(JSON.parse(savedSettings)); } catch (e) { console.error(e); }
  }, []);

  useEffect(() => { localStorage.setItem(MEDS_KEY, JSON.stringify(medications)); }, [medications]);
  useEffect(() => { localStorage.setItem(LOGS_KEY, JSON.stringify(logs)); }, [logs]);
  useEffect(() => { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); }, [settings]);

  const markAsTaken = (medId: string, doseIdx: number) => {
    const today = getLocalDateString();
    const now = new Date();
    const takenAt = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    
    setLogs(prev => {
      const exists = prev.some(l => l.medicationId === medId && l.doseIndex === doseIdx && l.date === today);
      if (exists) return prev;
      return [...prev, { date: today, medicationId: medId, doseIndex: doseIdx, takenAt }];
    });
  };

  const cancelTaken = (medId: string, doseIdx: number) => {
    const today = getLocalDateString();
    setLogs(prev => prev.filter(l => !(l.medicationId === medId && l.doseIndex === doseIdx && l.date === today)));
  };

  const viewingMed = useMemo(() => medications.find(m => m.id === viewingMedId), [viewingMedId, medications]);

  return (
    <div className="min-h-screen flex flex-col max-w-3xl mx-auto bg-slate-50 relative shadow-xl overflow-x-hidden font-sans">
      <Header />
      <main className="flex-1 p-5 pb-32">
        <div className="flex gap-2 mb-8 bg-slate-200/50 p-1.5 rounded-3xl">
          <button onClick={() => setActiveView('today')} className={`flex-1 py-3 rounded-2xl font-black transition-all flex items-center justify-center gap-2 ${activeView === 'today' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}><ListChecks className="w-5 h-5" />오늘</button>
          <button onClick={() => setActiveView('history')} className={`flex-1 py-3 rounded-2xl font-black transition-all flex items-center justify-center gap-2 ${activeView === 'history' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}><History className="w-5 h-5" />기록</button>
          <button onClick={() => setActiveView('settings')} className={`flex-1 py-3 rounded-2xl font-black transition-all flex items-center justify-center gap-2 ${activeView === 'settings' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}><Settings className="w-5 h-5" />설정</button>
        </div>

        {activeView === 'today' && (
          <div className="animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-black text-slate-800 flex items-center gap-3"><Calendar className="w-7 h-7 text-blue-600" />오늘의 복용 목록</h2>
            </div>
            {medications.length === 0 ? (
              <div className="bg-white rounded-[40px] p-12 text-center border-2 border-dashed border-slate-200">
                <p className="text-slate-500 text-xl font-bold mb-8">등록된 약이 없습니다.<br/>매일 드시는 약을 추가해보세요.</p>
                <button onClick={() => setIsFormOpen(true)} className="bg-blue-600 text-white px-10 py-5 rounded-3xl font-black text-2xl">약 등록하기</button>
              </div>
            ) : (
              <div className="space-y-6">
                {medications.map((med) => {
                  const todayLogs = logs.filter(l => l.medicationId === med.id && l.date === todayStr);
                  const isAllTaken = todayLogs.length === med.frequency;

                  return (
                    <div key={med.id} onClick={() => setViewingMedId(med.id)} className="bg-white p-5 rounded-[30px] shadow-sm border border-slate-100 flex flex-col gap-3 active:scale-[0.98] transition-all cursor-pointer hover:border-blue-200">
                      <div className="flex items-center gap-4">
                        <div className={`w-14 h-14 ${med.color} rounded-2xl flex items-center justify-center text-white flex-shrink-0 shadow-inner`}><Pill className="w-8 h-8" /></div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="text-xl font-black text-slate-800 truncate">{med.name}</h3>
                            {isAllTaken && <span className="bg-green-100 text-green-600 text-[10px] px-1.5 py-0.5 rounded-md font-black whitespace-nowrap">완료</span>}
                          </div>
                          <p className="text-slate-400 font-bold text-sm flex items-center gap-1.5">
                            하루 {med.frequency}회 중 <span className="text-blue-600">{todayLogs.length}회</span> 복용
                          </p>
                        </div>
                        <ChevronRight className="w-6 h-6 text-slate-300" />
                      </div>

                      {/* 시간별 복용 상태 타임라인 - 크기 축소 버전 */}
                      <div className="flex gap-2 overflow-x-auto no-scrollbar pt-1">
                        {med.scheduledTimes.map((time, idx) => {
                          const log = todayLogs.find(l => l.doseIndex === idx);
                          const isTaken = !!log;
                          return (
                            <div 
                              key={idx} 
                              className={`flex flex-col items-center gap-1 min-w-[64px] p-2 rounded-xl border transition-all ${isTaken ? 'bg-green-50 border-green-100' : 'bg-slate-50 border-slate-100'}`}
                            >
                              <span className={`text-[10px] font-black leading-none ${isTaken ? 'text-green-600' : 'text-slate-400'}`}>
                                {med.scheduledNames[idx] || `${idx + 1}회`}
                              </span>
                              <div className={`p-0.5 rounded-full ${isTaken ? 'bg-green-500 text-white' : 'bg-slate-200 text-slate-400'}`}>
                                {isTaken ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                              </div>
                              <span className={`text-xs font-black leading-none ${isTaken ? 'text-green-700' : 'text-slate-700'}`}>
                                {time}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeView === 'history' && <HistoryView medications={medications} logs={logs} />}
        {activeView === 'settings' && <SettingsView settings={settings} onUpdate={setSettings} />}
      </main>

      {activeView === 'today' && (
        <button onClick={() => setIsFormOpen(true)} className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-blue-600 text-white w-20 h-20 rounded-full flex items-center justify-center shadow-2xl border-4 border-white active:scale-90 transition-all z-20">
          <Plus className="w-10 h-10 stroke-[3px]" />
        </button>
      )}

      {isFormOpen && <MedicationForm onSubmit={(d) => {
        const newMed = { ...d, id: Math.random().toString(36).substring(2, 9) };
        setMedications(prev => [...prev, newMed]);
        setIsFormOpen(false);
      }} onClose={() => setIsFormOpen(false)} />}

      {viewingMed && (
        <MedicationDetail
          key={`detail-${viewingMedId}`}
          medication={viewingMed}
          logs={logs}
          todayStr={todayStr}
          onClose={() => setViewingMedId(null)}
          onEdit={() => { setEditingMed(viewingMed); setViewingMedId(null); }}
          onToggleDose={(idx) => markAsTaken(viewingMed.id, idx)}
          onCancelDose={(idx) => cancelTaken(viewingMed.id, idx)}
        />
      )}

      {editingMed && <MedicationForm initialData={editingMed} onSubmit={(d) => {
        setMedications(prev => prev.map(m => m.id === editingMed.id ? { ...d, id: m.id } : m));
        setEditingMed(null);
      }} onDelete={(id) => {
        setMedications(prev => prev.filter(m => m.id !== id));
        setEditingMed(null);
      }} onClose={() => setEditingMed(null)} />}

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes slide-up { from { transform: translateY(100%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        .animate-slide-up { animation: slide-up 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default App;
