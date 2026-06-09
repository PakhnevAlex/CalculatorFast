import { CalculatorItemState, CalculatorItemDetails } from '../types/calculator';
import { Material, PrintMethod, ProcessingType, PricingType } from '../types/common';
import { lookupPriceByTiers } from './priceTiers';

export const calculateItemDetails = (
  item: CalculatorItemState,
  materials: Material[],
  printMethods: PrintMethod[],
  processingTypes: ProcessingType[],
  pricingTypes: PricingType[]
): CalculatorItemDetails => {
  // Стоимость материалов (себестоимость)
  const materialSelfCost = item.materials.reduce((sum, mat) => {
    const material = materials.find((m) => String(m.id) === String(mat.materialId));
    return sum + (material ? Number(material.costPerUnit) * (mat.quantity || 0) : 0);
  }, 0);

  // Цена материалов (с учётом градаций)
  let materialPriceCost = 0;
  item.materials.forEach((mat) => {
    const material = materials.find((m) => String(m.id) === String(mat.materialId));
    if (material && material.priceTiers && material.priceTiers.length > 0) {
      const tierPrice = lookupPriceByTiers(material.priceTiers, mat.quantity);
      if (tierPrice !== null) {
        materialPriceCost += tierPrice * mat.quantity;
      } else {
        materialPriceCost += Number(material.costPerUnit) * mat.quantity;
      }
    } else if (material) {
      materialPriceCost += Number(material.costPerUnit) * mat.quantity;
    }
  });

  let printSelfCost = 0;
  let processingSelfCost = 0;
  let printPriceCost = 0;
  let processingPriceCost = 0;

  // Операции теперь привязаны к каждому материалу
  item.materials.forEach((mat) => {
    mat.operations.forEach((op) => {
      if (op.type === 'print') {
        const p = printMethods.find((x) => String(x.id) === String(op.id));
        if (p && p.extraCostPerUnit) {
          printSelfCost += Number(p.extraCostPerUnit) * op.quantity;
          // У методов печати тоже могут быть priceTiers
          if (p.priceTiers && p.priceTiers.length > 0) {
            const tierPrice = lookupPriceByTiers(p.priceTiers, op.quantity);
            if (tierPrice !== null) {
              printPriceCost += tierPrice * op.quantity;
            } else {
              printPriceCost += Number(p.extraCostPerUnit) * op.quantity;
            }
          } else {
            printPriceCost += Number(p.extraCostPerUnit) * op.quantity;
          }
        }
      } else {
        const pr = processingTypes.find((x) => String(x.id) === String(op.id));
        if (pr && pr.cost) {
          processingSelfCost += Number(pr.cost) * op.quantity;
          if (pr.priceTiers && pr.priceTiers.length > 0) {
            const tierPrice = lookupPriceByTiers(pr.priceTiers, op.quantity);
            if (tierPrice !== null) {
              processingPriceCost += tierPrice * op.quantity;
            } else {
              processingPriceCost += Number(pr.cost) * op.quantity;
            }
          } else {
            processingPriceCost += Number(pr.cost) * op.quantity;
          }
        }
      }
    });
  });

  const selfCost = materialSelfCost + processingSelfCost + printSelfCost;
  const priceBeforeMultiplier = materialPriceCost + processingPriceCost + printPriceCost;

  const pricing = pricingTypes.find((p) => String(p.id) === String(item.pricingTypeId));
  const multiplier = pricing ? Number(pricing.multiplier) : 1;
  const totalCost = priceBeforeMultiplier * multiplier;

  const unitSelfCost = item.finishedGoods > 0 ? selfCost / item.finishedGoods : 0;
  const unitTotalCost = item.finishedGoods > 0 ? totalCost / item.finishedGoods : 0;

  return {
    selfCost,
    materialCost: materialSelfCost,
    processingCost: processingSelfCost,
    printCost: printSelfCost,
    totalCost,
    unitSelfCost,
    unitTotalCost,
    materialPriceCost,
    processingPriceCost,
    printPriceCost,
    priceBeforeMultiplier,
  };
};