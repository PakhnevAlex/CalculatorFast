import { OperationState } from './common';

export interface MaterialUsage {
  uniqueId: string;
  materialId: string;
  format: string;
  width: number;
  height: number;
  quantity: number;   // расход материала (листы, м², пог.м)
  operations: OperationState[];  // операции по данному материалу
}

export interface CalculatorItemState {
  id: string;
  materials: MaterialUsage[];
  finishedGoods: number;      // количество готовых изделий
  pricingTypeId: string;
}

export interface CalculatorItemDetails {
  selfCost: number;
  materialCost: number;
  processingCost: number;
  printCost: number;
  totalCost: number;
  unitSelfCost: number;       // себестоимость одного готового изделия
  unitTotalCost: number;      // цена за одно готовое изделие (с наценкой)
  materialPriceCost: number;  // цена материалов с учётом градаций
  processingPriceCost: number;
  printPriceCost: number;
  priceBeforeMultiplier: number; // цена до наценки типа цены
}