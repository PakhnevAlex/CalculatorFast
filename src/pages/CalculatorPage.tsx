import React, { useState, useEffect } from 'react';
import { Settings } from 'lucide-react';
import { useCalculator } from '../store/CalculatorContext';
import { useCalculatorItems } from '../hooks/useCalculatorItems';
import { useSpecifications } from '../hooks/useSpecifications';
import { calculateItemDetails } from '../utils/calcDetails';
import { formatTotalRounded } from '../utils/format';
import { CalculatorRow } from '../components/calculator/CalculatorRow';
import { SpecificationModal } from '../components/calculator/SpecificationModal';

interface CalculatorPageProps {
  onNavigate: (page: 'calc' | 'settings') => void;
}
export const CalculatorPage: React.FC<CalculatorPageProps> = ({ onNavigate }) => {
  const { materials, printMethods, processingTypes, pricingTypes, formats, refreshData } = useCalculator();
  const { specifications, refresh: refreshSpecs } = useSpecifications();
  const {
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
  } = useCalculatorItems();

  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);
  const [specModalOpen, setSpecModalOpen] = useState(false);
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const totalSelf = items.reduce(
    (sum, item) => sum + calculateItemDetails(item, materials, printMethods, processingTypes, pricingTypes).selfCost,
    0
  );
  const totalPrice = items.reduce(
    (sum, item) => sum + calculateItemDetails(item, materials, printMethods, processingTypes, pricingTypes).totalCost,
    0
  );

  const formatList = [{ name: 'Свой размер', width: 0, height: 0 }, ...formats];

  const renderTotals = () => (
    <div className="flex flex-wrap items-center justify-between gap-4 border-t mt-4 pt-4">
      <div className="flex gap-2">
        <button onClick={addItem} className="bg-white border border-gray-200 hover:border-indigo-500 hover:text-indigo-600 transition-colors text-gray-600 px-4 py-2 rounded shadow-sm text-sm font-medium">+ Добавить позицию</button>
        <button
          className="bg-white border border-gray-200 hover:border-indigo-500 hover:text-indigo-600 transition-colors text-gray-600 px-4 py-2 rounded shadow-sm text-sm font-medium"
          onClick={() => setSpecModalOpen(true)}
        >
          📋 Спецификация
        </button>
        <button
          className="bg-white border border-gray-200 hover:border-indigo-500 hover:text-indigo-600 transition-colors text-gray-600 p-2 rounded shadow-sm"
          onClick={() => onNavigate('settings')}
          title="Настройки"
        >
          <Settings size={18} />
        </button>
        <button onClick={resetItems} className="bg-white border border-gray-300 hover:border-red-400 hover:text-red-600 transition-colors text-gray-600 px-4 py-2 rounded shadow-sm text-sm font-medium">Сбросить всё</button>
      </div>
      <div className="flex flex-wrap gap-6 items-center">
        <div className="text-gray-500 text-sm flex flex-col items-end">
          <span>Общая себестоимость:</span>
          <span className="font-bold text-gray-800 text-lg">{formatTotalRounded(totalSelf)}</span>
        </div>
        <div className="text-2xl font-extrabold text-indigo-700 bg-indigo-50 px-6 py-3 rounded-lg">
          Итого: {formatTotalRounded(totalPrice)}
        </div>
      </div>
    </div>
  );

  const handleSelectSpec = (spec: any) => {
    addSpecItem({
      materials: spec.materials,
      finishedGoods: spec.finishedGoods || 1,
      pricingTypeId: spec.pricingTypeId || (pricingTypes[0]?.id ? String(pricingTypes[0].id) : ''),
    });
  };

  return (
    <div className="p-4 bg-white shadow-lg rounded-xl w-full mt-4 text-xs font-sans">
      {isMobile ? (
        <div className="space-y-4">
          {items.map((item) => (
            <CalculatorRow
              key={item.id}
              item={item}
              formatList={formatList}
              updateItem={updateItem}
              updateMaterial={updateMaterial}
              addMaterial={addMaterial}
              removeMaterial={removeMaterial}
              updateOperation={updateOperation}
              updateOperationQuantity={updateOperationQuantity}
              removeOperation={removeOperation}
              addOperation={addOperation}
              removeItem={removeItem}
              cardMode={true}
            />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto pb-2">
          <table className="w-full text-left border-collapse min-w-[900px]">
          <thead>
            <tr className="border-b uppercase text-[9px] text-gray-500 font-bold tracking-wider">
              <th className="p-2 pl-3">
                <div className="flex gap-4">
                  <span className="w-[180px]">Материал</span>
                  <span className="w-[200px]">Размер</span>
                  <span className="flex-1">Обработка</span>
                </div>
              </th>
            </tr>
          </thead>
            {items.map((item) => (
              <CalculatorRow
                key={item.id}
                item={item}
                formatList={formatList}
                updateItem={updateItem}
                updateMaterial={updateMaterial}
                addMaterial={addMaterial}
                removeMaterial={removeMaterial}
                updateOperation={updateOperation}
                updateOperationQuantity={updateOperationQuantity}
                removeOperation={removeOperation}
                addOperation={addOperation}
                removeItem={removeItem}
                cardMode={false}
              />
            ))}
          </table>
        </div>
      )}
      {renderTotals()}

      <SpecificationModal
        specifications={specifications}
        open={specModalOpen}
        onClose={() => setSpecModalOpen(false)}
        onSelect={handleSelectSpec}
      />
    </div>
  );
};