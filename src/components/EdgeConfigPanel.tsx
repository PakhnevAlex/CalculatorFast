import React, { useState, useEffect } from 'react';
import { Edge } from 'reactflow';

interface Props {
  edge: Edge;
  onUpdate: (id: string, data: any) => void;
  onDelete: (id: string) => void;
}

export const EdgeConfigPanel: React.FC<Props> = ({ edge, onUpdate, onDelete }) => {
  const [label, setLabel] = useState<string>(typeof edge.label === 'string' ? edge.label : String(edge.label || ''));

  useEffect(() => {
    setLabel(typeof edge.label === 'string' ? edge.label : String(edge.label || ''));
  }, [edge]);

  return (
    <div className="p-4 border-l bg-white h-full w-64">
      <h3 className="font-bold mb-4">Настройки связи</h3>
      <div className="mb-2">
        <label className="block text-sm">Имя связи (метка)</label>
        <input 
          className="border p-1 w-full"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          onBlur={() => onUpdate(edge.id, { ...edge, label })}
        />
      </div>
      <button 
        className="mt-4 bg-red-500 text-white p-2 rounded w-full"
        onClick={() => onDelete(edge.id)}
      >
        Удалить связь
      </button>
    </div>
  );
};
