import React, { useState } from 'react';
import { useSpecifications } from '../hooks/useSpecifications';
import { usePaginationSearch } from '../hooks/usePaginationSearch';
import { SpecFormModal } from './SpecFormModal';

export const SpecificationsTab: React.FC = () => {
  const { specifications, addSpec, updateSpec, removeSpec } = useSpecifications();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);

  const { paginatedData, searchTerm, setSearchTerm, currentPage, totalPages, goToPage, filteredCount } =
    usePaginationSearch({
      data: specifications,
      searchFields: ['name'],
      itemsPerPage: 25,
    });

  const handleAdd = async () => {
    const newSpec = await addSpec({
      name: 'Новая спецификация',
      materials: [],
      pricingTypeId: '',
      finishedGoods: 1,
    });
    setEditing(newSpec);
    setFormOpen(true);
  };

  const handleEdit = (spec: any) => {
    setEditing(spec);
    setFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Удалить спецификацию?')) {
      await removeSpec(id);
    }
  };

  const handleSave = async (data: { name: string; materials: any[]; pricingTypeId: string; finishedGoods: number }) => {
    if (editing && editing.id) {
      await updateSpec(editing.id, data);
    }
    setFormOpen(false);
    setEditing(null);
  };

  return (
    <div>
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden mb-6">
        <div className="flex justify-between items-center p-4 border-b border-gray-200 bg-gray-50/50">
          <h2 className="text-lg font-semibold text-gray-800">Спецификации</h2>
          <div className="flex gap-2">
            <button
              onClick={handleAdd}
              className="bg-indigo-600 text-white px-4 py-2 rounded text-sm font-medium hover:bg-indigo-700 transition-colors"
            >
              + Создать
            </button>
          </div>
        </div>

        <div className="p-4 border-b border-gray-100 bg-white">
          <input
            type="text"
            placeholder="🔍 Поиск по названию..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
        </div>

        {paginatedData.length === 0 ? (
          <div className="text-center text-gray-400 text-xs py-12 bg-gray-50 border border-dashed border-gray-200 mx-4 my-4 rounded-lg">
            {searchTerm ? 'Ничего не найдено' : 'Нет спецификаций. Создайте первую.'}
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {paginatedData.map((spec) => (
              <div key={spec.id} className="flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors">
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-800">{spec.name}</div>
                  <div className="text-[10px] text-gray-400 mt-0.5">
                    {spec.materials.length} материал(ов) · {spec.finishedGoods} изд.
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    className="text-[10px] text-indigo-600 hover:text-indigo-800 px-2 py-1 rounded hover:bg-indigo-50 transition-colors"
                    onClick={() => handleEdit(spec)}
                  >
                    Изменить
                  </button>
                  <button
                    className="text-[10px] text-red-400 hover:text-red-600 px-2 py-1 rounded hover:bg-red-50 transition-colors"
                    onClick={() => handleDelete(spec.id)}
                  >
                    Удалить
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex justify-between items-center p-4 border-t border-gray-100 bg-gray-50/50 text-sm">
            <div className="text-gray-500">
              Показано {paginatedData.length} из {filteredCount} записей
            </div>
            <div className="flex gap-2">
              <button
                className="px-3 py-1 border rounded hover:bg-gray-100 disabled:opacity-50"
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
              >
                Назад
              </button>
              <span className="px-3 py-1">
                Страница {currentPage} из {totalPages}
              </span>
              <button
                className="px-3 py-1 border rounded hover:bg-gray-100 disabled:opacity-50"
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Вперёд
              </button>
            </div>
          </div>
        )}
      </div>

      {formOpen && (
        <SpecFormModal
          spec={editing}
          onSave={handleSave}
          onClose={() => { setFormOpen(false); setEditing(null); }}
        />
      )}
    </div>
  );
};
