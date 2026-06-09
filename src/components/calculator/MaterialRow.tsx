import React from 'react';
import Select from 'react-select';
import { MaterialUsage } from '../../types/calculator';
import { Material, PrintMethod, ProcessingType } from '../../types/common';
import { MaterialSelect } from './MaterialSelect';
import { FormatSelect } from './FormatSelect';
import { OperationRow } from './OperationRow';
import { buildGroupedOperationOptions, selectStyles, selectTheme, menuPortalTarget } from './utils';
import { lookupPriceByTiers } from '../../utils/priceTiers';


interface MaterialRowProps {
  mat: MaterialUsage;
  materials: Material[];
  printMethods: PrintMethod[];
  processingTypes: ProcessingType[];
  formatList: { name: string; width: number; height: number }[];
  onUpdate: (uniqueId: string, updates: Partial<{ materialId: string; format: string; width: number; height: number; quantity: number }>) => void;
  onRemove: (uniqueId: string) => void;
  idx: number;
  onOperationSelect: (materialUniqueId: string, opUniqueId: string, value: string) => void;
  onOperationQuantity: (materialUniqueId: string, opUniqueId: string, qty: number) => void;
  onOperationRemove: (materialUniqueId: string, opUniqueId: string) => void;
  onAddOperation: (materialUniqueId: string, materialQty: number, initialValue?: string) => void;
}

export const MaterialRow: React.FC<MaterialRowProps> = ({ 
  mat, materials, printMethods, processingTypes, formatList,
  onUpdate, onRemove, idx,
  onOperationSelect, onOperationQuantity, onOperationRemove, onAddOperation,
}) => {
  const material = materials.find((m) => String(m.id) === String(mat.materialId));
  const unitLabel = material?.unit || 'ед.';
  const isPiece = material?.calcType === 'piece';
  const materialCost = material ? material.costPerUnit * mat.quantity : 0;
  const materialSelfCostPerUnit = material?.costPerUnit || 0;
  const materialPricePerUnit = material
    ? lookupPriceByTiers(material.priceTiers, mat.quantity) ?? material.costPerUnit
    : 0;
  const groupedOperationOptions = React.useMemo(() => buildGroupedOperationOptions(printMethods, processingTypes), [printMethods, processingTypes]);

  const getOpSelfCostPerUnit = (op: any): number => {
    if (op.type === 'print') {
      const p = printMethods.find(x => String(x.id) === String(op.id));
      return p ? Number(p.extraCostPerUnit) : 0;
    }
    const pr = processingTypes.find(x => String(x.id) === String(op.id));
    return pr ? Number(pr.cost) : 0;
  };

  const getOpPricePerUnit = (op: any): number => {
    if (op.type === 'print') {
      const p = printMethods.find(x => String(x.id) === String(op.id));
      return p ? (lookupPriceByTiers(p.priceTiers, op.quantity) ?? Number(p.extraCostPerUnit)) : 0;
    }
    const pr = processingTypes.find(x => String(x.id) === String(op.id));
    return pr ? (lookupPriceByTiers(pr.priceTiers, op.quantity) ?? Number(pr.cost)) : 0;
  };

  const handleMaterialChange = (selected: any) => {
    if (selected) onUpdate(mat.uniqueId, { materialId: selected.value });
  };

  const handleFormatChange = (selected: any) => {
    const val = selected?.value;
    const fmt = formatList.find((f) => f.name === val);
    if (fmt && (fmt.width > 0 || fmt.height > 0)) {
      onUpdate(mat.uniqueId, { format: val, width: fmt.width, height: fmt.height });
    } else if (val) {
      onUpdate(mat.uniqueId, { format: val });
    }
  };

  const handleWidthChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    onUpdate(mat.uniqueId, { width: Number(e.target.value) });

  const handleHeightChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    onUpdate(mat.uniqueId, { height: Number(e.target.value) });

  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    onUpdate(mat.uniqueId, { quantity: Number(e.target.value) });

  return (
    <div className={`flex gap-3 ${idx > 0 ? 'border-t border-gray-100 pt-2 mt-2' : ''}`}>
      {/* Кнопка удалить строку материала */}
      <div className="flex items-start pt-1.5">
        <button
          className="text-red-300 hover:text-red-500 text-xs"
          onClick={() => onRemove(mat.uniqueId)}
          title="Удалить материал"
        >
          ✕
        </button>
      </div>
      {/* Материал */}
      <div className="flex-1 min-w-0 pr-1">
        <MaterialSelect value={mat.materialId} materials={materials} onChange={handleMaterialChange} />
        {material && (
          <div className="text-[9px] text-gray-400 mt-0.5 flex items-center gap-1">
            <span>Себ-ть: {materialSelfCostPerUnit} ₽/{unitLabel}</span>
            {materialPricePerUnit !== materialSelfCostPerUnit ? (
              <span>· Цена: <strong className="text-indigo-500">{materialPricePerUnit.toFixed(2)} ₽</strong></span>
            ) : null}
          </div>
        )}
        {!material && (
          <span className="text-[9px] text-gray-300 mt-0.5 block">
            <button className="hover:text-red-500" onClick={() => onRemove(mat.uniqueId)}>✕ удалить</button>
          </span>
        )}
      </div>
      {/* Размер + Расход */}
      <div className="flex-1 min-w-0 pr-1">
        <FormatSelect value={mat.format} formats={formatList} onChange={handleFormatChange} placeholder="-- Свой размер --" />
        <div className="flex items-center gap-1 mt-1">
          <div className="flex items-center gap-0.5 flex-1 min-w-0">
            <input type="number" min="0" className="border border-gray-200 rounded px-1 text-[10px] bg-white text-center h-7 flex-1 min-w-0" value={mat.width || ''} onChange={handleWidthChange} placeholder="Ш" />
            <span className="text-gray-300 text-[9px] shrink-0">×</span>
            <input type="number" min="0" className="border border-gray-200 rounded px-1 text-[10px] bg-white text-center h-7 flex-1 min-w-0" value={mat.height || ''} onChange={handleHeightChange} placeholder="В" />
            <span className="text-[8px] text-gray-400 shrink-0">мм</span>
          </div>
          <div className="flex items-center gap-0.5 shrink-0">
            <input type="number" min="0" step="any" className={`border border-gray-200 rounded px-1 text-[10px] bg-white text-center h-7 w-14 ${!isPiece && material ? 'text-indigo-700 font-medium' : ''}`} value={mat.quantity} onChange={handleQuantityChange} />
            <span className="text-[9px] text-gray-400">{unitLabel}</span>
          </div>
        </div>
      </div>
      {/* Разделитель */}
      <div className="w-px bg-gray-200 shrink-0"></div>
      {/* Техпроцесс для этого материала */}
      <div className="flex-1 min-w-0">
        {mat.operations.length === 0 ? (
          <Select
            className="text-xs"
            classNamePrefix="react-select"
            options={groupedOperationOptions}
            value={null}
            onChange={(selected: any) => {
              if (selected?.value) {
                onAddOperation(mat.uniqueId, mat.quantity, selected.value);
              }
            }}
            placeholder="-- Выберите операцию --"
            isClearable
            isSearchable
            noOptionsMessage={() => 'Ничего не найдено'}
            theme={selectTheme}
            styles={selectStyles}
            menuPortalTarget={menuPortalTarget}
          />
        ) : (
          <div className="flex flex-col gap-0.5">
            {mat.operations.map(op => (
              <OperationRow
                key={op.uniqueId}
                op={op}
                printMethods={printMethods}
                processingTypes={processingTypes}
                groupedOptions={groupedOperationOptions}
                onSelect={(opUniqueId, value) => onOperationSelect(mat.uniqueId, opUniqueId, value)}
                onQuantityChange={(opUniqueId, qty) => onOperationQuantity(mat.uniqueId, opUniqueId, qty)}
                onRemove={(opUniqueId) => onOperationRemove(mat.uniqueId, opUniqueId)}
                selfCostPerUnit={getOpSelfCostPerUnit(op)}
                pricePerUnit={getOpPricePerUnit(op)}
              />
            ))}
            <span
              className="text-[10px] text-indigo-600 font-medium hover:text-indigo-800 mt-0.5 cursor-pointer self-start"
              onClick={() => onAddOperation(mat.uniqueId, mat.quantity)}
            >
              <span className="text-sm leading-none">+</span> Операция
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
