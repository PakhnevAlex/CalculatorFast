import { useState, useCallback, useEffect } from 'react';
import { CalculatorItemState } from '../types/calculator';
import { useCalculator } from '../store/CalculatorContext';
import { calcMaterialQtyFromSize } from '../utils/math';

const createDefaultMaterial = (materialId: string) => ({
  uniqueId: Math.random().toString(36).substring(2, 9),
  materialId,
  format: 'Свой размер',
  width: 1000,
  height: 1000,
  quantity: 1,
  operations: [],
});

const getDefaultPricingId = (pricingTypes: { id: string }[]) =>
  pricingTypes[0]?.id ? String(pricingTypes[0].id) : '';

export const useCalculatorItems = () => {
  const { materials, pricingTypes } = useCalculator();
  const [items, setItems] = useState<CalculatorItemState[]>(() => [
    {
      id: Math.random().toString(36).substring(2, 9),
      materials: [createDefaultMaterial(materials[0]?.id ? String(materials[0].id) : '')],
      finishedGoods: 1,
      pricingTypeId: getDefaultPricingId(pricingTypes),
    },
  ]);

  // Синхронизируем pricingTypeId, когда pricingTypes загрузились
  useEffect(() => {
    if (pricingTypes.length > 0) {
      setItems((prev) =>
        prev.map((item) => ({
          ...item,
          pricingTypeId: item.pricingTypeId || getDefaultPricingId(pricingTypes),
        }))
      );
    }
  }, [pricingTypes]);

  // Пересчёт расхода материала на основе размера и типа расчёта
  const recalcMaterialQuantity = useCallback((mat: { materialId: string; width: number; height: number }): number => {
    const material = materials.find((m) => String(m.id) === String(mat.materialId));
    const calcType = material?.calcType;
    if (calcType === 'area' || calcType === 'area_m2' || calcType === 'area_mm2' || calcType === 'perimeter') {
      return calcMaterialQtyFromSize(calcType, mat.width, mat.height);
    }
    return 0; // для штучных материалов оставляем 0 — пользователь вводит вручную
  }, [materials]);

  const updateItem = useCallback((id: string, updates: Partial<CalculatorItemState>) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        return { ...item, ...updates };
      })
    );
  }, []);

  const updateMaterial = useCallback((itemId: string, uniqueId: string, updates: Partial<{ materialId: string; format: string; width: number; height: number; quantity: number }>) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        const newMaterials = item.materials.map((mat) => {
          if (mat.uniqueId !== uniqueId) return mat;
          const updated = { ...mat, ...updates };
          // Если изменились размеры или материал — пересчитываем расход
          if (updates.width !== undefined || updates.height !== undefined || updates.materialId !== undefined) {
            const newQty = recalcMaterialQuantity(updated);
            if (newQty !== 0) updated.quantity = newQty;
          }
          return updated;
        });
        return { ...item, materials: newMaterials };
      })
    );
  }, [recalcMaterialQuantity]);

  const addMaterial = useCallback((itemId: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        return {
          ...item,
          materials: [...item.materials, createDefaultMaterial(materials[0]?.id ? String(materials[0].id) : '')],
        };
      })
    );
  }, [materials]);

  const removeMaterial = useCallback((itemId: string, uniqueId: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        return { ...item, materials: item.materials.filter((m) => m.uniqueId !== uniqueId) };
      })
    );
  }, []);

  const addItem = useCallback(() => {
    const newId = Math.random().toString(36).substring(2, 9);
    setItems((prev) => [
      ...prev,
      {
        id: newId,
        materials: [createDefaultMaterial(materials[0]?.id ? String(materials[0].id) : '')],
        finishedGoods: 1,
        pricingTypeId: getDefaultPricingId(pricingTypes),
      },
    ]);
  }, [materials, pricingTypes]);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const resetItems = useCallback(() => {
    setItems([
      {
        id: Math.random().toString(36).substring(2, 9),
        materials: [createDefaultMaterial(materials[0]?.id ? String(materials[0].id) : '')],
        finishedGoods: 1,
        pricingTypeId: getDefaultPricingId(pricingTypes),
      },
    ]);
  }, [materials, pricingTypes]);

  const addSpecItem = useCallback((specData: {
    materials: { materialId: string; format: string; width: number; height: number; quantity: number; operations: { type: 'print' | 'processing'; id: string }[] }[];
    finishedGoods: number;
    pricingTypeId: string;
  }) => {
    const newId = Math.random().toString(36).substring(2, 9);
    const specMaterials = specData.materials.map((sm) => ({
      uniqueId: Math.random().toString(36).substring(2, 9),
      materialId: sm.materialId,
      format: sm.format || 'Свой размер',
      width: sm.width || 1000,
      height: sm.height || 1000,
      quantity: sm.quantity || 1,
      operations: (sm.operations || []).map((op) => ({
        uniqueId: Math.random().toString(36).substring(2, 9),
        type: op.type,
        id: op.id,
        quantity: sm.quantity || 1,
      })),
    }));
    setItems((prev) => [
      ...prev,
      {
        id: newId,
        materials: specMaterials,
        finishedGoods: specData.finishedGoods || 1,
        pricingTypeId: specData.pricingTypeId || getDefaultPricingId(pricingTypes),
      },
    ]);
  }, [pricingTypes]);

  const addOperation = useCallback((itemId: string, materialUniqueId: string, materialQty: number, initialValue?: string) => {
    const [initType, initId] = initialValue ? initialValue.split('_') : ['processing', ''];
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        return {
          ...item,
          materials: item.materials.map((mat) => {
            if (mat.uniqueId !== materialUniqueId) return mat;
            return {
              ...mat,
              operations: [
                ...mat.operations,
                { uniqueId: Math.random().toString(), type: initType as 'print' | 'processing', id: initId, quantity: materialQty },
              ],
            };
          }),
        };
      })
    );
  }, []);

  const updateOperation = useCallback((itemId: string, materialUniqueId: string, opUniqueId: string, value: string) => {
    const [type, id] = value.split('_');
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        return {
          ...item,
          materials: item.materials.map((mat) => {
            if (mat.uniqueId !== materialUniqueId) return mat;
            return {
              ...mat,
              operations: mat.operations.map((op) =>
                op.uniqueId === opUniqueId ? { ...op, type: type as 'print' | 'processing', id } : op
              ),
            };
          }),
        };
      })
    );
  }, []);

  const updateOperationQuantity = useCallback((itemId: string, materialUniqueId: string, opUniqueId: string, quantity: number) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        return {
          ...item,
          materials: item.materials.map((mat) => {
            if (mat.uniqueId !== materialUniqueId) return mat;
            return {
              ...mat,
              operations: mat.operations.map((op) =>
                op.uniqueId === opUniqueId ? { ...op, quantity } : op
              ),
            };
          }),
        };
      })
    );
  }, []);

  const removeOperation = useCallback((itemId: string, materialUniqueId: string, opUniqueId: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        return {
          ...item,
          materials: item.materials.map((mat) => {
            if (mat.uniqueId !== materialUniqueId) return mat;
            return {
              ...mat,
              operations: mat.operations.filter((op) => op.uniqueId !== opUniqueId),
            };
          }),
        };
      })
    );
  }, []);

  return {
    items,
    updateItem,
    updateMaterial,
    addMaterial,
    removeMaterial,
    addItem,
    removeItem,
    resetItems,
    addSpecItem,
    addOperation,
    updateOperation,
    updateOperationQuantity,
    removeOperation,
  };
};