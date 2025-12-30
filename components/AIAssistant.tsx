
import React, { useState } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { Unit } from '../types';
import { Search, Sparkles, Loader2, ArrowLeft } from 'lucide-react';

interface AIAssistantProps {
  units: Unit[];
  onSelectUnit: (unitId: string) => void;
}

const AIAssistant: React.FC<AIAssistantProps> = ({ units, onSelectUnit }) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [showResults, setShowResults] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setShowResults(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `
          لديك قائمة بالوحدات السكنية في مجمع. ابحث عن الوحدات التي تطابق طلب المستخدم: "${query}".
          
          قائمة الوحدات (عينة):
          ${JSON.stringify(units.map(u => ({ id: u.id, number: u.number, status: u.status, area: u.area, price: u.price })))}
          
          القواعد:
          1. ابحث عن وحدات متاحة (available) فقط إلا إذا طلب المستخدم غير ذلك.
          2. قارن المساحات والأسعار بناءً على الطلب.
          3. أعد النتائج بصيغة JSON فقط كقائمة من الكائنات تحتوي على:
             - id: معرف الوحدة
             - number: رقم الوحدة
             - reason: سبب اختيار هذه الوحدة بالعربي باختصار.
        `,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                number: { type: Type.NUMBER },
                reason: { type: Type.STRING }
              },
              required: ["id", "number", "reason"]
            }
          }
        }
      });

      const parsedResults = JSON.parse(response.text || '[]');
      setResults(parsedResults);
    } catch (err) {
      console.error("AI Search Error:", err);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative">
      {/* Search Input */}
      <form onSubmit={handleSearch} className="relative group">
        <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-slate-400 transition-colors group-focus-within:text-blue-500">
          <Sparkles size={18} />
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="اسأل المساعد الذكي (مثلاً: أريد وحدة أكبر من 200م² بسعر مناسب)..."
          className="w-full bg-white/95 backdrop-blur-md border border-slate-200 shadow-xl rounded-2xl py-4 pr-11 pl-4 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
        />
        {loading && (
          <div className="absolute inset-y-0 left-4 flex items-center">
            <Loader2 size={18} className="text-blue-500 animate-spin" />
          </div>
        )}
      </form>

      {/* Results Dropdown */}
      {showResults && (
        <div className="absolute top-full mt-3 w-full bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-300 max-h-96 overflow-y-auto custom-scrollbar">
          <div className="p-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
            <span className="text-xs font-black text-slate-400 uppercase tracking-widest">نتائج البحث الذكي</span>
            <button onClick={() => setShowResults(false)} className="text-slate-400 hover:text-slate-600">
              <X size={14} />
            </button>
          </div>
          
          {loading ? (
            <div className="p-8 flex flex-col items-center justify-center gap-3 text-slate-400">
              <Loader2 size={32} className="animate-spin text-blue-500" />
              <p className="text-sm font-bold">جاري تحليل الوحدات...</p>
            </div>
          ) : results.length > 0 ? (
            <div className="divide-y divide-slate-50">
              {results.map((res, i) => (
                <button
                  key={i}
                  onClick={() => {
                    onSelectUnit(res.id);
                    setShowResults(false);
                  }}
                  className="w-full p-4 flex items-center gap-4 hover:bg-blue-50 transition-colors group text-right"
                >
                  <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center font-black text-slate-700 border border-slate-100 group-hover:border-blue-200">
                    {res.number}
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-black text-slate-800 mb-0.5">وحدة سكنية رقم {res.number}</p>
                    <p className="text-[11px] text-slate-400 font-bold">{res.reason}</p>
                  </div>
                  <ArrowLeft size={16} className="text-slate-300 group-hover:text-blue-500 transition-transform group-hover:-translate-x-1" />
                </button>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-slate-400">
              <p className="text-sm font-bold">عذراً، لم أجد وحدات تطابق هذا الوصف بدقة.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const X = ({ size, ...props }: any) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
);

export default AIAssistant;
