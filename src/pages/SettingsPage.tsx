import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useDictionary } from '../hooks/useDictionary';
import { usePaginationSearch } from '../hooks/usePaginationSearch';
import { DictionaryTable } from '../components/DictionaryTable';
import { ImportMaterialsModal } from '../components/ImportMaterialsModal/ImportMaterialsModal';
import { SpecificationsTab } from '../components/SpecificationsTab';
import { useCalculator } from '../store/CalculatorContext';
import { Material, PrintMethod, ProcessingType, PricingType, Format } from '../types/common';

type TabKey = 'materials' | 'printMethods' | 'processingTypes' | 'pricingTypes' | 'formats' | 'specifications';

interface SettingsPageProps {
  onNavigate: (page: 'calc' | 'settings') => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ onNavigate }) => {
  const { refreshData } = useCalculator();
  const [activeTab, setActiveTab] = useState<TabKey>('materials');
  const [showImportModal, setShowImportModal] = useState(false);

  const materialsHook = useDictionary<Material>('materials');
  const printMethodsHook = useDictionary<PrintMethod>('print_methods');
  const processingTypesHook = useDictionary<ProcessingType>('processing_types');
  const pricingTypesHook = useDictionary<PricingType>('pricing_types');
  const formatsHook = useDictionary<Format>('sizes');

  const getActiveHook = () => {
    switch (activeTab) {
      case 'materials': return materialsHook;
      case 'printMethods': return printMethodsHook;
      case 'processingTypes': return processingTypesHook;
      case 'pricingTypes': return pricingTypesHook;
      case 'formats': return formatsHook;
      default: return materialsHook;
    }
  };

  const activeHook = getActiveHook();
  const { add, update, remove, loading, loadData } = activeHook;
  const data = (activeHook.data || []) as any[];

  const getColumns = (): { key: string; label: string }[] => {
    switch (activeTab) {
      case 'materials':
        return [
          { key: 'name', label: 'Название' },
          { key: 'costPerUnit', label: 'Цена' },
          { key: 'unit', label: 'Ед. изм.' },
          { key: 'calcType', label: 'Тип расчёта' },
        ];
      case 'printMethods':
        return [
          { key: 'name', label: 'Название' },
          { key: 'extraCostPerUnit', label: 'Доп. цена' },
          { key: 'calcType', label: 'Тип расчёта' },
        ];
      case 'processingTypes':
        return [
          { key: 'name', label: 'Название' },
          { key: 'unit', label: 'Ед. изм.' },
          { key: 'cost', label: 'Стоимость' },
          { key: 'calcType', label: 'Тип расчёта' },
        ];
      case 'pricingTypes':
        return [
          { key: 'name', label: 'Название' },
          { key: 'multiplier', label: 'Множитель' },
        ];
      case 'formats':
        return [
          { key: 'name', label: 'Название' },
          { key: 'width', label: 'Ширина (мм)' },
          { key: 'height', label: 'Высота (мм)' },
        ];
      default:
        return [];
    }
  };

  const { paginatedData, searchTerm, setSearchTerm, currentPage, totalPages, goToPage, filteredCount } =
    usePaginationSearch({
      data: data || [],
      searchFields: ['name'],
      itemsPerPage: 25,
    });

  const tabs = [
    { key: 'materials', label: 'Материалы' },
    { key: 'printMethods', label: 'Методы печати' },
    { key: 'processingTypes', label: 'Виды обработки' },
    { key: 'pricingTypes', label: 'Виды цен' },
    { key: 'formats', label: 'Типоразмеры' },
    { key: 'specifications', label: 'Спецификации' },
  ];

  const handleAdd = async (item: any) => {
    await add(item);
    await refreshData();
  };

  const handleEdit = async (id: string, item: any) => {
    await update(id, item);
    await refreshData();
  };

  const handleDelete = async (id: string) => {
    await remove(id);
    await refreshData();
  };

  const handleImportComplete = async () => {
    await loadData();
    await refreshData();
  };

  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-4">
        <button
          onClick={() => onNavigate('calc')}
          className="bg-white border border-gray-200 hover:border-indigo-400 hover:text-indigo-600 transition-colors text-gray-600 p-2 rounded shadow-sm"
          title="Назад"
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-semibold text-gray-800">Настройки</h1>
      </div>
      <div className="flex gap-2 mb-6 bg-gray-100 p-1 rounded-lg text-sm overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            className={`px-4 py-2 rounded-md whitespace-nowrap transition-colors ${
              activeTab === tab.key ? 'bg-white shadow text-indigo-600 font-medium' : 'text-gray-600 hover:text-gray-800'
            }`}
            onClick={() => setActiveTab(tab.key as TabKey)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'specifications' ? (
        <SpecificationsTab />
      ) : loading ? (
        <div className="text-center py-8">Загрузка...</div>
      ) : (
        <DictionaryTable
          title={tabs.find((t) => t.key === activeTab)?.label || ''}
          data={paginatedData}
          columns={getColumns()}
          onAddItem={handleAdd}
          onEditItem={handleEdit}
          onDeleteItem={handleDelete}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={goToPage}
          totalItems={filteredCount}
          extraButton={activeTab === 'materials' ? (
            <button
              onClick={() => setShowImportModal(true)}
              className="flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-sm font-medium transition-colors shadow-sm"
            >
              📂 Импорт CSV
            </button>
          ) : undefined}
        />
      )}

      <ImportMaterialsModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        onImportComplete={handleImportComplete}
      />
    </div>
  );
};