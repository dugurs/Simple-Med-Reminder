
import React, { useMemo } from 'react';
import { Medication, MedicationLog } from '../types';
import { Calendar, CheckCircle2, ChevronRight, Pill, History } from 'lucide-react';

interface HistoryViewProps {
  medications: Medication[];
  logs: MedicationLog[];
}

const HistoryView: React.FC<HistoryViewProps> = ({ medications, logs }) => {
  const historyData = useMemo(() => {
    const dates = Array.from(new Set(logs.map(l => l.date))).sort().reverse();
    return dates.map(date => {
      const dayLogs = logs.filter(l => l.date === date);
      return {
        date,
        items: dayLogs.map(log => {
          const med = medications.find(m => m.id === log.medicationId);
          return { ...log, medName: med?.name || '삭제된 약', color: med?.color || 'bg-slate-300', roundName: med?.scheduledNames[log.doseIndex] || '알 수 없음' };
        })
      };
    });
  }, [medications, logs]);

  if (historyData.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center bg-white rounded-[40px] border-2 border-dashed border-slate-200">
        <History className="w-16 h-16 text-slate-200 mb-4" />
        <p className="text-slate-400 font-bold text-lg">아직 복용 기록이 없습니다.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      {historyData.map(group => (
        <div key={group.date} className="space-y-4">
          <div className="flex items-center gap-2 px-2">
            <Calendar className="w-5 h-5 text-blue-600" />
            <h3 className="text-xl font-black text-slate-800">
              {new Date(group.date).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' })}
            </h3>
          </div>
          <div className="space-y-3">
            {group.items.map((item, idx) => (
              <div key={idx} className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-4">
                <div className={`w-12 h-12 ${item.color} rounded-2xl flex items-center justify-center text-white flex-shrink-0`}>
                  <Pill className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="text-lg font-black text-slate-800">{item.medName}</h4>
                    <span className="text-sm font-bold text-slate-400">{item.takenAt} 복용</span>
                  </div>
                  <p className="text-blue-600 font-bold text-sm">{item.roundName}</p>
                </div>
                <CheckCircle2 className="w-6 h-6 text-green-500" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default HistoryView;
