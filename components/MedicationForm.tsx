
import React, { useState, useMemo } from 'react';
import { Medication } from '../types';
import { X, Clock, Sun, Sunrise, Sunset, Moon, Edit2, SunMedium, MoonStar, ChevronDown, Check, Calendar, ChevronRight } from 'lucide-react';
import { COLORS } from '../constants';

interface MedicationFormProps {
  initialData?: Medication;
  onSubmit: (data: Omit<Medication, 'id'>) => void;
  onDelete?: (id: string) => void;
  onClose: () => void;
}

const PRESET_TIMES = [
  { label: '아침', time: '08:00', icon: <Sunrise className="w-5 h-5" /> },
  { label: '점심', time: '13:00', icon: <Sun className="w-5 h-5" /> },
  { label: '저녁', time: '19:00', icon: <Sunset className="w-5 h-5" /> },
  { label: '취침전', time: '22:00', icon: <Moon className="w-5 h-5" /> },
];

const getDefaultNames = (freq: number): string[] => {
  if (freq === 1) return ['아침'];
  if (freq === 2) return ['아침', '저녁'];
  if (freq === 3) return ['아침', '점심', '저녁'];
  return Array.from({ length: freq }, (_, i) => `${i + 1}회차`);
};

const getDefaultTimes = (freq: number): string[] => {
  switch (freq) {
    case 1: return ['08:00'];
    case 2: return ['08:00', '20:00'];
    case 3: return ['07:00', '13:00', '21:00'];
    case 4: return ['06:00', '12:00', '18:00', '00:00'];
    case 5: return ['08:00', '13:00', '18:00', '23:00', '03:00'];
    default: return ['08:00'];
  }
};

const MedicationForm: React.FC<MedicationFormProps> = ({ initialData, onSubmit, onDelete, onClose }) => {
  const [name, setName] = useState(initialData?.name || '');
  const [startDate, setStartDate] = useState(initialData?.startDate || new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(initialData?.endDate || '');
  const [frequency, setFrequency] = useState(initialData?.frequency || 3);
  const [scheduledTimes, setScheduledTimes] = useState<string[]>(initialData?.scheduledTimes || getDefaultTimes(initialData?.frequency || 3));
  const [scheduledNames, setScheduledNames] = useState<string[]>(initialData?.scheduledNames || getDefaultNames(initialData?.frequency || 3));
  const [color, setColor] = useState(initialData?.color || COLORS[0]);
  
  const [activeTimeIndex, setActiveTimeIndex] = useState<number | null>(null);
  const [activeTimePart, setActiveTimePart] = useState<'period' | 'hour' | 'minute' | null>(null);
  
  const [activeDateType, setActiveDateType] = useState<'start' | 'end' | null>(null);
  const [activeDatePart, setActiveDatePart] = useState<'year' | 'month' | 'day' | null>(null);

  const handleFrequencyChange = (newFreq: number) => {
    setFrequency(newFreq);
    setScheduledTimes(getDefaultTimes(newFreq));
    setScheduledNames(getDefaultNames(newFreq));
  };

  const handleTimeChange = (index: number, val: string) => {
    const newTimes = [...scheduledTimes];
    newTimes[index] = val;
    setScheduledTimes(newTimes);
  };

  const handleNameChange = (index: number, val: string) => {
    const newNames = [...scheduledNames];
    newNames[index] = val;
    setScheduledNames(newNames);
  };

  const updateHour = (index: number, isPm: boolean, hour12: number) => {
    let h24 = hour12;
    if (isPm) {
      if (hour12 !== 12) h24 = hour12 + 12;
      else h24 = 12;
    } else {
      if (hour12 === 12) h24 = 0;
      else h24 = hour12;
    }
    const currentMin = scheduledTimes[index].split(':')[1];
    handleTimeChange(index, `${String(h24).padStart(2, '0')}:${currentMin}`);
  };

  const updateDate = (type: 'start' | 'end', year: number, month: number, day: number) => {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    if (type === 'start') setStartDate(dateStr);
    else setEndDate(dateStr);
  };

  const setRelativeEndDate = (days: number) => {
    const date = new Date(startDate);
    date.setDate(date.getDate() + days);
    setEndDate(date.toISOString().split('T')[0]);
    setActiveDateType(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return alert('약 이름을 입력해주세요.');
    onSubmit({
      name,
      startDate,
      endDate,
      frequency,
      scheduledTimes,
      scheduledNames,
      isActive: true,
      color
    });
  };

  // Date Logic Helpers
  const years = useMemo(() => {
    const currentYear = new Date().getFullYear();
    return Array.from({ length: 5 }, (_, i) => currentYear + i);
  }, []);
  
  const months = Array.from({ length: 12 }, (_, i) => i + 1);
  
  const getDaysInMonth = (year: number, month: number) => new Date(year, month, 0).getDate();

  const renderDateSelector = (type: 'start' | 'end') => {
    const dateVal = type === 'start' ? startDate : endDate;
    const isEndDateEmpty = type === 'end' && !dateVal;
    
    // If end date is empty, use current date as reference for picker
    const referenceDate = isEndDateEmpty ? new Date() : new Date(dateVal);
    const y = referenceDate.getFullYear();
    const m = referenceDate.getMonth() + 1;
    const d = referenceDate.getDate();
    
    const isOpen = activeDateType === type;

    return (
      <div className={`rounded-3xl border-2 transition-all ${isOpen ? 'border-blue-500 bg-blue-50/50 p-4' : 'border-slate-100 bg-white p-4'}`}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-lg font-bold text-slate-700">{type === 'start' ? '시작하는 날' : '끝나는 날'}</span>
          <button
            type="button"
            onClick={() => {
              setActiveDateType(isOpen ? null : type);
              setActiveDatePart(null);
              setActiveTimeIndex(null);
              if (type === 'end' && isEndDateEmpty) {
                setEndDate(new Date().toISOString().split('T')[0]);
              }
            }}
            className={`px-4 py-2 rounded-xl font-bold text-lg flex items-center gap-2 ${isOpen ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}`}
          >
            {isOpen ? '닫기' : '변경'}
            <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {!isOpen && (
          <div className={`text-2xl font-black ${isEndDateEmpty ? 'text-slate-300' : 'text-blue-600'}`}>
            {isEndDateEmpty ? '계속 복용 (종료일 없음)' : `${y}년 ${m}월 ${d}일`}
          </div>
        )}

        {isOpen && (
          <div className="mt-4 space-y-4 animate-fade-in">
            {type === 'end' && (
              <div className="flex gap-2 mb-2">
                <button type="button" onClick={() => { setEndDate(''); setActiveDateType(null); }} className="flex-1 py-3 bg-white border border-slate-200 text-slate-600 font-bold rounded-xl text-sm">계속 복용</button>
                <button type="button" onClick={() => setRelativeEndDate(7)} className="flex-1 py-3 bg-white border border-slate-200 text-slate-600 font-bold rounded-xl text-sm">일주일만</button>
                <button type="button" onClick={() => setRelativeEndDate(30)} className="flex-1 py-3 bg-white border border-slate-200 text-slate-600 font-bold rounded-xl text-sm">한달만</button>
              </div>
            )}
            {type === 'start' && (
              <div className="flex gap-2 mb-2">
                <button type="button" onClick={() => { setStartDate(new Date().toISOString().split('T')[0]); setActiveDatePart(null); }} className="flex-1 py-3 bg-white border border-slate-200 text-slate-600 font-bold rounded-xl text-sm">오늘부터</button>
                <button type="button" onClick={() => { 
                  const t = new Date(); t.setDate(t.getDate() + 1); 
                  setStartDate(t.toISOString().split('T')[0]); 
                  setActiveDatePart(null);
                }} className="flex-1 py-3 bg-white border border-slate-200 text-slate-600 font-bold rounded-xl text-sm">내일부터</button>
              </div>
            )}

            <div className="bg-white rounded-2xl border border-blue-200 overflow-hidden">
              <div className="flex text-center border-b border-blue-100">
                <button
                  type="button"
                  onClick={() => setActiveDatePart(activeDatePart === 'year' ? null : 'year')}
                  className={`flex-1 py-4 text-xl font-bold transition-colors ${activeDatePart === 'year' ? 'bg-blue-600 text-white' : 'text-slate-800'}`}
                >
                  {y}년
                </button>
                <button
                  type="button"
                  onClick={() => setActiveDatePart(activeDatePart === 'month' ? null : 'month')}
                  className={`flex-1 py-4 text-xl font-bold transition-colors border-x border-blue-100 ${activeDatePart === 'month' ? 'bg-blue-600 text-white' : 'text-slate-800'}`}
                >
                  {m}월
                </button>
                <button
                  type="button"
                  onClick={() => setActiveDatePart(activeDatePart === 'day' ? null : 'day')}
                  className={`flex-1 py-4 text-xl font-bold transition-colors ${activeDatePart === 'day' ? 'bg-blue-600 text-white' : 'text-slate-800'}`}
                >
                  {d}일
                </button>
              </div>

              <div className="bg-slate-50 min-h-[120px]">
                {activeDatePart === 'year' && (
                  <div className="p-4 grid grid-cols-2 gap-2 animate-slide-up">
                    {years.map(year => (
                      <button
                        key={year}
                        type="button"
                        onClick={() => { updateDate(type, year, m, d); setActiveDatePart('month'); }}
                        className={`py-4 rounded-xl font-black text-xl border-2 ${y === year ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-100'}`}
                      >
                        {year}년
                      </button>
                    ))}
                  </div>
                )}
                {activeDatePart === 'month' && (
                  <div className="p-4 grid grid-cols-4 gap-2 animate-slide-up">
                    {months.map(month => (
                      <button
                        key={month}
                        type="button"
                        onClick={() => { updateDate(type, y, month, Math.min(d, getDaysInMonth(y, month))); setActiveDatePart('day'); }}
                        className={`py-3 rounded-xl font-black text-xl border-2 ${m === month ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-100'}`}
                      >
                        {month}월
                      </button>
                    ))}
                  </div>
                )}
                {activeDatePart === 'day' && (
                  <div className="p-4 grid grid-cols-5 gap-2 animate-slide-up max-h-60 overflow-y-auto no-scrollbar">
                    {Array.from({ length: getDaysInMonth(y, m) }, (_, i) => i + 1).map(day => (
                      <button
                        key={day}
                        type="button"
                        onClick={() => { updateDate(type, y, m, day); setActiveDatePart(null); }}
                        className={`py-3 rounded-xl font-black text-lg border-2 ${d === day ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-100'}`}
                      >
                        {day}
                      </button>
                    ))}
                  </div>
                )}
                {!activeDatePart && (
                  <div className="p-8 text-center text-slate-400 font-medium">
                    년, 월, 일을 눌러서 날짜를 선택하세요
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveDateType(null)}
              className="w-full py-4 bg-slate-800 text-white rounded-2xl font-black text-xl shadow-lg"
            >
              날짜 설정 완료
            </button>
          </div>
        )}
      </div>
    );
  };

  const minutes = ['00', '10', '20', '30', '40', '50'];
  const hours12 = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-hidden">
      <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl overflow-hidden animate-slide-up sm:animate-fade-in max-h-[95vh] flex flex-col shadow-2xl">
        <div className="px-6 py-4 border-b flex justify-between items-center bg-slate-50 flex-shrink-0">
          <h2 className="text-xl font-bold text-slate-800">
            {initialData ? '약 정보 수정' : '새로운 약 등록'}
          </h2>
          <button onClick={onClose} type="button" className="p-2 hover:bg-slate-200 rounded-full transition-colors">
            <X className="w-6 h-6 text-slate-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto flex-1 pb-24 sm:pb-6 no-scrollbar">
          <div className="space-y-2">
            <label className="text-lg font-semibold text-slate-700 block text-blue-600">어떤 약인가요?</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="예: 혈압약, 당뇨약"
              className="w-full text-2xl px-4 py-4 bg-slate-100 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl outline-none transition-all font-bold text-slate-900"
              required
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2 text-blue-600 font-semibold text-lg">
              <Calendar className="w-5 h-5" />
              복용 기간 설정
            </div>
            {renderDateSelector('start')}
            {renderDateSelector('end')}
          </div>

          <div className="space-y-2">
            <label className="text-lg font-semibold text-slate-700 block text-blue-600">하루에 몇 번 드시나요?</label>
            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map(n => (
                <button
                  key={n}
                  type="button"
                  onClick={() => handleFrequencyChange(n)}
                  className={`py-5 rounded-2xl text-xl font-bold transition-all ${frequency === n ? 'bg-blue-600 text-white shadow-lg scale-105' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  {n}회
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-lg font-semibold text-slate-700 block text-blue-600">언제 드시나요?</label>
            <div className="space-y-4">
              {scheduledTimes.map((time, idx) => {
                const h24 = parseInt(time.split(':')[0]);
                const isPm = h24 >= 12;
                const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
                const min = time.split(':')[1];
                const isOpen = activeTimeIndex === idx;

                return (
                  <div key={idx} className={`rounded-3xl border-2 transition-all ${isOpen ? 'border-blue-500 bg-blue-50/50 shadow-md p-4' : 'border-slate-100 bg-white shadow-sm p-4'}`}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3 flex-1">
                        <div className={`p-2 rounded-xl flex-shrink-0 ${isOpen ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                          <Clock className="w-5 h-5" />
                        </div>
                        <input
                          type="text"
                          value={scheduledNames[idx] || ''}
                          onChange={(e) => handleNameChange(idx, e.target.value)}
                          className="w-full bg-transparent outline-none text-xl font-black text-slate-800 border-b-2 border-transparent focus:border-blue-400"
                          placeholder={`${idx + 1}회차`}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTimeIndex(isOpen ? null : idx);
                          setActiveTimePart(null);
                          setActiveDateType(null);
                        }}
                        className={`px-4 py-2 rounded-xl font-bold text-lg flex items-center gap-2 ${isOpen ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}`}
                      >
                        {isOpen ? '닫기' : '수정'}
                        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                      </button>
                    </div>

                    {!isOpen && (
                      <div className="text-3xl font-black text-blue-600 ml-12">
                        {isPm ? '오후' : '오전'} {h12}시 {min}분
                      </div>
                    )}

                    {isOpen && (
                      <div className="mt-4 space-y-4 animate-fade-in">
                        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                          {PRESET_TIMES.map((preset) => (
                            <button
                              key={preset.label}
                              type="button"
                              onClick={() => {
                                handleTimeChange(idx, preset.time);
                                setActiveTimePart(null);
                              }}
                              className="flex items-center gap-1 px-4 py-2 bg-white border border-slate-200 rounded-full text-slate-600 font-bold whitespace-nowrap hover:bg-blue-100 hover:border-blue-300"
                            >
                              {preset.icon}
                              {preset.label}
                            </button>
                          ))}
                        </div>

                        <div className="bg-white rounded-2xl border border-blue-200 overflow-hidden">
                          <div className="flex text-center border-b border-blue-100">
                            <button
                              type="button"
                              onClick={() => setActiveTimePart(activeTimePart === 'period' ? null : 'period')}
                              className={`flex-1 py-4 text-xl font-bold transition-colors ${activeTimePart === 'period' ? 'bg-blue-600 text-white' : 'text-slate-800'}`}
                            >
                              {isPm ? '오후' : '오전'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setActiveTimePart(activeTimePart === 'hour' ? null : 'hour')}
                              className={`flex-1 py-4 text-xl font-bold transition-colors border-x border-blue-100 ${activeTimePart === 'hour' ? 'bg-blue-600 text-white' : 'text-slate-800'}`}
                            >
                              {h12}시
                            </button>
                            <button
                              type="button"
                              onClick={() => setActiveTimePart(activeTimePart === 'minute' ? null : 'minute')}
                              className={`flex-1 py-4 text-xl font-bold transition-colors ${activeTimePart === 'minute' ? 'bg-blue-600 text-white' : 'text-slate-800'}`}
                            >
                              {min}분
                            </button>
                          </div>

                          <div className="bg-slate-50 overflow-hidden transition-all">
                            {activeTimePart === 'period' && (
                              <div className="p-4 grid grid-cols-2 gap-3 animate-slide-up">
                                <button
                                  type="button"
                                  onClick={() => { updateHour(idx, false, h12); setActiveTimePart('hour'); }}
                                  className={`py-6 rounded-2xl font-black text-2xl border-2 flex flex-col items-center gap-2 ${!isPm ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-400 border-slate-100'}`}
                                >
                                  <Sunrise className="w-8 h-8" />
                                  오전
                                </button>
                                <button
                                  type="button"
                                  onClick={() => { updateHour(idx, true, h12); setActiveTimePart('hour'); }}
                                  className={`py-6 rounded-2xl font-black text-2xl border-2 flex flex-col items-center gap-2 ${isPm ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-400 border-slate-100'}`}
                                >
                                  <SunMedium className="w-8 h-8" />
                                  오후
                                </button>
                              </div>
                            )}

                            {activeTimePart === 'hour' && (
                              <div className="p-4 grid grid-cols-4 gap-2 animate-slide-up">
                                {hours12.map(h => {
                                  const isSpecial = h === 12;
                                  return (
                                    <button
                                      key={h}
                                      type="button"
                                      onClick={() => { updateHour(idx, isPm, h); setActiveTimePart('minute'); }}
                                      className={`py-4 rounded-xl font-black text-xl flex flex-col items-center justify-center border-2 transition-all ${h12 === h ? 'bg-blue-100 text-blue-700 border-blue-400' : 'bg-white text-slate-600 border-slate-100'}`}
                                    >
                                      <span className="text-xs mb-1">
                                        {isSpecial && (isPm ? <Sun className="w-4 h-4 text-orange-400" /> : <MoonStar className="w-4 h-4 text-indigo-400" />)}
                                      </span>
                                      {h}시
                                    </button>
                                  );
                                })}
                              </div>
                            )}

                            {activeTimePart === 'minute' && (
                              <div className="p-4 grid grid-cols-3 gap-2 animate-slide-up">
                                {minutes.map(m => (
                                  <button
                                    key={m}
                                    type="button"
                                    onClick={() => { handleTimeChange(idx, `${time.split(':')[0]}:${m}`); setActiveTimePart(null); }}
                                    className={`py-5 rounded-xl font-black text-xl border-2 transition-all ${min === m ? 'bg-blue-100 text-blue-700 border-blue-400' : 'bg-white text-slate-600 border-slate-100'}`}
                                  >
                                    {m}분
                                  </button>
                                ))}
                              </div>
                            )}

                            {!activeTimePart && (
                              <div className="p-6 text-center text-slate-400 font-medium">
                                위 항목(오전/오후, 시, 분)을 눌러서 시간을 수정하세요.
                              </div>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setActiveTimeIndex(null)}
                          className="w-full py-4 bg-slate-800 text-white rounded-2xl font-black text-xl shadow-lg flex items-center justify-center gap-2"
                        >
                          <Check className="w-6 h-6" />
                          시간 저장 완료
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-lg font-semibold text-slate-700 block text-blue-600">약 구분을 위한 색상</label>
            <div className="flex gap-4 flex-wrap justify-between px-2">
              {COLORS.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-14 h-14 rounded-full transition-all ${c} ${color === c ? 'ring-4 ring-blue-300 scale-110 shadow-lg' : 'opacity-40 hover:opacity-100'}`}
                />
              ))}
            </div>
          </div>

          <div className="pt-10 space-y-4">
            <button
              type="submit"
              className="w-full py-6 bg-blue-600 text-white rounded-3xl text-3xl font-black hover:bg-blue-700 shadow-xl shadow-blue-200 active:scale-95 transition-all flex items-center justify-center gap-3"
            >
              <Check className="w-8 h-8 stroke-[4px]" />
              {initialData ? '정보 수정하기' : '약 등록 완료'}
            </button>
            {initialData && onDelete && (
              <button
                type="button"
                onClick={() => {
                  if (confirm('정말로 이 약 정보를 삭제할까요?')) onDelete(initialData.id);
                }}
                className="w-full py-4 bg-red-50 text-red-600 rounded-2xl text-xl font-bold hover:bg-red-100 transition-all"
              >
                약 기록 삭제
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default MedicationForm;
