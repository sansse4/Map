
import React, { useRef, useState, useCallback, useEffect } from 'react';
import { Block, Unit, ViewBox } from '../types';
import { STATUS_COLORS, LANDSCAPE_ELEMENTS } from '../constants';
import { Plus, Minus, Maximize, Navigation2 } from 'lucide-react';

interface InteractiveMapProps {
  blocks: Block[];
  viewBox: ViewBox;
  setViewBox: (vb: ViewBox | ((prev: ViewBox) => ViewBox)) => void;
  showLabels: boolean;
  onUnitClick: (unit: Unit) => void;
  selectedUnitId?: string;
}

const InteractiveMap: React.FC<InteractiveMapProps> = ({ 
  blocks, 
  viewBox, 
  setViewBox, 
  showLabels, 
  onUnitClick,
  selectedUnitId 
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  
  // مراجع للقيم المستهدفة والحالية والسرعة
  const targetVbRef = useRef<ViewBox>({ ...viewBox });
  const currentVbRef = useRef<ViewBox>({ ...viewBox });
  const velocityRef = useRef({ x: 0, y: 0 });
  const lastPosRef = useRef({ x: 0, y: 0 });
  const requestRef = useRef<number>(null);

  // تحديث الهدف عند تغير الـ ViewBox خارجياً (مثل البحث)
  useEffect(() => {
    targetVbRef.current = { ...viewBox };
  }, [viewBox.x, viewBox.y, viewBox.w, viewBox.h]);

  const updateAnimation = useCallback(() => {
    const damping = 0.15; // قوة اللحاق (0.1 - 0.2 مثالية)
    const friction = 0.92; // قوة الاحتكاك للقصور الذاتي
    const epsilon = 0.0001;

    let changed = false;
    const nextVb = { ...currentVbRef.current };

    // 1. تطبيق القصور الذاتي (Inertia) عند عدم السحب
    if (!isDragging) {
      targetVbRef.current.x += velocityRef.current.x;
      targetVbRef.current.y += velocityRef.current.y;
      velocityRef.current.x *= friction;
      velocityRef.current.y *= friction;
      
      if (Math.abs(velocityRef.current.x) < 0.01) velocityRef.current.x = 0;
      if (Math.abs(velocityRef.current.y) < 0.01) velocityRef.current.y = 0;
    }

    // 2. الحركة المنعمة نحو الهدف (LERP)
    (['x', 'y', 'w', 'h'] as const).forEach(key => {
      const diff = targetVbRef.current[key] - currentVbRef.current[key];
      if (Math.abs(diff) > epsilon) {
        nextVb[key] += diff * damping;
        changed = true;
      } else {
        nextVb[key] = targetVbRef.current[key];
      }
    });

    if (changed) {
      currentVbRef.current = nextVb;
      setViewBox({ ...nextVb });
    }

    requestRef.current = requestAnimationFrame(updateAnimation);
  }, [isDragging, setViewBox]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(updateAnimation);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [updateAnimation]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    setIsDragging(true);
    velocityRef.current = { x: 0, y: 0 };
    lastPosRef.current = { x: e.clientX, y: e.clientY };
    if (svgRef.current) svgRef.current.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || !svgRef.current) return;
    
    const rect = svgRef.current.getBoundingClientRect();
    const dx = e.clientX - lastPosRef.current.x;
    const dy = e.clientY - lastPosRef.current.y;
    
    lastPosRef.current = { x: e.clientX, y: e.clientY };

    const scaleX = targetVbRef.current.w / rect.width;
    const scaleY = targetVbRef.current.h / rect.height;

    const moveX = dx * scaleX;
    const moveY = dy * scaleY;

    // تحديث الهدف وحساب السرعة للقصور الذاتي
    targetVbRef.current.x -= moveX;
    targetVbRef.current.y -= moveY;
    velocityRef.current = { x: -moveX, y: -moveY };
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    if (svgRef.current) svgRef.current.releasePointerCapture(e.pointerId);
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (!svgRef.current) return;
    e.preventDefault();
    
    const svg = svgRef.current;
    const rect = svg.getBoundingClientRect();
    
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    // حساب النقطة التي يشير إليها الماوس في إحداثيات الـ SVG
    const svgMouseX = targetVbRef.current.x + (mouseX / rect.width) * targetVbRef.current.w;
    const svgMouseY = targetVbRef.current.y + (mouseY / rect.height) * targetVbRef.current.h;

    const zoomFactor = Math.exp(e.deltaY * 0.001);
    
    const newW = targetVbRef.current.w * zoomFactor;
    const newH = targetVbRef.current.h * zoomFactor;
    
    // قيود التكبير والتصغير
    if (newW < 1.0 || newW > 1000) return;

    // الحفاظ على نقطة الماوس ثابتة أثناء الزوم
    const newX = svgMouseX - (mouseX / rect.width) * newW;
    const newY = svgMouseY - (mouseY / rect.height) * newH;

    targetVbRef.current = { x: newX, y: newY, w: newW, h: newH };
  };

  // البارالاكس بناءً على الموقع الحالي المنعم
  const parallaxX = currentVbRef.current.x * 0.02;
  const parallaxY = currentVbRef.current.y * 0.02;

  // مستوى شفافية الأرقام بناءً على الزوم
  const labelsOpacity = Math.max(0, Math.min(1, (110 - viewBox.w) / 40));

  return (
    <div className="w-full h-full overflow-hidden relative bg-[#f1f5f9] cursor-default">
      {/* التحكم بالزوم */}
      <div className="absolute left-6 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-2 scale-90 sm:scale-100">
        <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-white/50 flex flex-col overflow-hidden">
          <button 
            onClick={() => {
              const v = targetVbRef.current;
              targetVbRef.current = { ...v, w: v.w * 0.5, h: v.h * 0.5, x: v.x + v.w * 0.25, y: v.y + v.h * 0.25 };
            }} 
            className="p-3 hover:bg-slate-50 border-b border-slate-100 text-slate-600 transition-colors"
          >
            <Plus size={20} />
          </button>
          <button 
            onClick={() => {
              const v = targetVbRef.current;
              targetVbRef.current = { ...v, w: v.w * 2, h: v.h * 2, x: v.x - v.w * 0.5, y: v.y - v.h * 0.5 };
            }} 
            className="p-3 hover:bg-slate-50 border-b border-slate-100 text-slate-600 transition-colors"
          >
            <Minus size={20} />
          </button>
          <button 
            onClick={() => targetVbRef.current = { x: 0, y: 0, w: 150, h: 150 }} 
            className="p-3 hover:bg-slate-50 text-slate-600 transition-colors"
          >
            <Maximize size={20} />
          </button>
        </div>
      </div>

      <svg
        ref={svgRef}
        className={`w-full h-full touch-none select-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="0.2" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        <rect x="-2000" y="-2000" width="5000" height="5000" fill="#f8fafc" />

        {/* طبقة الطبيعة مع تأثير البارالاكس الخفيف */}
        <g transform={`translate(${parallaxX}, ${parallaxY})`}>
          {LANDSCAPE_ELEMENTS.map((el, i) => (
            <g key={i} className="opacity-60 transition-opacity duration-500">
              <rect 
                x={el.x} y={el.y} width={el.w} height={el.h} 
                fill={
                  el.type === 'road_main' ? '#cbd5e1' : 
                  el.type === 'road_highway' ? '#94a3b8' : 
                  el.type === 'road_internal' ? '#e2e8f0' : 
                  el.type === 'park' ? '#dcfce7' : '#bae6fd'
                } 
                rx={0.3}
              />
              {el.label && viewBox.w > 70 && (
                <text 
                  x={el.x + el.w/2} y={el.y + el.h/2} 
                  textAnchor="middle" dy="0.35em" 
                  fontSize={viewBox.w * 0.008} 
                  fontWeight="900" fill="#64748b" 
                  className="opacity-20 pointer-events-none uppercase tracking-tighter"
                >
                  {el.label}
                </text>
              )}
            </g>
          ))}
        </g>

        {blocks.map(block => (
          <g key={block.id} className="block-group group">
            <rect
              x={block.x} y={block.y} width={block.width} height={block.height}
              rx="0.5" fill="white" stroke="#e2e8f0" strokeWidth="0.08"
              className="transition-all duration-500 group-hover:stroke-blue-200 shadow-sm"
              style={{ filter: 'drop-shadow(0 0.5px 0.5px rgba(0,0,0,0.02))' }}
            />
            
            <text
              x={block.x + block.width / 2} y={block.y - 1}
              textAnchor="middle" fontSize={Math.max(0.8, viewBox.w * 0.015)}
              fontWeight="900" fill="#94a3b8"
              className="pointer-events-none opacity-40 uppercase transition-all duration-500 group-hover:fill-blue-400 group-hover:opacity-100"
            >
              {block.name}
            </text>

            {block.units.map(unit => {
              const isSelected = selectedUnitId === unit.id;
              const colors = STATUS_COLORS[unit.status];

              return (
                <g 
                  key={unit.id} 
                  className="cursor-pointer transition-transform duration-300 hover:scale-125 origin-center"
                  style={{ transformOrigin: `${unit.cx}px ${unit.cy}px` }}
                  onClick={(e) => { e.stopPropagation(); onUnitClick(unit); }}
                >
                  {(isSelected || (unit.status === 'available' && viewBox.w < 40)) && (
                    <circle 
                      cx={unit.cx} cy={unit.cy} 
                      r={unit.radius * 1.8} 
                      fill={colors.bg} 
                      opacity="0.1" 
                      className="animate-pulse" 
                    />
                  )}

                  <circle
                    cx={unit.cx} cy={unit.cy}
                    r={isSelected ? unit.radius * 1.3 : unit.radius}
                    fill={colors.bg}
                    stroke={isSelected ? "white" : "rgba(255,255,255,0.3)"}
                    strokeWidth={isSelected ? "0.2" : "0.05"}
                    style={{ filter: isSelected ? 'url(#softGlow)' : 'none' }}
                    className="transition-all duration-500"
                  />
                  
                  {showLabels && (
                    <text
                      x={unit.cx} y={unit.cy}
                      dy="0.32em" textAnchor="middle"
                      fontSize={unit.radius * 0.9}
                      fontWeight="900" fill="white"
                      className="pointer-events-none select-none drop-shadow-sm"
                      style={{ opacity: labelsOpacity }}
                    >
                      {unit.number}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        ))}
      </svg>
      
      {/* حالة العرض الذكي */}
      <div className="absolute bottom-6 left-6 right-6 lg:left-auto lg:right-6 bg-white/90 backdrop-blur-md px-5 py-3 rounded-2xl shadow-2xl border border-slate-200 flex items-center justify-between lg:justify-start gap-4 animate-in fade-in slide-in-from-bottom-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-50 text-blue-500 rounded-xl">
            <Navigation2 size={16} className={isDragging ? 'animate-spin' : 'animate-bounce'} />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">نمط العرض الحالي</p>
            <p className="text-sm font-black text-slate-700">
              {viewBox.w < 35 ? 'تفاصيل الوحدات دقيقة' : viewBox.w < 80 ? 'نظرة متوسطة' : 'المخطط العام للمشروع'}
            </p>
          </div>
        </div>
        <div className="h-8 w-px bg-slate-100 hidden lg:block"></div>
        <div className="text-[10px] font-black text-slate-400 hidden lg:block">
          استخدم عجلة الماوس للتكبير بنعومة
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .block-group:hover rect {
          stroke: #3b82f6;
          stroke-width: 0.2;
        }
      `}} />
    </div>
  );
};

export default InteractiveMap;
