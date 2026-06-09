export interface PriceTier {
  minVolume: number;
  price: number;
}

export interface Material {
  id: string;
  name: string;
  costPerUnit: number;
  unit: string;
  calcType?: 'piece' | 'area' | 'area_m2' | 'area_mm2' | 'perimeter';
  priceTiers?: PriceTier[];
}

export interface PrintMethod {
  id: string;
  name: string;
  extraCostPerUnit: number;
  calcType?: 'piece' | 'area' | 'area_m2' | 'area_mm2' | 'perimeter';
  priceTiers?: PriceTier[];
}

export interface ProcessingType {
  id: string;
  name: string;
  unit: string;
  cost: number;
  calcType?: 'piece' | 'area' | 'area_m2' | 'area_mm2' | 'perimeter';
  priceTiers?: PriceTier[];
}

export interface PricingType {
  id: string;
  name: string;
  multiplier: number;
}

export interface Format {
  id: string;
  name: string;
  width: number;
  height: number;
}

export interface OperationState {
  uniqueId: string;
  type: 'print' | 'processing';
  id: string;
  quantity: number;
}

export interface SpecMaterial {
  materialId: string;
  format: string;
  width: number;
  height: number;
  quantity: number;
  operations: { type: 'print' | 'processing'; id: string }[];
}

export interface Specification {
  id: string;
  name: string;
  materials: SpecMaterial[];
  pricingTypeId: string;
  finishedGoods: number;
}

export enum ClientType {
  RETAIL = 'Розница',
  PARTNER = 'Партнер',
  WHOLESALE = 'Опт',
}

export interface DiscountTier {
  minQuantity: number;
  discountPercentage: number;
}
