import React from 'react';
import { CalculatorItemState } from '../../types/calculator';
import { MaterialRow } from './MaterialRow';
import { buildGroupedOperationOptions } from './utils';

interface DesktopRowProps {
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
    updateItem: (id: string, updates: Partial<CalculatorItemState>) => void;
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

export const DesktopRow: React.FC<DesktopRowProps> = ({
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
    const localTotalCost = calcTotalCost;
    const localUnitTotalCost = unitTotalCost;

    return (
        <React.Fragment>
            <tr className="align-top border-b border-gray-200 group">
                <td className="p-2 pl-3 border-b-0 align-top">
                    <div className="flex flex-col">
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
                        <span className="text-[10px] text-indigo-600 font-medium hover:text-indigo-800 mt-0.5 cursor-pointer self-start" onClick={() => addMaterial(item.id)}>
                            <span className="text-sm leading-none">+</span> Материал
                        </span>
                    </div>
                </td>
            </tr>
            {/* Нижняя плашка */}
            <tr className="border-b border-gray-200">
                <td className="px-3 pb-2 pt-0.5">
                    <div className="flex flex-wrap items-center justify-between bg-gray-50/80 border border-gray-200 px-3 py-2 rounded-md gap-2">
                        {/* Готовые изделия и Наценка */}
                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1.5">
                                <span className="text-[9px] text-gray-500 uppercase tracking-wider font-medium">Изделий, шт</span>
                                <input
                                    type="number"
                                    min="1"
                                    step="1"
                                    className="border border-gray-200 rounded px-1.5 text-[11px] bg-white text-center h-7 w-16"
                                    value={item.finishedGoods}
                                    onChange={handleFinishedGoodsChange}
                                />
                            </div>
                            <div className="flex items-center gap-1.5">
                                <span className="text-[9px] text-gray-500 uppercase tracking-wider font-medium">Наценка</span>
                                <select
                                    className="border border-gray-300 rounded px-1.5 py-0.5 text-[10px] bg-white"
                                    value={item.pricingTypeId}
                                    onChange={handlePricingChange}
                                >
                                    {pricingTypes.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                </select>
                            </div>
                        </div>

                        {/* Итоги — мини-таблица структуры */}
                        <div className="text-[9px]">
                            <table className="w-auto">
                                <thead>
                                    <tr className="text-[7px] text-gray-400 uppercase font-bold tracking-wider">
                                        <th className="text-left pr-3"></th>
                                        <th className="text-right pr-3">Мат-лы</th>
                                        <th className="text-right pr-3">Печать</th>
                                        <th className="text-right pr-3">Обр-ка</th>
                                        <th className="text-right pr-3">Итого</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td className="text-gray-400 font-medium pr-3 uppercase tracking-wider">Себ-ть</td>
                                        <td className="text-right text-gray-600 pr-3">{materialCost.toFixed(2)}</td>
                                        <td className="text-right text-gray-600 pr-3">{printCost.toFixed(2)}</td>
                                        <td className="text-right text-gray-600 pr-3">{processingCost.toFixed(2)}</td>
                                        <td className="text-right font-bold text-gray-700 pr-3">{fullSelfCost.toFixed(2)}</td>
                                    </tr>
                                    <tr>
                                        <td className="text-indigo-500 font-medium pr-3 uppercase tracking-wider">Цена</td>
                                        <td className="text-right text-indigo-600 pr-3">{materialPriceCost.toFixed(2)}</td>
                                        <td className="text-right text-indigo-600 pr-3">{printPriceCost.toFixed(2)}</td>
                                        <td className="text-right text-indigo-600 pr-3">{processingPriceCost.toFixed(2)}</td>
                                        <td className="text-right font-bold text-indigo-700 pr-3">{localTotalCost.toFixed(2)}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        {/* Крупные итоги */}
                        <div className="flex items-center gap-4 text-xs">
                            <div className="flex flex-col text-right">
                                <span className="uppercase text-[8px] text-indigo-500 font-bold tracking-wider">Итого цена</span>
                                <span className="font-bold text-indigo-700 text-sm">{localTotalCost.toFixed(2)} ₽</span>
                            </div>
                            <div className="w-px h-7 bg-gray-300"></div>
                            <div className="flex flex-col text-right">
                                <span className="uppercase text-[8px] text-indigo-400 font-bold tracking-wider">Цена за шт</span>
                                <span className="font-bold text-indigo-600 text-sm">{localUnitTotalCost.toFixed(2)} ₽</span>
                            </div>
                            <div className="w-px h-7 bg-gray-300"></div>
                            <div className="flex flex-col text-right">
                                <span className="uppercase text-[8px] text-emerald-500 font-bold tracking-wider">Маржа</span>
                                <span className="font-extrabold text-emerald-600 text-sm">{(localTotalCost - fullSelfCost).toFixed(2)} ₽</span>
                            </div>
                        </div>
                    </div>
                </td>
            </tr>
        </React.Fragment>
    );
};
