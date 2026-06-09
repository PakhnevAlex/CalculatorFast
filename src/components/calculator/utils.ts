import { Material, PrintMethod, ProcessingType } from '../../types/common';

export const buildGroupedOperationOptions = (printMethods: PrintMethod[], processingTypes: ProcessingType[]) => [
  {
    label: 'Печать',
    options: printMethods.map(m => ({ value: `print_${m.id}`, label: m.name, type: 'print' as const })),
  },
  {
    label: 'Обработка',
    options: processingTypes.map(p => ({ value: `processing_${p.id}`, label: p.name, type: 'processing' as const })),
  },
];

export const buildMaterialOptions = (materials: Material[]) =>
  materials.map(m => ({ value: String(m.id), label: m.name }));

export const buildFormatOptions = (formats: { name: string; width: number; height: number }[]) =>
  formats.map(f => ({ value: f.name, label: `${f.name}${f.width && f.height ? ` (${f.width}×${f.height})` : ''}` }));

export const selectStyles = {
  control: (base: any) => ({
    ...base,
    minHeight: '28px',
    borderRadius: '0.25rem',
    borderColor: '#e5e7eb',
    fontSize: '0.75rem',
    lineHeight: '1.25rem',
    boxShadow: 'none',
    '&:hover': { borderColor: '#d1d5db' },
  }),
  valueContainer: (base: any) => ({ ...base, padding: '0 6px' }),
  input: (base: any) => ({ ...base, margin: 0, padding: 0 }),
  indicatorsContainer: (base: any) => ({ ...base, height: '28px' }),
  menu: (base: any) => ({ ...base, zIndex: 10000, maxHeight: '200px', overflowY: 'auto' }),
  menuList: (base: any) => ({ ...base, maxHeight: '200px' }),
  menuPortal: (base: any) => ({ ...base, zIndex: 10001 }),
};

export const selectTheme = (theme: any) => ({
  ...theme,
  borderRadius: 4,
  colors: {
    ...theme.colors,
    primary: '#4f46e5',
    primary25: '#eef2ff',
  },
});

export const menuPortalTarget = typeof document !== 'undefined' ? document.body : undefined;