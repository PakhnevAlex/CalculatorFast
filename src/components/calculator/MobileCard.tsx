import React from 'react';
import { CalculatorItemState } from '../../types/calculator';
import { MaterialRow } from './MaterialRow';
import { buildGroupedOperationOptions } from './utils';

interface MobileCardProps {
    item: CalculatorItemState;
    formatList: { name: string; width: number; height: number }[];
    materials: any[];
    printMethods: any[];
    processingTypes: any[];
    pricingTypes: any[];
    materialCost: number;
    printCost: number;
    processingCost: number;
    fullSelfCost: number;
    calcTotalCost: number;
    unitSelfCost: number;
    unitTotalCost: number;
    materialPriceCost: number;
    printPriceCost: number;
    processingPriceCost: number;
    addOperation: (itemId: string, materialUniqueId: string, materialQty: number, initialValue?: string) => void;
    removeItem: (id: string) => void;
    updateMaterial: (itemId: string, uniqueId: string, updates: any) => void;
    addMaterial: (itemId: string) => void;
    removeMaterial: (itemId: string, uniqueId: string) => void;
    handleFinishedGoodsChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    handlePricingChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
    handleOperationSelect: (materialUniqueId: string, opUniqueId: string, value: string) => void;
    handleOperationQuantity: (materialUniqueId: string, opUniqueId: string, qty: number) => void;
    handleOperationRemove: (materialUniqueId: string, opUniqueId: string) => void;
}

export const MobileCard: React.FC<MobileCardProps> = ({
    item,
    formatList,
    materials,
    printMethods,
    processingTypes,
    pricingTypes,
    materialCost,
    printCost,
    processingCost,
    fullSelfCost,
    calcTotalCost,
    unitSelfCost,
    unitTotalCost,
    materialPriceCost,
    printPriceCost,
    processingPriceCost,
    addOperation,
    removeItem,
    updateMaterial,
    addMaterial,
    removeMaterial,
    handleFinishedGoodsChange,
    handlePricingChange,
    handleOperationSelect,
    handleOperationQuantity,
    handleOperationRemove,
}) => {
    const groupedOperationOptions = React.useMemo(() => buildGroupedOperationOptions(printMethods, processingTypes), [printMethods, processingTypes]);

    return (
        <div className="border rounded-xl p-4 mb-4 bg-white shadow-sm">
            <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] uppercase text-gray-400 font-bold tracking-wider">Позиция</span>
                <button onClick={() => removeItem(item.id)} className="text-gray-400 hover:text-red-500 text-lg" title="Удалить позицию">✕</button>
            </div>

            <div className="space-y-4">
                {/* Материалы */}
                <div>
                    <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] uppercase text-gray-500 font-semibold tracking-wider">Материалы</span>
                        <button className="text-xs text-indigo-600 hover:underline" onClick={() => addMaterial(item.id)}>+ Добавить</button>
                    </div>
                    <div className="space-y-3">
                        {item.materials.map((mat, idx) => (
                            <MaterialRow
                                key={mat.uniqueId}
                                mat={mat}
                                materials={materials}
                                printMethods={printMethods}
                                processingTypes={processingTypes}
                                formatList={formatList}
                                onUpdate={(uniqueId, updates) => updateMaterial(item.id, uniqueId, updates)}
                                onRemove={(uniqueId) => {
                                    if (item.materials.length > 1) {
                                        removeMaterial(item.id, uniqueId);
                                    } else {
                                        removeItem(item.id);
                                    }
                                }}
                                idx={idx}
                                onOperationSelect={(materialUniqueId, opUniqueId, value) => {
                                    handleOperationSelect(materialUniqueId, opUniqueId, value);
                                }}
                                onOperationQuantity={(materialUniqueId, opUniqueId, qty) => {
                                    handleOperationQuantity(materialUniqueId, opUniqueId, qty);
                                }}
                                onOperationRemove={(materialUniqueId, opUniqueId) => {
                                    handleOperationRemove(materialUniqueId, opUniqueId);
                                }}
                                onAddOperation={(materialUniqueId, materialQty, initialValue) => {
                                    addOperation(item.id, materialUniqueId, materialQty, initialValue);
                                }}
                            />
                        ))}
                    </div>
                </div>

                {/* Готовые изделия */}
                <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase text-gray-500 font-semibold tracking-wider">Готовых изделий, шт</span>
                    <input type="number" min="1" step="1" value={item.finishedGoods} onChange={handleFinishedGoodsChange} className="border rounded px-2 py-1 text-xs w-20 text-right" />
                </div>

                {/* Наценка */}
                <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase text-gray-500 font-semibold tracking-wider">Наценка</span>
                    <select className="border rounded px-2 py-1 text-xs" value={item.pricingTypeId} onChange={handlePricingChange}>
                        {pricingTypes.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                </div>

                {/* Структура себестоимости и цены */}
                <div className="border-t pt-2 space-y-1.5">
                    <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Себестоимость</div>
                    <div className="flex justify-between text-xs"><span>Материалы:</span><span className="font-medium">{materialCost.toFixed(2)} ₽</span></div>
                    <div className="flex justify-between text-xs"><span>Печать:</span><span className="font-medium">{printCost.toFixed(2)} ₽</span></div>
                    <div className="flex justify-between text-xs"><span>Обработка:</span><span className="font-medium">{processingCost.toFixed(2)} ₽</span></div>

                    <div className="pt-2 text-[10px] font-semibold text-indigo-500 uppercase tracking-wider">Цена (с градациями по объёму)</div>
                    <div className="flex justify-between text-xs"><span>Материалы:</span><span className="font-medium text-indigo-600">{materialPriceCost.toFixed(2)} ₽</span></div>
                    <div className="flex justify-between text-xs"><span>Печать:</span><span className="font-medium text-indigo-600">{printPriceCost.toFixed(2)} ₽</span></div>
                    <div className="flex justify-between text-xs"><span>Обработка:</span><span className="font-medium text-indigo-600">{processingPriceCost.toFixed(2)} ₽</span></div>

                    <div className="flex justify-between text-xs pt-1 border-t border-dashed"><span>Себестоимость 1 шт:</span><span className="font-bold">{unitSelfCost.toFixed(2)} ₽</span></div>
                    <div className="flex justify-between text-xs"><span>Цена 1 шт:</span><span className="font-bold text-indigo-700">{unitTotalCost.toFixed(2)} ₽</span></div>
                    <div className="flex justify-between text-xs"><span>Итого:</span><span className="font-bold text-gray-900">{calcTotalCost.toFixed(2)} ₽</span></div>
                </div>
            </div>
        </div>
    );
};