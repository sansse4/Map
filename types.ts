
export type UnitStatus = 'available' | 'reserved' | 'sold';

export interface Unit {
  id: string;
  number: number;
  blockId: string;
  status: UnitStatus;
  area: number;
  price: number;
  cx: number;
  cy: number;
  radius: number;
  fontSize: number;
  floor: number;
  bedrooms: number;
  bathrooms: number;
  color?: string;
  typeName?: string;
  features?: string[];
}

export interface Block {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  units: Unit[];
}

export interface ViewBox {
  x: number;
  y: number;
  w: number;
  h: number;
}
