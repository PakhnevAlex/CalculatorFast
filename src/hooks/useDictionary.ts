import { useState, useEffect, useCallback } from 'react';
import { getTable, addItem, updateItem, deleteItem } from '../api/db';
import { Material, PrintMethod, ProcessingType, PricingType, Format } from '../types/common';

type DictionaryType = 'materials' | 'print_methods' | 'processing_types' | 'pricing_types' | 'sizes';
type DictionaryData = Material | PrintMethod | ProcessingType | PricingType | Format;

export const useDictionary = <T extends DictionaryData>(type: DictionaryType) => {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const items = await getTable(type);
      setData(items as T[]);
      setError(null);
    } catch (err) {
      setError('Ошибка загрузки справочника');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [type]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const add = useCallback(async (item: Omit<T, 'id'>) => {
    try {
      const newItem = await addItem(type, item);
      setData(prev => [...prev, newItem as T]);
      return newItem;
    } catch (err) {
      console.error(err);
      throw err;
    }
  }, [type]);

  const update = useCallback(async (id: string, updates: Partial<T>) => {
    try {
      const updated = await updateItem(type, id, updates);
      setData(prev => prev.map(item => item.id === id ? updated as T : item));
      return updated;
    } catch (err) {
      console.error(err);
      throw err;
    }
  }, [type]);

  const remove = useCallback(async (id: string) => {
    try {
      await deleteItem(type, id);
      setData(prev => prev.filter(item => item.id !== id));
    } catch (err) {
      console.error(err);
      throw err;
    }
  }, [type]);

  return {
    data,
    loading,
    error,
    loadData,
    add,
    update,
    remove,
  };
};