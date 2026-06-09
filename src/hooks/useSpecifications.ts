import { useState, useEffect, useCallback } from 'react';
import { getTable, addItem, updateItem, deleteItem } from '../api/db';
import { Specification } from '../types/common';

export const useSpecifications = () => {
  const [specifications, setSpecifications] = useState<Specification[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const data = await getTable('specifications');
    setSpecifications(data as Specification[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const addSpec = useCallback(async (spec: Omit<Specification, 'id'>) => {
    const newSpec = await addItem('specifications', spec);
    setSpecifications((prev) => [...prev, newSpec as Specification]);
    return newSpec;
  }, []);

  const updateSpec = useCallback(async (id: string, updates: Partial<Specification>) => {
    await updateItem('specifications', id, updates);
    setSpecifications((prev) =>
      prev.map((s) => (String(s.id) === String(id) ? { ...s, ...updates } : s))
    );
  }, []);

  const removeSpec = useCallback(async (id: string) => {
    await deleteItem('specifications', id);
    setSpecifications((prev) => prev.filter((s) => String(s.id) !== String(id)));
  }, []);

  return { specifications, loading, addSpec, updateSpec, removeSpec, refresh: load };
};
