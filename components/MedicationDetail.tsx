
import React from 'react';
import { Medication, MedicationLog } from '../types';
import { X, Clock, CheckCircle2, Circle, Edit3, Pill } from 'lucide-react';

interface MedicationDetailProps {
  medication: Medication;
  logs: MedicationLog[];
  todayStr: string;
  onClose: () => void;
  onEdit: () => void;
  onToggleDose: (doseIndex: number) => void;
  onCancelDose: (doseIndex: number) => void;
}

const MedicationDetail: React.FC<MedicationDetailProps> = ({ 
  medication, 
  logs, 
  todayStr,
  onClose, 
  onEdit, 
  onToggleDose,
  onCancelDose
}) => {
  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-end sm:items-center justify-center animate-fade-in">
      <div className="bg-white w-full max-w-lg rounded-t-[40px] sm:rounded-[40px] overflow-hidden animate-slide-up flex flex-col max-h-[90vh]">
        <div className="p-6 border-b flex justify-between items-center bg-slate-50">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 ${medication.color} rounded-2xl flex items-center justify-center text-white`}>
              <Pill className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-800">{medication.name}</h2>
              <p className="text-slate-500 font-bold">오늘 복용 현황</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-2 bg-slate-200 rounded-full">
            <X className="w-6 h-6 text-slate-600" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar">
          {medication.scheduledTimes.map((time, idx) => {
            const log = logs.find(l => 
              l.medicationId === medication.id && 
              l.doseIndex === idx && 
              l.date === todayStr
            );
            const isTaken = !!log;
            
            return (
              <div key={`${idx}-${isTaken}`} className={`flex items-center justify-between p-5 rounded-3xl border-2 transition-all ${isTaken ? 'bg-green-50 border-green-200 shadow-sm' : 'bg-white border-slate-100 shadow-sm'}`}>
                <div className="flex items-center gap-4">
                  <div className={`${isTaken ? 'text-green-500' : 'text-slate-300'}`}>
                    {isTaken ? <CheckCircle2 className="w-10 h-10 fill-green-500 text-white" /> : <Circle className="w-10 h-10" />}
                  </div>
                  <div>
                    <p className="text-sm font-black text-slate-400 uppercase">{medication.scheduledNames[idx] || `${idx + 1}회차`}</p>
                    <div className="text-2xl font-black text-slate-800 flex items-center gap-2">
                      <Clock className="w-5 h-5 text-slate-400" />
                      {time}
                    </div>
                    {isTaken && <p className="text-xs font-bold text-green-600">{log.takenAt} 복용 완료</p>}
                  </div>
                </div>

                <div className="flex-shrink-0">
                  {isTaken ? (
                    <button 
                      type="button"
                      onClick={() => onCancelDose(idx)}
                      className="bg-red-50 text-red-600 px-6 py-3 rounded-2xl font-black border-2 border-red-100 active:scale-90 transition-all"
                    >
                      취소
                    </button>
                  ) : (
                    <button 
                      type="button"
                      onClick={() => onToggleDose(idx)}
                      className="bg-blue-600 text-white px-6 py-3 rounded-2xl font-black shadow-lg active:scale-90 transition-all"
                    >
                      지금 복용
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-6 bg-slate-50 border-t flex gap-4">
          <button 
            type="button"
            onClick={onEdit}
            className="flex-1 py-5 bg-white border-2 border-slate-200 text-slate-700 rounded-3xl text-xl font-black flex items-center justify-center gap-3 active:scale-95"
          >
            <Edit3 className="w-6 h-6" />
            약 수정
          </button>
        </div>
      </div>
    </div>
  );
};

export default MedicationDetail;
