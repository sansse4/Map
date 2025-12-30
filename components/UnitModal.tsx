
import React from 'react';
import { Unit } from '../types';
import { X, Home, Ruler, CreditCard, MapPin, Share2, Printer, Bed, Bath, Layers, Sparkles, CheckCircle2, Wind, Smartphone, ShieldCheck, Eye } from 'lucide-react';
import { STATUS_COLORS } from '../constants';

interface UnitModalProps {
  unit: Unit;
  onClose: () => void;
}

const FeatureIcon = ({ name }: { name: string }) => {
  if (name.includes('إطلالة')) return <Eye size={16} className="text-blue-500" />;
  if (name.includes('سمارت')) return <Smartphone size={16} className="text-indigo-500" />;
  if (name.includes('شرفة')) return <Wind size={16} className="text-emerald-500" />;
  if (name.includes('عزل')) return <ShieldCheck size={16} className="text-amber-500" />;
  return <CheckCircle2 size={16} className="text-slate-400" />;
};

const UnitModal: React.FC<UnitModalProps> = ({ unit, onClose }) => {
  const colors = STATUS_COLORS[unit.status];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-lg rounded-[32px] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-300 max-h-[90vh] overflow-y-auto custom-scrollbar">
        
        {/* Banner */}
        <div className="h-32 relative overflow-hidden flex items-end p-8 shrink-0" style={{ backgroundColor: colors.light }}>
          <div className="absolute top-0 right-0 p-6 flex gap-2">
            <button className="p-2 bg-white/50 backdrop-blur-sm rounded-full text-slate-700 hover:bg-white transition-colors">
              <Share2 size={18} />
            </button>
            <button 
              onClick={onClose}
              className="p-2 bg-slate-900 rounded-full text-white hover:scale-110 transition-transform"
            >
              <X size={18} />
            </button>
          </div>
          
          <div className="flex items-center gap-4 z-10 translate-y-4">
             <div className="w-20 h-20 bg-white rounded-3xl shadow-xl flex items-center justify-center border-4 border-slate-50">
               <span className="text-3xl font-black text-slate-800">{unit.number}</span>
             </div>
             <div>
               <h2 className="text-2xl font-black text-slate-800">تفاصيل الوحدة السكنية</h2>
               <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-black text-white`} style={{ backgroundColor: colors.bg }}>
                 <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></div>
                 {unit.status === 'available' ? 'متاح للبيع' : unit.status === 'reserved' ? 'محجوز حالياً' : 'تم البيع'}
               </div>
             </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-8 pt-12 space-y-8 flex-1 text-right" dir="rtl">
          
          {/* Main Attributes */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 flex flex-col gap-1">
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                 <Ruler size={10} /> المساحة الإجمالية
               </span>
               <span className="text-xl font-black text-slate-800">{unit.area} م²</span>
            </div>
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 flex flex-col gap-1">
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                 <CreditCard size={10} /> السعر التقديري
               </span>
               <span className="text-xl font-black text-slate-800">{unit.price} مليون د.ع</span>
            </div>
          </div>

          {/* New Section: Amenities and Features */}
          <div className="space-y-4">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Sparkles size={14} className="text-amber-500" /> مميزات ومرافق الوحدة
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {unit.features?.map((feature, idx) => (
                <div key={idx} className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-100 rounded-xl hover:bg-white hover:border-blue-200 transition-all group">
                  <div className="bg-white p-2 rounded-lg shadow-sm group-hover:scale-110 transition-transform">
                    <FeatureIcon name={feature} />
                  </div>
                  <span className="text-xs font-bold text-slate-600">{feature}</span>
                </div>
              ))}
              {!unit.features && <p className="text-xs text-slate-400 italic">لا توجد مميزات إضافية مسجلة لهذه الوحدة.</p>}
            </div>
          </div>

          {/* Unit Interior Details */}
          <div className="space-y-4">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              تخطيط الوحدة
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex flex-col items-center gap-2 text-center">
                <Layers size={18} className="text-indigo-500" />
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">الطابق</span>
                  <span className="text-sm font-black text-slate-800">{unit.floor}</span>
                </div>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex flex-col items-center gap-2 text-center">
                <Bed size={18} className="text-blue-500" />
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">الغرف</span>
                  <span className="text-sm font-black text-slate-800">{unit.bedrooms}</span>
                </div>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex flex-col items-center gap-2 text-center">
                <Bath size={18} className="text-emerald-500" />
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">الحمامات</span>
                  <span className="text-sm font-black text-slate-800">{unit.bathrooms}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
             <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
               معلومات الموقع
             </h3>
             <div className="grid grid-cols-1 gap-3">
                <div className="flex items-center gap-4 p-4 border border-slate-100 rounded-2xl hover:bg-slate-50 transition-colors">
                  <div className="bg-blue-100 p-2 rounded-xl text-blue-600">
                    <Home size={20} />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 font-bold">رقم البلوك / المجمع</p>
                    <p className="font-black text-slate-700 uppercase">{unit.blockId}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-4 border border-slate-100 rounded-2xl hover:bg-slate-50 transition-colors">
                  <div className="bg-purple-100 p-2 rounded-xl text-purple-600">
                    <MapPin size={20} />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 font-bold">إحداثيات الوحدة</p>
                    <p className="font-black text-slate-700" dir="ltr">X: {unit.cx.toFixed(2)} | Y: {unit.cy.toFixed(2)}</p>
                  </div>
                </div>
             </div>
          </div>

          <div className="flex gap-4 pb-4">
            <button 
              disabled={unit.status !== 'available'}
              className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-2xl font-black transition-all duration-300 ${
                unit.status === 'available'
                ? 'bg-slate-900 text-white shadow-xl shadow-slate-900/20 hover:-translate-y-1 active:scale-95'
                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
            >
              {unit.status === 'available' ? 'بدء إجراءات الحجز' : 'الوحدة غير متاحة'}
            </button>
            <button className="p-4 bg-slate-50 text-slate-600 rounded-2xl border border-slate-100 hover:bg-slate-100 transition-colors">
              <Printer size={20} />
            </button>
          </div>

        </div>

        {/* Footer info */}
        <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-center shrink-0">
          <p className="text-[10px] text-slate-400 font-bold tracking-tight">آخر تحديث للحالة: اليوم، الساعة 10:45 صباحاً</p>
        </div>
      </div>
    </div>
  );
};

export default UnitModal;
