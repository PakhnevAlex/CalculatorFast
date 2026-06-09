import React, { useState } from 'react';
import { Pencil, Trash2, Plus, X } from 'lucide-react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Table, TableHead, TableBody, TableRow, TableCell } from './ui/Table';

const canHavePriceTiers = (title: string) =>
  title === 'Материалы' || title === 'Виды обработки' || title === 'Методы печати';

const PriceTiersBlock: React.FC<{
  tiers: { minVolume: number; price: number }[];
  onChange: (tiers: { minVolume: number; price: number }[]) => void;
}> = ({ tiers, onChange }) => {
  const addTier = () => {
    const last = tiers[tiers.length - 1];
    const nextMin = last ? last.minVolume + 1 : 0;
    onChange([...tiers, { minVolume: nextMin, price: 0 }]);
  };

  const removeTier = (idx: number) => {
    if (tiers.length > 1) {
      onChange(tiers.filter((_, i) => i !== idx));
    }
  };

  const updateTier = (idx: number, field: 'minVolume' | 'price', value: number) => {
    onChange(
      tiers.map((t, i) => (i === idx ? { ...t, [field]: value } : t))
    );
  };

  return (
    <div className="border-t border-gray-100 pt-4 mt-2">
      <div className="flex items-center justify-between mb-2">
        <label className="block text-xs text-gray-500 font-medium">
          Ценовые градации (от объёма)
        </label>
        <button
          type="button"
          className="text-[10px] text-indigo-600 hover:text-indigo-800"
          onClick={addTier}
        >
          + Добавить уровень
        </button>
      </div>
      {tiers.map((tier, idx) => (
        <div key={idx} className="flex items-center gap-2 mb-1.5">
          <span className="text-[10px] text-gray-400 w-4">{idx + 1}.</span>
          <span className="text-[10px] text-gray-500">от</span>
          <input
            type="number"
            min="0"
            className="border border-gray-200 rounded px-1.5 py-1 text-xs w-16 text-center"
            value={tier.minVolume}
            onChange={(e) => updateTier(idx, 'minVolume', Number(e.target.value))}
          />
          <span className="text-[10px] text-gray-500">цена</span>
          <input
            type="number"
            min="0"
            step="any"
            className="border border-gray-200 rounded px-1.5 py-1 text-xs w-20 text-center"
            value={tier.price}
            onChange={(e) => updateTier(idx, 'price', Number(e.target.value))}
          />
          {tiers.length > 1 && (
            <button
              type="button"
              className="text-red-300 hover:text-red-500 text-xs"
              onClick={() => removeTier(idx)}
            >
              ✕
            </button>
          )}
        </div>
      ))}
      <p className="text-[9px] text-gray-400 mt-1">
        Цена за единицу измерения материала/обработки при объёме от указанного.
      </p>
    </div>
  );
};

interface Props {
  title: string;
  data: any[];
  columns: { key: string; label: string }[];
  onAddItem: (data: any) => void;
  onEditItem: (id: string, data: any) => void;
  onDeleteItem: (id: string) => void;
  searchTerm: string;
  onSearchChange: (term: string) => void;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalItems: number;
  extraButton?: React.ReactNode;
  hideAddButton?: boolean;
}

export const DictionaryTable: React.FC<Props> = ({
  title,
  data,
  columns,
  onAddItem,
  onEditItem,
  onDeleteItem,
  searchTerm,
  onSearchChange,
  currentPage,
  totalPages,
  onPageChange,
  totalItems,
  extraButton,
  hideAddButton,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [formData, setFormData] = useState<any>({});

  const openModal = (item?: any) => {
    setEditingItem(item || null);
    setFormData(item || columns.reduce((acc, col) => ({ ...acc, [col.key]: '' }), {}));
    // Инициализируем priceTiers, если их нет
    if (!item?.priceTiers) {
      setFormData((prev: any) => ({ ...prev, priceTiers: [{ minVolume: 0, price: 0 }] }));
    }
    setIsModalOpen(true);
  };

  const formatCalcType = (value: string) => {
    if (value === 'area') return 'Площадь (м²)';
    if (value === 'area_mm2') return 'Площадь (мм²)';
    if (value === 'perimeter') return 'Пог.Метры';
    return 'За Штуку';
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden mb-6">
      <div className="flex justify-between items-center p-4 border-b border-gray-200 bg-gray-50/50">
        <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
        <div className="flex gap-2">
          {extraButton}
          {!hideAddButton && (
            <Button onClick={() => openModal()} variant="primary" icon={<Plus size={16} />}>
              Добавить
            </Button>
          )}
        </div>
      </div>

      <div className="p-4 border-b border-gray-100 bg-white">
        <Input
          type="text"
          placeholder="🔍 Поиск по всем полям..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full"
        />
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHead>
            <TableRow>
              {columns.map((col) => (
                <th key={col.key} className="p-3 text-left text-xs font-bold uppercase tracking-wider text-gray-500">
                  {col.label}
                </th>
              ))}
              <th className="p-3 w-32 text-right">Действия</th>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.map((item, idx) => (
              <TableRow key={item.id || idx}>
                {columns.map((col) => (
                  <TableCell key={col.key}>
                    {col.key === 'calcType' ? formatCalcType(item[col.key]) : item[col.key]}
                  </TableCell>
                ))}
                <TableCell className="text-right">
                  <div className="flex gap-2 justify-end">
                    <button onClick={() => openModal(item)} className="text-gray-400 hover:text-indigo-600 p-1" title="Редактировать">
                      <Pencil size={16} />
                    </button>
                    <button onClick={() => onDeleteItem(item.id)} className="text-gray-400 hover:text-red-500 p-1" title="Удалить">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {data.length === 0 && (
              <TableRow>
                <TableCell colSpan={columns.length + 1} className="text-center py-8 text-gray-400">
                  Нет данных
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <div className="flex justify-between items-center p-4 border-t border-gray-100 bg-gray-50/50 text-sm">
          <div className="text-gray-500">
            Показано {data.length} из {totalItems} записей
          </div>
          <div className="flex gap-2">
            <button
              className="px-3 py-1 border rounded hover:bg-gray-100 disabled:opacity-50"
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              Назад
            </button>
            <span className="px-3 py-1">
              Страница {currentPage} из {totalPages}
            </span>
            <button
              className="px-3 py-1 border rounded hover:bg-gray-100 disabled:opacity-50"
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Вперёд
            </button>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
              <h2 className="text-lg font-semibold text-gray-800">{editingItem ? 'Редактировать запись' : 'Новая запись'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 flex flex-col gap-4">
              {columns.map((col) => {
                if (col.key === 'unit') {
                  return (
                    <div key={col.key}>
                      <label className="block text-xs text-gray-500 font-medium mb-1">{col.label}</label>
                      <select
                        className="w-full border border-gray-200 rounded p-2 text-sm"
                        value={formData[col.key] || ''}
                        onChange={(e) => setFormData({ ...formData, [col.key]: e.target.value })}
                      >
                        <option value="">Выберите единицу</option>
                        {['шт', 'м2', 'пог.м', 'мм2', 'см', 'мм', 'м', 'экз', 'сув'].map((u) => (
                          <option key={u} value={u}>{u}</option>
                        ))}
                      </select>
                    </div>
                  );
                } else if (col.key === 'calcType') {
                  return (
                    <div key={col.key}>
                      <label className="block text-xs text-gray-500 font-medium mb-1">{col.label}</label>
                      <select
                        className="w-full border border-gray-200 rounded p-2 text-sm"
                        value={formData[col.key] || 'piece'}
                        onChange={(e) => setFormData({ ...formData, [col.key]: e.target.value })}
                      >
                        <option value="piece">За Штуку / Единицу</option>
                        <option value="area">По Площади (м²)</option>
                        <option value="area_mm2">По Площади (мм²)</option>
                        <option value="perimeter">Пог. Метры (по периметру)</option>
                      </select>
                    </div>
                  );
                } else {
                  const isNumber = ['costPerUnit', 'extraCostPerUnit', 'cost', 'multiplier', 'width', 'height'].includes(col.key);
                  return (
                    <div key={col.key}>
                      <label className="block text-xs text-gray-500 font-medium mb-1">{col.label}</label>
                      <input
                        type={isNumber ? 'number' : 'text'}
                        className="w-full border border-gray-200 rounded p-2 text-sm"
                        value={formData[col.key] ?? ''}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            [col.key]: isNumber && e.target.value !== '' ? Number(e.target.value) : e.target.value,
                          })
                        }
                      />
                    </div>
                  );
                }
              })}
            </div>

            {canHavePriceTiers(title) && (
              <div className="px-6">
                <PriceTiersBlock
                  tiers={formData.priceTiers || [{ minVolume: 0, price: 0 }]}
                  onChange={(tiers) => setFormData((prev: any) => ({ ...prev, priceTiers: tiers }))}
                />
              </div>
            )}

            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Отмена</Button>
              <Button
                variant="primary"
                onClick={() => {
                  if (editingItem?.id) {
                    onEditItem(editingItem.id, formData);
                  } else {
                    onAddItem(formData);
                  }
                  setIsModalOpen(false);
                }}
              >
                Сохранить
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
