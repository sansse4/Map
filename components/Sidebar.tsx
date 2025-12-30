
import React, { useState, useMemo } from 'react';
import { Unit, Block, ViewBox } from '../types';
import { LayoutDashboard, Filter, Map, Eye, EyeOff, RefreshCcw, Home, DollarSign, LocateFixed, Search, Building2, ChevronLeft, Menu, X, Info } from 'lucide-react';
import { UNIT_TYPES } from '../constants';

interface SidebarProps {
  stats: { total: number; available: number; reserved: number; sold: number };
  filter: string;
  setFilter: (f: any) => void;
  showLabels: boolean;
  setShowLabels: (v: boolean) => void;
  onReset: () => void;
  selectedUnit: Unit | null;
  blocks: Block[];
  viewBox: ViewBox;
  onFocusItem: (type: 'block' | 'unit', id: string) => void;
  onMoveTo?: (x: number, y: number) => void;
}

const COMPLEX_BOUNDS = { x: 0, y: 0, w: 150, h: 150 };

const Sidebar: React.FC<SidebarProps> = ({ 
  stats, filter, setFilter, showLabels, setShowLabels, onReset, selectedUnit, blocks, viewBox, onFocusItem
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isOpen, setIsOpen] = useState(true);

  const searchResults = useMemo(() => {
    if (!searchTerm.trim()) return { blocks: [], units: [] };
    const term = searchTerm.toLowerCase();
    const filteredBlocks = blocks.filter(b => b.name.toLowerCase().includes(term)).slice(0, 5);
    const allUnits = blocks.flatMap(b => b.units);
    const filteredUnits = allUnits.filter(u => u.number.toString().includes(term)).slice(0, 8);
    return { blocks: filteredBlocks, units: filteredUnits };
  }, [searchTerm, blocks]);

  const handleMinimapClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * COMPLEX_BOUNDS.w;
    const clickY = ((e.clientY - rect.top) / rect.height) * COMPLEX_BOUNDS.h;
    
    onFocusItem('unit', 'manual-center'); 
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className={`fixed top-6 right-6 z-40 p-3 bg-white shadow-xl rounded-2xl lg:hidden text-slate-600 transition-all ${isOpen ? 'translate-x-[-320px]' : ''}`}
      >
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      <aside className={`fixed lg:relative inset-y-0 right-0 w-80 h-full bg-white border-l border-slate-200 shadow-2xl flex flex-col z-30 transition-transform duration-300 transform ${isOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`}>
        <div className="p-6 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-emerald-600 p-2 rounded-lg text-white shadow-lg shadow-emerald-200">
              <Map size={24} />
            </div>
            <h1 className="text-xl font-black text-slate-800 tracking-tight leading-none">مجمع الخضراء</h1>
          </div>
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">شركة دار البيادر للمقاولات</p>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-8">
          {/* البحث */}
          <section>
            <div className="relative">
              <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="رقم الوحدة أو اسم البلوك..."
                className="w-full bg-slate-50 border border-slate-100 rounded-xl py-3 pr-10 pl-4 text-xs font-bold focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
              />
            </div>
            {searchTerm.trim() && (
              <div className="mt-2 bg-white border border-slate-100 rounded-xl shadow-xl overflow-hidden divide-y divide-slate-50 animate-in fade-in slide-in-from-top-1">
                {searchResults.blocks.map(b => (
                  <button key={b.id} onClick={() => { onFocusItem('block', b.id); setSearchTerm(''); }} className="w-full p-3 flex items-center gap-3 hover:bg-slate-50 text-right transition-colors">
                    <Building2 size={14} className="text-blue-500" /> <span className="text-[11px] font-black">{b.name}</span>
                  </button>
                ))}
                {searchResults.units.map(u => (
                  <button key={u.id} onClick={() => { onFocusItem('unit', u.id); setSearchTerm(''); }} className="w-full p-3 flex items-center gap-3 hover:bg-slate-50 text-right transition-colors">
                    <Home size={14} className="text-emerald-500" /> <span className="text-[11px] font-black">وحدة {u.number}</span>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* أنواع الوحدات */}
          <section>
            <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
              <Info size={12} /> تصنيف الوحدات السكنية
            </h2>
            <div className="grid grid-cols-1 gap-2">
              {UNIT_TYPES.map((type) => (
                <div key={type.type} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 hover:border-slate-300 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded-md shadow-sm" style={{ backgroundColor: type.color }}></div>
                    <span className="text-xs font-black text-slate-700">{type.name}</span>
                  </div>
                  <span className="text-[10px] font-black text-slate-400">{type.area} م²</span>
                </div>
              ))}
            </div>
          </section>

          {/* الإحصائيات */}
          <section>
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'available', label: 'متاح', val: stats.available, color: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
                { id: 'reserved', label: 'محجوز', val: stats.reserved, color: 'bg-yellow-50 text-yellow-700 border-yellow-100' },
                { id: 'sold', label: 'مباع', val: stats.sold, color: 'bg-red-50 text-red-700 border-red-100' },
                { id: 'all', label: 'الإجمالي', val: stats.total, color: 'bg-slate-50 text-slate-700 border-slate-100' },
              ].map((s, i) => (
                <button 
                  key={i} 
                  onClick={() => setFilter(s.id)}
                  className={`${s.color} p-4 rounded-2xl border flex flex-col items-center justify-center transition-transform active:scale-95 ${filter === s.id ? 'ring-2 ring-offset-2 ring-slate-400' : ''}`}
                >
                  <span className="text-2xl font-black">{s.val}</span>
                  <span className="text-[9px] font-black opacity-60 uppercase">{s.label}</span>
                </button>
              ))}
            </div>
          </section>

          {/* الخريطة المصغرة */}
          <section className="pt-4 border-t border-slate-100">
            <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
              <LocateFixed size={12} /> التتبع الجغرافي
            </h2>
            <div className="relative aspect-square bg-slate-50 rounded-3xl border border-slate-100 overflow-hidden shadow-inner group">
              <svg 
                className="w-full h-full p-4 cursor-pointer" 
                viewBox={`${COMPLEX_BOUNDS.x} ${COMPLEX_BOUNDS.y} ${COMPLEX_BOUNDS.w} ${COMPLEX_BOUNDS.h}`} 
                preserveAspectRatio="xMidYMid slice"
                onClick={handleMinimapClick}
              >
                {blocks.map(block => (
                  <rect key={block.id} x={block.x} y={block.y} width={block.width} height={block.height} fill="#cbd5e1" rx="2" />
                ))}
                <rect 
                  x={viewBox.x} y={viewBox.y} width={viewBox.w} height={viewBox.h} 
                  fill="rgba(34, 197, 94, 0.2)" stroke="#22c55e" strokeWidth="2" rx="2" 
                  className="transition-all duration-300" 
                />
              </svg>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="p-6 bg-slate-50 border-t border-slate-100 shrink-0">
          <button 
            onClick={onReset}
            className="w-full py-3 mb-4 bg-white border border-slate-200 rounded-xl text-xs font-black text-slate-600 flex items-center justify-center gap-2 hover:bg-slate-100 transition-colors"
          >
            <RefreshCcw size={14} /> إعادة ضبط العرض
          </button>
          <p className="text-[9px] text-slate-400 text-center font-black uppercase tracking-widest">مجمع الخضراء السكني &copy; 2024</p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
