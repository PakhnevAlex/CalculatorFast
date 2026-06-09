// Функция для пересчёта расхода материала на основе размера и типа расчёта
export const calcMaterialQtyFromSize = (
  calcType: string | undefined,
  w: number,
  h: number
): number => {
  if (calcType === 'area' || calcType === 'area_m2') return (w * h) / 1000000; // м²
  if (calcType === 'area_mm2') return w * h; // мм²
  if (calcType === 'perimeter') return (w + h) * 2 / 1000; // пог. м
  return 0; // для штучных материалов расход не рассчитывается автоматически
};

export const roundUp = (value: number): number => Math.ceil(value);