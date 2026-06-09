// Форматирование цены (два знака после запятой, рубли)
export const formatPrice = (value: number): string => {
  return value.toFixed(2) + ' ₽';
};

// Форматирование площади (4 знака после запятой + м²)
export const formatArea = (width: number, height: number): string => {
  const area = (width * height) / 1000000;
  return area.toFixed(4) + ' м²';
};

// Форматирование количества материала (с дробной частью, если нужно)
export const formatQuantity = (value: number): string => {
  return value.toFixed(4);
};

// Процентное округление вверх (для итогов)
export const formatTotalRounded = (value: number): string => {
  return Math.ceil(value).toString() + ' ₽';
};