---
globs: src/components/calculator/*.tsx
description: Use table layout (tr/td) for DesktopRow, not card layout. Compact layout.
alwaysApply: false
---

DesktopRow должен использовать табличную верстку (tr/td), а не карточки. Каждая позиция - строка таблицы с колонками: Материалы | Гот.изд | Техпроцесс | Наценка | Удалить. Итоговый блок (структура себест + цены) - отдельная строка под позицией, во всю ширину, как серая плашка. MaterialRow - компактно в 2 строки: 1-я: выбор материала | формат | ширина×высота; 2-я: расход | себестоимость | площадь | цена/ед. Использовать react-select для MaterialSelect и FormatSelect с достаточной шириной (min-w).