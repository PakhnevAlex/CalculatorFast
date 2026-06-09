import React from 'react';
import Select from 'react-select';
import { buildFormatOptions, selectStyles, selectTheme, menuPortalTarget } from './utils';

interface FormatSelectProps {
    value: string;
    formats: { name: string; width: number; height: number }[];
    onChange: (selected: any) => void;
    placeholder?: string;
}

export const FormatSelect: React.FC<FormatSelectProps> = ({ value, formats, onChange, placeholder = '-- Выберите размер --' }) => {
    const options = React.useMemo(() => buildFormatOptions(formats), [formats]);
    const currentValue = value ? { value, label: options.find(opt => opt.value === value)?.label || value } : null;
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