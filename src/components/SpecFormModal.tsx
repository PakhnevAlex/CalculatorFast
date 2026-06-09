import React, { useState, useMemo, useEffect } from 'react';
import Select from 'react-select';
import { SpecMaterial } from '../types/common';
import { useCalculator } from '../store/CalculatorContext';
import { MaterialSelect } from './calculator/MaterialSelect';
import { buildGroupedOperationOptions, selectStyles, selectTheme, menuPortalTarget } from './calculator/utils';

interface SpecFormModalProps {
  spec: any;
  onSave: (data: { name: string; materials: SpecMaterial[]; pricingTypeId: string; finishedGoods: number }) => void;
  onClose: () => void;
}

const emptyMaterial = (): SpecMaterial => ({
  materialId: '',
  format: 'Свой размер',
  width: 1000,
  height: 1000,
  quantity: 1,
  operations: [],
});

export const SpecFormModal: React.FC<SpecFormModalProps> = ({ spec, onSave, onClose }) => {
  const { materials, pricingTypes, printMethods, processingTypes } = useCalculator();
  const groupedOptions: any = useMemo(() => buildGroupedOperationOptions(printMethods, processingTypes), [printMethods, processingTypes]);
  const [name, setName] = useState(spec?.name || '');
  const [specMaterials, setSpecMaterials] = useState<SpecMaterial[]>(spec?.materials?.length ? spec.materials : [emptyMaterial()]);
  const [pricingTypeId, setPricingTypeId] = useState(spec?.pricingTypeId || (pricingTypes[0]?.id ? String(pricingTypes[0].id) : ''));
  const [finishedGoods, setFinishedGoods] = useState(spec?.finishedGoods || 1);

  useEffect(() => {
    if (specMaterials.length === 0) {
      setSpecMaterials([emptyMaterial()]);
    }
  }, [specMaterials.length]);

  const updateMaterial = (idx: number, updates: Partial<SpecMaterial>) => {
    setSpecMaterials((prev) =>
      prev.map((m, i) => (i === idx ? { ...m, ...updates } : m))
    );
  };

  const addMaterial = () => setSpecMaterials((prev) => [...prev, emptyMaterial()]);
  const removeMaterial = (idx: number) =>
    setSpecMaterials((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));

  const addOperation = (matIdx: number) => {
    setSpecMaterials((prev) =>
      prev.map((m, i) =>
        i === matIdx
          ? { ...m, operations: [...m.operations, { type: 'processing' as const, id: '' }] }
          : m
      )
    );
  };

  const updateOperation = (matIdx: number, opIdx: number, value: string) => {
    const [type, id] = value.split('_');
    setSpecMaterials((prev) =>
      prev.map((m, i) =>
        i === matIdx
          ? {
              ...m,
              operations: m.operations.map((op, j) =>
                j === opIdx ? { ...op, type: type as 'print' | 'processing', id } : op
              ),
            }
          : m
      )
    );
  };

  const removeOperation = (matIdx: number, opIdx: number) => {
    setSpecMaterials((prev) =>
      prev.map((m, i) =>
        i === matIdx
          ? { ...m, operations: m.operations.filter((_, j) => j !== opIdx) }
          : m
      )
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({ name: name.trim(), materials: specMaterials, pricingTypeId, finishedGoods });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30" onClick={onClose}>
      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Заголовок */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <h2 className="text-sm font-semibold text-gray-800">
            {spec ? 'Редактировать спецификацию' : 'Новая спецификация'}
          </h2>
          <button className="text-gray-400 hover:text-gray-600 text-lg leading-none" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1">
          {/* Название */}
          <div className="px-5 py-3 border-b border-gray-100">
            <label className="block text-[10px] uppercase text-gray-500 font-semibold tracking-wider mb-1">Название</label>
            <input
              type="text"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Например: Баннер 2х3 с люверсами"
              autoFocus
            />
          </div>

          {/* Параметры */}
          <div className="px-5 py-3 border-b border-gray-100 flex items-center gap-4">
            <div>
              <label className="block text-[10px] uppercase text-gray-500 font-semibold tracking-wider mb-1">Изделий, шт</label>
              <input
                type="number"
                min="1"
                className="border border-gray-300 rounded px-2 py-1.5 text-xs w-16 text-center"
                value={finishedGoods}
                onChange={(e) => setFinishedGoods(Number(e.target.value))}
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase text-gray-500 font-semibold tracking-wider mb-1">Тип цены</label>
              <select
                className="border border-gray-300 rounded px-2 py-1.5 text-xs bg-white"
                value={pricingTypeId}
                onChange={(e) => setPricingTypeId(e.target.value)}
              >
                {pricingTypes.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Материалы */}
          <div className="flex-1 overflow-y-auto px-5 py-3" style={{ maxHeight: '50vh' }}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] uppercase text-gray-500 font-semibold tracking-wider">Материалы</span>
              <button
                type="button"
                className="text-[10px] text-indigo-600 hover:text-indigo-800"
                onClick={addMaterial}
              >
                + Добавить
              </button>
            </div>

            {specMaterials.map((sm, idx) => (
              <div key={idx} className="mb-3 pb-3 border-b border-gray-100 last:border-0">
                <div className="flex gap-2 items-start">
                  <div className="flex-1 min-w-0">
                    <MaterialSelect
                      value={sm.materialId}
                      materials={materials}
                      onChange={(selected: any) => {
                        if (selected) updateMaterial(idx, { materialId: selected.value });
                      }}
                    />
                  </div>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min="0"
                      className="border border-gray-300 rounded px-1.5 py-1.5 text-xs w-14 text-center"
                      value={sm.width || ''}
                      onChange={(e) => updateMaterial(idx, { width: Number(e.target.value) })}
                      placeholder="Ш"
                    />
                    <span className="text-gray-400 text-[9px]">×</span>
                    <input
                      type="number"
                      min="0"
                      className="border border-gray-300 rounded px-1.5 py-1.5 text-xs w-14 text-center"
                      value={sm.height || ''}
                      onChange={(e) => updateMaterial(idx, { height: Number(e.target.value) })}
                      placeholder="В"
                    />
                    <input
                      type="number"
                      min="0"
                      step="any"
                      className="border border-gray-300 rounded px-1.5 py-1.5 text-xs w-14 text-center"
                      value={sm.quantity}
                      onChange={(e) => updateMaterial(idx, { quantity: Number(e.target.value) })}
                      placeholder="Кол-во"
                    />
                  </div>
                  {specMaterials.length > 1 && (
                    <button
                      type="button"
                      className="text-red-300 hover:text-red-500 text-xs pt-2"
                      onClick={() => removeMaterial(idx)}
                    >
                      ✕
                    </button>
                  )}
                </div>

                {/* Операции для материала */}
                <div className="mt-2 pl-2 flex flex-col gap-1">
                  {sm.operations.map((op, opIdx) => (
                    <div key={opIdx} className="flex items-center gap-1">
                      <div className="flex-1 min-w-0">
                        <Select
                          className="text-xs"
                          classNamePrefix="react-select"
                          options={groupedOptions}
                          value={
                            op.id
                              ? groupedOptions
                                  .flatMap((g) => g.options)
                                  .find((o) => o.value === `${op.type}_${op.id}`)
                              : null
                          }
                          onChange={(selected: any) => {
                            if (selected?.value) {
                              updateOperation(idx, opIdx, selected.value);
                            }
                          }}
                          placeholder="-- Выберите операцию --"
                          isSearchable
                          noOptionsMessage={() => 'Ничего не найдено'}
                          theme={selectTheme}
                          styles={selectStyles}
                          menuPortalTarget={menuPortalTarget}
                        />
                      </div>
                      <button
                        type="button"
                        className="text-red-300 hover:text-red-500 text-[10px] shrink-0"
                        onClick={() => removeOperation(idx, opIdx)}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="self-start text-[10px] text-indigo-600 font-medium hover:text-indigo-800"
                    onClick={() => addOperation(idx)}
                  >
                    + Операция
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Кнопки */}
          <div className="px-5 py-4 border-t border-gray-200 flex justify-end gap-2">
            <button
              type="button"
              className="px-4 py-2 text-xs text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              onClick={onClose}
            >
              Отмена
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
              disabled={!name.trim()}
            >
              {spec ? 'Сохранить' : 'Создать'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
