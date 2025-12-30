
import React, { useState, useMemo, useCallback } from 'react';
import { generateMapData } from './constants';
import { Block, Unit, ViewBox } from './types';
import Sidebar from './components/Sidebar';
import InteractiveMap from './components/InteractiveMap';
import UnitModal from './components/UnitModal';
import AIAssistant from './components/AIAssistant';

const App: React.FC = () => {
  const [mapData] = useState<Block[]>(generateMapData());
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
  const [filter, setFilter] = useState<'all' | 'available' | 'reserved' | 'sold'>('all');
  const [showLabels, setShowLabels] = useState(true);
  // تحديث الفيو بوكس الافتراضي ليتناسب مع الأبعاد الجديدة (150x150)
  const [viewBox, setViewBox] = useState<ViewBox>({ x: 0, y: 0, w: 150, h: 150 });

  const filteredData = useMemo(() => {
    if (filter === 'all') return mapData;
    return mapData.map(block => ({
      ...block,
      units: block.units.filter(u => u.status === filter)
    }));
  }, [mapData, filter]);

  const allUnits = useMemo(() => mapData.flatMap(b => b.units), [mapData]);

  const stats = useMemo(() => ({
    total: allUnits.length,
    available: allUnits.filter(u => u.status === 'available').length,
    reserved: allUnits.filter(u => u.status === 'reserved').length,
    sold: allUnits.filter(u => u.status === 'sold').length,
  }), [allUnits]);

  const handleUnitClick = useCallback((unit: Unit) => {
    setSelectedUnit(unit);
  }, []);

  const handleSearchReset = () => {
    setViewBox({ x: 0, y: 0, w: 150, h: 150 });
  };

  const handleFocusItem = (type: 'block' | 'unit', id: string) => {
    if (type === 'block') {
      const block = mapData.find(b => b.id === id);
      if (block) {
        setViewBox({
          x: block.x - 5,
          y: block.y - 5,
          w: block.width + 10,
          h: block.height + 10
        });
      }
    } else if (type === 'unit') {
      const unit = allUnits.find(u => u.id === id);
      if (unit) {
        setSelectedUnit(unit);
        setViewBox({
          x: unit.cx - 15,
          y: unit.cy - 15,
          w: 30,
          h: 30
        });
      }
    }
  };

  const handleAISelectUnit = (unitId: string) => {
    handleFocusItem('unit', unitId);
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-['Tajawal'] text-slate-800" dir="rtl">
      {/* Sidebar Section */}
      <Sidebar 
        stats={stats}
        filter={filter}
        setFilter={setFilter}
        showLabels={showLabels}
        setShowLabels={setShowLabels}
        onReset={handleSearchReset}
        selectedUnit={selectedUnit}
        blocks={mapData}
        viewBox={viewBox}
        onFocusItem={handleFocusItem}
      />

      {/* Main Map View */}
      <main className="flex-1 relative flex flex-col h-full overflow-hidden">
        <InteractiveMap 
          blocks={filteredData}
          viewBox={viewBox}
          setViewBox={setViewBox}
          showLabels={showLabels}
          onUnitClick={handleUnitClick}
          selectedUnitId={selectedUnit?.id}
        />

        {/* Floating AI Search */}
        <div className="absolute top-6 left-1/2 -translate-x-1/2 z-20 w-full max-w-xl px-4 lg:px-0">
          <AIAssistant 
            units={allUnits} 
            onSelectUnit={handleAISelectUnit} 
          />
        </div>

        {/* Mobile Info Overlay */}
        {selectedUnit && (
          <div className="absolute bottom-6 left-6 right-6 lg:hidden z-20 animate-in slide-in-from-bottom-4 duration-300">
             <div className="bg-white p-4 rounded-3xl shadow-2xl flex items-center justify-between border border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center font-black">{selectedUnit.number}</div>
                  <div>
                    <div className="text-xs font-black text-slate-400">وحدة {selectedUnit.status === 'available' ? 'متاحة' : 'غير متاحة'}</div>
                    <div className="text-sm font-black text-emerald-600">{selectedUnit.price} مليون د.ع</div>
                  </div>
                </div>
                <button onClick={() => setSelectedUnit(null)} className="p-2 text-slate-400">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                </button>
             </div>
          </div>
        )}
      </main>

      {/* Modern Modal Overlay */}
      {selectedUnit && (
        <UnitModal 
          unit={selectedUnit} 
          onClose={() => setSelectedUnit(null)} 
        />
      )}
    </div>
  );
};

export default App;
