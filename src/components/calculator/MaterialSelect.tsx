import React from 'react';
import Select from 'react-select';
import { Material } from '../../types/common';
import { buildMaterialOptions, selectStyles, selectTheme, menuPortalTarget } from './utils';

interface MaterialSelectProps {
    value: string;
    materials: Material[];
    onChange: (selected: any) => void;
    placeholder?: string;
}

export const MaterialSelect: React.FC<MaterialSelectProps> = ({ value, materials, onChange, placeholder = '-- Выберите материал --' }) => {
    const options = React.useMemo(() => buildMaterialOptions(materials), [materials]);
    const currentValue = value ? { value, label: materials.find(m => String(m.id) === String(value))?.name || '' } : null;
    return (
        <Select
            className="text-xs"
            classNamePrefix="react-select"
            options={options}
            value={currentValue}
            onChange={onChange}
            placeholder={placeholder}
            isSearchable
            noOptionsMessage={() => 'Ничего не найдено'}
            theme={selectTheme}
            styles={selectStyles}
            menuPortalTarget={menuPortalTarget}
        />
    );
};