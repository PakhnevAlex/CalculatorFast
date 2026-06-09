import React from 'react';

interface PreviewRowProps {
    row: { name: string; unit: string; cost: number | null };
    index: number;
    onUnitChange: (index: number, unit: string) => void;
    onCostChange: (index: number, cost: number | null) => void;
    onDelete: (index: number) => void;
    isInvalid: boolean; // для подсветки пустой цены
}

export const PreviewRow: React.FC<PreviewRowProps> = ({
    row,
    index,
    onUnitChange,
    onCostChange,
    onDelete,
    isInvalid,
}) => {
    return (
        <tr className="border-b">
            <td className="p-2">{row.name}</td>
            <td className="p-2">
                <select
                    className="border rounded px-2 py-1 w-24"
                    value={row.unit}
                    onChange={(e) => onUnitChange(index, e.target.value)}
                >
                    <option value="шт">шт</option>
                    <option value="м2">м2</option>
                    <option value="пог.м">пог.м</option>
                    <option value="мм">мм</option>
                    <option value="см">см</option>
                    <option value="м">м</option>
                    <option value="экз">экз</option>
                    <option value="сув">сув</option>
                </select>
            </td>
            <td className="p-2">
                <input
                    type="number"
                    step="0.01"
                    className={`border rounded px-2 py-1 w-28 ${isInvalid ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                    placeholder="0.00"
                    value={row.cost === null ? '' : row.cost}
                    onChange={(e) => {
                        const val = e.target.value === '' ? null : parseFloat(e.target.value);
                        onCostChange(index, val);
                    }}
                />
            </td>
            <td className="p-2">
                <button
                    onClick={() => onDelete(index)}
                    className="text-red-500 hover:text-red-700"
                    title="Удалить строку"
                >
                    🗑
                </button>
            </td>
        </tr>
    );
};