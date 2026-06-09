import React from 'react';
import { useCalculator } from '../../store/CalculatorContext';
import { CalculatorItemState } from '../../types/calculator';
import { calculateItemDetails } from '../../utils/calcDetails';
import { DesktopRow } from './DesktopRow';
import { MobileCard } from './MobileCard';
import { buildGroupedOperationOptions } from './utils';

interface Props {
    item: CalculatorItemState;
    formatList: { name: string; width: number; height: number }[];
    updateItem: (id: string, updates: Partial<CalculatorItemState>) => void;
    updateMaterial: (itemId: string, uniqueId: string, updates: any) => void;
    addMaterial: (itemId: string) => void;
    removeMaterial: (itemId: string, uniqueId: string) => void;
    updateOperation: (itemId: string, materialUniqueId: string, opUniqueId: string, value: string) => void;
    updateOperationQuantity: (itemId: string, materialUniqueId: string, opUniqueId: string, quantity: number) => void;
    removeOperation: (itemId: string, materialUniqueId: string, opUniqueId: string) => void;
    addOperation: (itemId: string, materialUniqueId: string, materialQty: number, initialValue?: string) => void;
    removeItem: (id: string) => void;
    showSelfCost?: boolean;
    selfCost?: number;
    totalCost?: number;
    cardMode?: boolean;
}

export const CalculatorRow: React.FC<Props> = ({
    item,
    formatList,
    updateItem,
    updateMaterial,
    addMaterial,
    removeMaterial,
    updateOperation,
    updateOperationQuantity,
    removeOperation,
    addOperation,
    removeItem,
    cardMode = false,
}) => {
    const { materials, printMethods, processingTypes, pricingTypes } = useCalculator();
    const details = calculateItemDetails(item, materials, printMethods, processingTypes, pricingTypes);

    const groupedOperationOptions = React.useMemo(() => buildGroupedOperationOptions(printMethods, processingTypes), [printMethods, processingTypes]);

    const handleFinishedGoodsChange = (e: React.ChangeEvent<HTMLInputElement>) => updateItem(item.id, { finishedGoods: Number(e.target.value) });
    const handlePricingChange = (e: React.ChangeEvent<HTMLSelectElement>) => updateItem(item.id, { pricingTypeId: e.target.value });

    const handleOperationSelect = (materialUniqueId: string, opUniqueId: string, value: string) => {
        if (value && value.includes('_')) {
            updateOperation(item.id, materialUniqueId, opUniqueId, value);
        }
    };

    const handleOperationQuantity = (materialUniqueId: string, opUniqueId: string, qty: number) => {
        updateOperationQuantity(item.id, materialUniqueId, opUniqueId, qty);
    };

    const handleOperationRemove = (materialUniqueId: string, opUniqueId: string) => {
        removeOperation(item.id, materialUniqueId, opUniqueId);
    };

    const commonProps = {
        item,
        formatList,
        materials,
        printMethods,
        processingTypes,
        pricingTypes,
        materialCost: details.materialCost,
        printCost: details.printCost,
        processingCost: details.processingCost,
        fullSelfCost: details.selfCost,
        calcTotalCost: details.totalCost,
        unitSelfCost: details.unitSelfCost,
        unitTotalCost: details.unitTotalCost,
        materialPriceCost: details.materialPriceCost,
        printPriceCost: details.printPriceCost,
        processingPriceCost: details.processingPriceCost,
        updateItem,
        addOperation,
        removeItem,
        updateMaterial,
        addMaterial,
        removeMaterial,
        handleFinishedGoodsChange,
        handlePricingChange,
        handleOperationSelect,
        handleOperationQuantity,
        handleOperationRemove,
    };

    return cardMode ? <MobileCard {...commonProps} /> : <DesktopRow {...commonProps} />;
};