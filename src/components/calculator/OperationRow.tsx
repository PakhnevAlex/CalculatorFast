import React from 'react';
import Select from 'react-select';
import { PrintMethod, ProcessingType } from '../../types/common';
import { selectStyles, selectTheme, menuPortalTarget } from './utils';

interface OperationRowProps {
    op: any;
    printMethods: PrintMethod[];
    processingTypes: ProcessingType[];
    groupedOptions: any[];
    onSelect: (uniqueId: string, value: string) => void;
    onQuantityChange: (uniqueId: string, qty: number) => void;
    onRemove: (uniqueId: string) => void;
    pricePerUnit?: number;        // цена за единицу по градации
    selfCostPerUnit?: number;     // себестоимость за единицу
}

export const OperationRow: React.FC<OperationRowProps> = ({
    op,
    printMethods,
    processingTypes,
    groupedOptions,
    onSelect,
    onQuantityChange,
    onRemove,
    pricePerUnit,
    selfCostPerUnit,
}) => {
    const isPrint = op.type === 'print';
    let unitName = 'шт';
    let opCost = 0;
    if (isPrint) {
        const p = printMethods.find(p => String(p.id) === String(op.id));
        if (p) {
            opCost = Number(p.extraCostPerUnit) || 0;
            unitName = p.calcType === 'area' ? 'м2' : 'шт';
        }
    } else {
        const p = processingTypes.find(p => String(p.id) === String(op.id));
        if (p) {
            opCost = Number(p.cost) || 0;
            unitName = p.unit || 'шт';
        }
    }
    const individualCost = opCost * op.quantity;
    const currentValue = op.id ? { value: `${op.type}_${op.id}`, label: '' } : null;
    if (currentValue) {
        for (const group of groupedOptions) {
            const found = group.options.find((opt: any) => opt.value === currentValue.value);
            if (found) {
                currentValue.label = found.label;
                break;
            }
        }
    }

    const handleChange = (selected: any) => {
        if (selected && selected.value) {
            onSelect(op.uniqueId, selected.value);
        } else {
            onSelect(op.uniqueId, '');
        }
    };

    return (
        <div className="flex gap-1.5 items-start">
            <div className="flex-1 flex flex-col gap-0.5">
                <Select
                    className="text-xs"
                    classNamePrefix="react-select"
                    options={groupedOptions}
                    value={currentValue}
                    onChange={handleChange}
                    placeholder="-- Выберите операцию --"
                    isSearchable
                    noOptionsMessage={() => 'Ничего не найдено'}
                    theme={selectTheme}
                    styles={selectStyles}
                    menuPortalTarget={menuPortalTarget}
                />
                <span className="text-gray-500 text-[9px] pl-1">
                  Себ-ть ед.: {selfCostPerUnit !== undefined ? selfCostPerUnit.toFixed(2) : opCost.toFixed(2)} ₽
                  {pricePerUnit !== undefined && pricePerUnit !== (selfCostPerUnit ?? opCost) ? (
                    <> · Цена: <strong className="text-indigo-600">{pricePerUnit.toFixed(2)} ₽</strong></>
                  ) : null}
                </span>
            </div>
            <div className="flex items-center gap-0.5 shrink-0 self-start pt-0.5">
                <input
                    type="number"
                    step="any"
                    className="border border-gray-200 rounded px-1 text-[10px] bg-white text-center h-7 w-16"
                    value={Number(op.quantity.toFixed(4))}
                    onChange={(e) => onQuantityChange(op.uniqueId, Number(e.target.value))}
                />
                <span className="text-gray-400 text-[9px] w-5">{unitName}</span>
                <button className="text-gray-300 hover:text-red-500 text-[10px] ml-0.5" onClick={() => onRemove(op.uniqueId)}>✕</button>
            </div>
        </div>
    );
};