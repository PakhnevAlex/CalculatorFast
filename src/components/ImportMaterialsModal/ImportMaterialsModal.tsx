import React, { useState, useRef, useEffect } from 'react';
import Papa from 'papaparse';
import { addItem, updateItem, getTable } from '../../api/db';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onImportComplete: () => void;
}

const UNIT_OPTIONS = ['шт', 'м2', 'пог.м', 'мм', 'см', 'м', 'экз', 'сув'];
const UNIT_SYNONYMS: Record<string, string> = {
    'шт': 'шт', 'штука': 'шт', 'штуки': 'шт',
    'м2': 'м2', 'кв.м': 'м2', 'кв м': 'м2', 'квадратный метр': 'м2',
    'пог.м': 'пог.м', 'погонный метр': 'пог.м',
    'мм': 'мм', 'см': 'см', 'м': 'м', 'экз': 'экз', 'сув': 'сув',
};

const normalizeUnit = (s: string) => {
    const lower = s.trim().toLowerCase().replace(/[^а-яa-z0-9.]/g, '');
    for (const [syn, unit] of Object.entries(UNIT_SYNONYMS))
        if (lower === syn || lower.includes(syn)) return unit;
    return '';
};

const parseNumber = (val: string): number | null => {
    if (!val) return null;
    const normalized = val.trim().replace(',', '.');
    const num = parseFloat(normalized);
    return isNaN(num) ? null : num;
};

export const ImportMaterialsModal: React.FC<Props> = ({ isOpen, onClose, onImportComplete }) => {
    const [rows, setRows] = useState<{ id: string; name: string; unit: string; cost: number | null }[]>([]);
    const [loading, setLoading] = useState(false);
    const [fileName, setFileName] = useState('');
    const fileRef = useRef<HTMLInputElement>(null);
    const [existing, setExisting] = useState<Map<string, any>>(new Map());

    useEffect(() => {
        if (isOpen) {
            getTable('materials').then(mats => setExisting(new Map(mats.map(m => [m.name.toLowerCase().trim(), m]))));
        } else {
            setRows([]);
            setFileName('');
            if (fileRef.current) fileRef.current.value = '';
        }
    }, [isOpen]);

    const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setFileName(file.name);
        setRows([]);
        const reader = new FileReader();
        reader.onload = (ev) => {
            const bytes = new Uint8Array(ev.target?.result as ArrayBuffer);
            let text = new TextDecoder('utf-8').decode(bytes);
            if (text.includes('�')) text = new TextDecoder('windows-1251').decode(bytes);
            const delimiter = text.split('\n')[0].includes(';') ? ';' : ',';
            Papa.parse(text, { delimiter, skipEmptyLines: true, complete: (res) => {
                const data = res.data as string[][];
                if (data.length < 2) return alert('Нет данных');
                const header = data[0];
                const nameIdx = header.findIndex(h => /наимен|name/i.test(h));
                const unitIdx = header.findIndex(h => /ед|unit/i.test(h));
                const costIdx = header.findIndex(h => /себест|cost|цена|price|руб|₽/i.test(h));
                const newRows = data.slice(1)
                    .map(row => {
                        const name = row[nameIdx !== -1 ? nameIdx : 0]?.trim();
                        if (!name) return null;
                        const rawUnit = (unitIdx !== -1 ? row[unitIdx] : '')?.trim() || '';
                        const rawCost = costIdx !== -1 ? row[costIdx]?.trim() : '';
                        const cost = parseNumber(rawCost);
                        return {
                            id: Math.random().toString(36),
                            name,
                            unit: normalizeUnit(rawUnit) || '',
                            cost: cost !== null && !isNaN(cost) ? cost : null,
                        };
                    })
                    .filter(Boolean) as any[];
                setRows(newRows);
            }});
        };
        reader.readAsArrayBuffer(file);
    };

    const updateName = (idx: number, name: string) => setRows(prev => prev.map((r, i) => i === idx ? { ...r, name } : r));
    const updateUnit = (idx: number, unit: string) => setRows(prev => prev.map((r, i) => i === idx ? { ...r, unit } : r));
    const updateCost = (idx: number, cost: number | null) => setRows(prev => prev.map((r, i) => i === idx ? { ...r, cost } : r));
    const deleteRow = (idx: number) => setRows(prev => prev.filter((_, i) => i !== idx));

    const validateAndImport = async () => {
        const invalid = rows.filter(r => !r.cost || r.cost <= 0);
        if (invalid.length) return alert(`Укажите себестоимость для всех строк (не заполнено: ${invalid.length})`);
        setLoading(true);
        let added = 0, updated = 0, errors = 0;
        for (const row of rows) {
            const calcType = row.unit === 'м2' ? 'area' : row.unit === 'пог.м' ? 'perimeter' : 'piece';
            const key = row.name.toLowerCase().trim();
            const existingItem = existing.get(key);
            try {
                if (existingItem) {
                    await updateItem('materials', existingItem.id, { name: row.name, unit: row.unit, costPerUnit: row.cost, calcType });
                    updated++;
                } else {
                    await addItem('materials', { name: row.name, unit: row.unit, costPerUnit: row.cost, calcType });
                    added++;
                }
            } catch { errors++; }
        }
        alert(`Импорт завершён: +${added}, обновлено ${updated}, ошибок ${errors}`);
        onImportComplete();
        onClose();
        setLoading(false);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl w-full max-w-5xl max-h-[90vh] flex flex-col">
                <div className="p-4 border-b flex justify-between items-center">
                    <h2 className="text-lg font-semibold">Импорт материалов из CSV</h2>
                    <button onClick={onClose} className="text-gray-500">✕</button>
                </div>
                <div className="flex-1 overflow-hidden flex flex-col p-4">
                    {!rows.length ? (
                        <div className="text-center p-8 border-2 border-dashed rounded-lg">
                            <input type="file" accept=".csv,.txt" onChange={handleFile} ref={fileRef} className="mb-2" />
                            <p className="text-sm text-gray-500">CSV (; или ,), кодировка UTF-8/Windows-1251</p>
                            <p className="text-xs text-gray-400">Автоматически определяются колонки: наименование, единица измерения, себестоимость</p>
                        </div>
                    ) : (
                        <>
                            <div className="mb-2 text-sm text-gray-600">Файл: {fileName}</div>
                            <div className="overflow-auto flex-1 border rounded">
                                <table className="w-full text-sm">
                                    <thead className="bg-gray-50 sticky top-0">
                                        <tr>
                                            <th className="p-2 text-left min-w-[200px]">Наименование</th>
                                            <th className="p-2 text-left w-32">Ед. изм.</th>
                                            <th className="p-2 text-left w-36">Себестоимость (₽)</th>
                                            <th className="p-2 w-10"></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {rows.map((row, idx) => (
                                            <tr key={row.id} className="border-t">
                                                <td className="p-2">
                                                    <input type="text" className="border rounded px-2 py-1 w-full" value={row.name} onChange={e => updateName(idx, e.target.value)} />
                                                </td>
                                                <td className="p-2">
                                                    <select className="border rounded px-2 py-1 w-full" value={row.unit} onChange={e => updateUnit(idx, e.target.value)}>
                                                        <option value="">-- выберите --</option>
                                                        {UNIT_OPTIONS.map(u => <option key={u} value={u}>{u}</option>)}
                                                    </select>
                                                </td>
                                                <td className="p-2">
                                                    <input type="number" step="0.01" className={`border rounded px-2 py-1 w-full ${!row.cost ? 'border-red-500' : ''}`} value={row.cost === null ? '' : row.cost} onChange={e => updateCost(idx, e.target.value === '' ? null : parseFloat(e.target.value))} />
                                                </td>
                                                <td className="p-2 text-center">
                                                    <button onClick={() => deleteRow(idx)} className="text-red-500 hover:text-red-700" title="Удалить">🗑</button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <div className="mt-4 flex justify-end gap-2">
                                <button onClick={() => { setRows([]); if (fileRef.current) fileRef.current.value = ''; }} className="px-4 py-2 border rounded hover:bg-gray-50">Очистить</button>
                                <button onClick={validateAndImport} disabled={loading} className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-50">
                                    {loading ? 'Импорт...' : 'Импортировать'}
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};