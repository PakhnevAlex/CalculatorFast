import { readTextFile, writeTextFile, mkdir } from '@tauri-apps/plugin-fs';
import { invoke } from '@tauri-apps/api/core';

async function getExeDir(): Promise<string> {
    console.log('[DB] Вызов getExeDir');
    try {
        const dir = await invoke<string>('get_exe_dir');
        console.log(`[DB] Путь к папке с exe: ${dir}`);
        return dir;
    } catch (err) {
        console.error('[DB] Ошибка при получении пути к exe:', err);
        throw err;
    }
}

async function getDbPath(): Promise<string> {
    console.log('[DB] Формирование пути к database.json');
    const dir = await getExeDir();
    const path = `${dir}/database.json`;
    console.log(`[DB] Полный путь к БД: ${path}`);
    return path;
}

const defaultDb = {
    materials: [
        { id: "1", name: "Баннер 440 гр", costPerUnit: 150, unit: "м2", calcType: "area", priceTiers: [
            { minVolume: 0, price: 300 },
            { minVolume: 5, price: 250 },
            { minVolume: 20, price: 200 },
        ]},
        { id: "2", name: "Пленка матовая", costPerUnit: 300, unit: "м2", calcType: "area", priceTiers: [
            { minVolume: 0, price: 600 },
            { minVolume: 3, price: 500 },
            { minVolume: 10, price: 400 },
        ]}
    ],
    print_methods: [
        { id: "1", name: "УФ печать", extraCostPerUnit: 100, calcType: "area" }
    ],
    processing_types: [
        { id: "1", name: "Люверсы", unit: "шт", cost: 10, calcType: "piece", priceTiers: [
            { minVolume: 0, price: 20 },
            { minVolume: 50, price: 15 },
            { minVolume: 200, price: 10 },
        ]}
    ],
    pricing_types: [
        { id: "1", name: "Розничная цена (x2)", multiplier: 2 }
    ],
    sizes: [
        { id: "1", name: "A4", width: 210, height: 297 }
    ],
    specifications: []
};

export async function readDb(): Promise<any> {
    console.log('[DB] readDb начата');
    const path = await getDbPath();
    try {
        const content = await readTextFile(path);
        console.log('[DB] Файл успешно прочитан');
        const data = JSON.parse(content);
        console.log('[DB] Данные распарсены, количество материалов:', data.materials?.length);
        const merged = { ...defaultDb, ...data };
        console.log('[DB] Данные слияны с дефолтными');
        return merged;
    } catch (err: any) {
        console.warn('[DB] Ошибка чтения файла (скорее всего, файл не существует):', err.message);
        console.log('[DB] Создаём новый файл с дефолтными данными');
        await writeDb(defaultDb);
        console.log('[DB] Возвращаем дефолтные данные');
        return defaultDb;
    }
}

export async function writeDb(data: any): Promise<void> {
    console.log('[DB] writeDb начата');
    const path = await getDbPath();
    const dir = path.substring(0, path.lastIndexOf('/'));
    console.log(`[DB] Целевая директория: ${dir}`);
    try {
        await mkdir(dir, { recursive: true });
        console.log('[DB] Директория создана (или уже существует)');
    } catch (err) {
        console.warn('[DB] Ошибка при создании директории (возможно, уже существует):', err);
    }
    const content = JSON.stringify(data, null, 2);
    console.log('[DB] Данные сериализованы, размер:', content.length, 'байт');
    try {
        await writeTextFile(path, content);
        console.log('[DB] Файл успешно записан');
    } catch (err) {
        console.error('[DB] ОШИБКА ЗАПИСИ ФАЙЛА:', err);
        throw err;
    }
}

export async function getTable(tableName: string): Promise<any[]> {
    console.log(`[DB] getTable('${tableName}') вызвана`);
    const db = await readDb();
    const table = db[tableName] || [];
    console.log(`[DB] Таблица '${tableName}' содержит ${table.length} записей`);
    return table;
}

export async function addItem(tableName: string, item: any): Promise<any> {
    console.log(`[DB] addItem('${tableName}', item:`, item, ')');
    const db = await readDb();
    if (!db[tableName]) db[tableName] = [];
    const newItem = { id: item.id || Math.random().toString(36).substring(2, 9), ...item };
    db[tableName].push(newItem);
    console.log(`[DB] В таблицу '${tableName}' добавлена запись с id ${newItem.id}`);
    await writeDb(db);
    console.log(`[DB] Изменения сохранены`);
    return newItem;
}

export async function updateItem(tableName: string, id: string, updates: any): Promise<any> {
    console.log(`[DB] updateItem('${tableName}', id=${id}, updates:`, updates, ')');
    const db = await readDb();
    const items = db[tableName] || [];
    const index = items.findIndex((i: any) => String(i.id) === String(id));
    if (index === -1) {
        console.error(`[DB] Ошибка: запись с id ${id} не найдена в таблице ${tableName}`);
        throw new Error(`Item with id ${id} not found in ${tableName}`);
    }
    const updated = { ...items[index], ...updates, id: String(id) };
    items[index] = updated;
    console.log(`[DB] Запись обновлена`);
    await writeDb(db);
    console.log(`[DB] Изменения сохранены`);
    return updated;
}

export async function deleteItem(tableName: string, id: string): Promise<void> {
    console.log(`[DB] deleteItem('${tableName}', id=${id}) вызвана`);
    const db = await readDb();
    if (!db[tableName]) {
        console.warn(`[DB] Таблица ${tableName} не существует, удаление невозможно`);
        return;
    }
    const before = db[tableName].length;
    db[tableName] = db[tableName].filter((i: any) => String(i.id) !== String(id));
    const after = db[tableName].length;
    console.log(`[DB] Удалено ${before - after} записей`);
    if (before === after) console.warn(`[DB] Запись с id ${id} не найдена`);
    await writeDb(db);
    console.log(`[DB] Изменения сохранены`);
}

export async function migrateDb(): Promise<void> {
    const db = await readDb();
    let changed = false;

    for (const mat of db.materials || []) {
        if (!mat.priceTiers) {
            mat.priceTiers = [{ minVolume: 0, price: mat.costPerUnit * 2 }];
            changed = true;
        }
    }
    for (const pm of db.print_methods || []) {
        if (!pm.priceTiers) {
            pm.priceTiers = [{ minVolume: 0, price: pm.extraCostPerUnit * 2 }];
            changed = true;
        }
    }
    for (const proc of db.processing_types || []) {
        if (!proc.priceTiers) {
            proc.priceTiers = [{ minVolume: 0, price: proc.cost * 2 }];
            changed = true;
        }
    }

    if (changed) {
        await writeDb(db);
    }
}
