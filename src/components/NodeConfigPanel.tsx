import React, { useState, useEffect } from 'react';
import { Node } from 'reactflow';
import { useCalculator } from '../store/CalculatorContext';

interface Props {
  node: Node;
  onUpdate: (id: string, data: any) => void;
  onDelete: (id: string) => void;
}

export const NodeConfigPanel: React.FC<Props> = ({ node, onUpdate, onDelete }) => {
  const { materials } = useCalculator();
  const [data, setData] = useState(node.data);
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    setData(node.data);
    if (node.type === 'material') {
        setItems(materials);
    }
  }, [node, materials]);

  return (
    <div className="p-4 border-l bg-white h-full">
      <h3 className="font-bold mb-4">Настройки: {node.data.label}</h3>
      <div className="mb-2">
        <label className="block text-sm">Имя блока</label>
        <input 
          className="border p-1 w-full"
          value={data.label}
          onChange={(e) => setData({ ...data, label: e.target.value })}
          onBlur={() => onUpdate(node.id, data)}
        />
      </div>
      {node.type === 'material' && (
        <div className="mb-2">
            <label className="block text-sm">Материал</label>
            <select className="border p-1 w-full" value={data.selectedId} onChange={(e) => { const newData = { ...data, selectedId: e.target.value }; setData(newData); onUpdate(node.id, newData); }}>
                <option value="">Выберите материал...</option>
                {items.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
            </select>
        </div>
      )}
      <button 
        className="mt-4 bg-red-500 text-white p-2 rounded w-full"
        onClick={() => onDelete(node.id)}
      >
        Удалить блок
      </button>
    </div>
  );
};
