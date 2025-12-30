
import { Block, UnitStatus } from './types';

const getRandomStatus = (): UnitStatus => {
  const r = Math.random();
  if (r < 0.6) return 'available';
  if (r < 0.85) return 'reserved';
  return 'sold';
};

const POSSIBLE_FEATURES = [
  'إطلالة بانورامية',
  'نظام المنزل الذكي',
  'شرفة خاصة واسعة',
  'عزل حراري متطور',
  'تكييف مركزي',
  'موقف سيارات خاص',
  'أرضيات رخامية',
  'مطبخ مجهز بالكامل'
];

const getRandomFeatures = () => {
  const shuffled = [...POSSIBLE_FEATURES].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, 3 + Math.floor(Math.random() * 3));
};

// تعريف العناصر الطبيعية والخدمية
export const LANDSCAPE_ELEMENTS = [
  // الطرق الرئيسية
  { type: 'road_main', x: 0, y: 135, w: 150, h: 8, label: 'طريق عام' },
  { type: 'road_highway', x: 0, y: 130, w: 150, h: 2, label: 'طريق سريع' },
  
  // الشوارع الداخلية
  { type: 'road_internal', x: 68, y: 15, w: 3, h: 110 }, 
  { type: 'road_internal', x: 0, y: 70, w: 150, h: 2.5 }, 
  
  // المساحات الخضراء والخدمات
  { type: 'park', x: 5, y: 2, w: 40, h: 8, label: 'حديقة' },
  { type: 'park', x: 60, y: 2, w: 20, h: 8, label: 'مساحة خضراء' },
  { type: 'mosque', x: 55, y: 2, w: 4, h: 8, label: 'جامع' },
  { type: 'shops', x: 90, y: 2, w: 20, h: 6, label: 'تجاري' },
  
  // البوابة
  { type: 'gate', x: 68, y: 130, w: 3, h: 1, label: 'دخول' }
];

export const UNIT_TYPES = [
  { type: 'A', name: 'فيروز', area: 250, color: '#facc15' },
  { type: 'B', name: 'ياسمين', area: 200, color: '#60a5fa' },
  { type: 'C', name: 'ريحان', area: 220, color: '#4ade80' },
  { type: 'D', name: 'مسك', area: 200, color: '#f87171' },
  { type: 'E', name: 'مسك بلاس', area: 220, color: '#fb923c' },
  { type: 'F', name: 'نموذج F', area: 215, color: '#a78bfa' },
];

export const BLOCK_DEFS = [
  // الجانب الأيمن
  { id: 'block1', name: 'B 1', x: 75, y: 15, width: 14, height: 25, start: 1, count: 22 },
  { id: 'block8', name: 'B 8', x: 92, y: 15, width: 14, height: 35, start: 208, count: 28 },
  
  { id: 'block2', name: 'B 2', x: 110, y: 15, width: 35, height: 10, start: 23, count: 26 },
  { id: 'block3', name: 'B 3', x: 110, y: 28, width: 35, height: 10, start: 49, count: 28 },
  { id: 'block4', name: 'B 4', x: 110, y: 41, width: 35, height: 10, start: 77, count: 31 },
  { id: 'block5', name: 'B 5', x: 110, y: 54, width: 35, height: 10, start: 108, count: 33 },
  
  { id: 'block6', name: 'B 6', x: 75, y: 80, width: 30, height: 11, start: 141, count: 34 },
  { id: 'block9', name: 'B 9', x: 75, y: 94, width: 30, height: 11, start: 236, count: 34 },
  { id: 'block7', name: 'B 7', x: 110, y: 80, width: 35, height: 11, start: 175, count: 33 },
  { id: 'block11', name: 'B 11', x: 110, y: 94, width: 35, height: 11, start: 286, count: 16 },
  { id: 'block10', name: 'B 10', x: 75, y: 108, width: 70, height: 12, start: 270, count: 16 },

  // الجانب الأيسر
  { id: 'block12', name: 'B 12', x: 5, y: 15, width: 40, height: 10, start: 302, count: 32 },
  { id: 'block15', name: 'B 15', x: 5, y: 28, width: 40, height: 10, start: 386, count: 22 },
  { id: 'block16', name: 'B 16', x: 5, y: 41, width: 40, height: 10, start: 408, count: 24 },
  
  // بلوك 13
  { id: 'block13', name: 'B 13', x: 48, y: 22, width: 17, height: 22, start: 334, count: 22 },
  
  { id: 'block17', name: 'B 17', x: 5, y: 54, width: 40, height: 10, start: 432, count: 24 },
  
  // بلوك 14
  { id: 'block14', name: 'B 14', x: 48, y: 46, width: 17, height: 22, start: 356, count: 30 },
  
  { id: 'block18', name: 'B 18', x: 5, y: 80, width: 40, height: 11, start: 456, count: 14 },
  { id: 'block20', name: 'B 20', x: 5, y: 94, width: 15, height: 26, start: 484, count: 24 },
  { id: 'block19', name: 'B 19', x: 25, y: 94, width: 35, height: 11, start: 470, count: 14 },
  { id: 'block21', name: 'B 21', x: 25, y: 109, width: 35, height: 11, start: 508, count: 30 },
];

export const generateMapData = (): Block[] => {
  return BLOCK_DEFS.map((bd) => {
    const pad = 1.0; 
    const innerW = bd.width - pad * 2;
    const innerH = bd.height - pad * 2;
    
    const ratio = bd.width / bd.height;
    const cols = Math.max(1, Math.round(Math.sqrt(bd.count * ratio)));
    const rows = Math.ceil(bd.count / cols);
    
    const cellW = innerW / cols;
    const cellH = innerH / rows;
    
    const radius = Math.min(cellW, cellH) * 0.46;

    const units = Array.from({ length: bd.count }).map((_, i) => {
      const row = Math.floor(i / cols);
      const col = i % cols;
      const typeInfo = UNIT_TYPES[Math.floor(Math.random() * UNIT_TYPES.length)];
      
      return {
        id: `unit-${bd.start + i}`,
        number: bd.start + i,
        blockId: bd.id,
        status: getRandomStatus(),
        area: typeInfo.area,
        price: Math.round(150 + Math.random() * 100),
        cx: bd.x + pad + col * cellW + cellW / 2,
        cy: bd.y + pad + row * cellH + cellH / 2,
        radius,
        fontSize: radius * 1.1,
        floor: typeInfo.area > 200 ? 2 : 1,
        bedrooms: 3,
        bathrooms: 2,
        color: typeInfo.color,
        typeName: typeInfo.name,
        features: getRandomFeatures()
      };
    });

    return { ...bd, units };
  });
};

export const STATUS_COLORS = {
  available: { bg: '#22c55e', glow: 'rgba(34, 197, 94, 0.4)', light: '#f0fdf4' }, // أخضر
  reserved: { bg: '#eab308', glow: 'rgba(234, 179, 8, 0.4)', light: '#fefce8' },  // أصفر
  sold: { bg: '#ef4444', glow: 'rgba(239, 68, 68, 0.4)', light: '#fef2f2' }      // أحمر
};
