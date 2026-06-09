import React, { useState, useMemo } from 'react';
import { Specification } from '../../types/common';

interface SpecificationModalProps {
  specifications: Specification[];
  open: boolean;
  onClose: () => void;
  onSelect: (spec: Specification) => void;
}

export const SpecificationModal: React.FC<SpecificationModalProps> = ({
  specifications,
  open,
  onClose,
  onSelect,
}) => {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(
    () =>
      specifications.filter((s) =>
        s.name.toLowerCase().includes(search.toLowerCase())
      ),
    [specifications, search]
  );

  const handleChoose = () => {
    const spec = specifications.find((s) => String(s.id) === selectedId);
    if (spec) {
      onSelect(spec);
      setSelectedId(null);
      setSearch('');
      onClose();
    }
  };

  const handleClose = () => {
    setSelectedId(null);
    setSearch('');
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30" onClick={handleClose}>
      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[80vh] flex flex-col mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Заголовок */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <h2 className="text-sm font-semibold text-gray-800">Выбор спецификации</h2>
          <button
            className="text-gray-400 hover:text-gray-600 text-lg leading-none"
            onClick={handleClose}
          >
            ✕
          </button>
        </div>

        {/* Поиск */}
        <div className="px-5 py-3 border-b border-gray-100">
          <input
            type="text"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
            placeholder="Поиск спецификации..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoFocus
          />
        </div>

        {/* Список */}
        <div className="flex-1 overflow-y-auto px-5 py-2">
          {filtered.length === 0 ? (
            <div className="text-center text-gray-400 text-xs py-8">
              {search ? 'Ничего не найдено' : 'Нет сохранённых спецификаций'}
            </div>
          ) : (
            filtered.map((spec) => (
              <div
                key={spec.id}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-colors text-xs ${
                  String(spec.id) === selectedId
                    ? 'bg-indigo-50 border border-indigo-200'
                    : 'hover:bg-gray-50 border border-transparent'
                }`}
                onClick={() => setSelectedId(String(spec.id))}
              >
                <div
                  className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    String(spec.id) === selectedId
                      ? 'border-indigo-500 bg-indigo-500'
                      : 'border-gray-300'
                  }`}
                >
                  {String(spec.id) === selectedId && (
                    <div className="w-1.5 h-1.5 rounded-full bg-white" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-gray-800">{spec.name}</div>
                  <div className="text-gray-400 text-[10px]">
                    {spec.materials.length} материал(ов)
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Кнопка выбора */}
        <div className="px-5 py-4 border-t border-gray-200 flex justify-end gap-2">
          <button
            className="px-4 py-2 text-xs text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            onClick={handleClose}
          >
            Отмена
          </button>
          <button
            className={`px-4 py-2 text-xs text-white rounded-lg transition-colors ${
              selectedId
                ? 'bg-indigo-600 hover:bg-indigo-700'
                : 'bg-gray-300 cursor-not-allowed'
            }`}
            onClick={handleChoose}
            disabled={!selectedId}
          >
            Выбрать
          </button>
        </div>
      </div>
    </div>
  );
};
