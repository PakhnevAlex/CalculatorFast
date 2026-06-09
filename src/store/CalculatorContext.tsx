import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getTable, migrateDb } from '../api/db';
import { Material, PrintMethod, ProcessingType, PricingType, Format } from '../types/common';

interface CalculatorContextType {
  materials: Material[];
  printMethods: PrintMethod[];
  processingTypes: ProcessingType[];
  pricingTypes: PricingType[];
  formats: Format[];
  setMaterials: React.Dispatch<React.SetStateAction<Material[]>>;
  setPrintMethods: React.Dispatch<React.SetStateAction<PrintMethod[]>>;
  setProcessingTypes: React.Dispatch<React.SetStateAction<ProcessingType[]>>;
  setPricingTypes: React.Dispatch<React.SetStateAction<PricingType[]>>;
  setFormats: React.Dispatch<React.SetStateAction<Format[]>>;
  refreshData: () => Promise<void>;
}

const CalculatorContext = createContext<CalculatorContextType | undefined>(undefined);

export const CalculatorProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [printMethods, setPrintMethods] = useState<PrintMethod[]>([]);
  const [processingTypes, setProcessingTypes] = useState<ProcessingType[]>([]);
  const [pricingTypes, setPricingTypes] = useState<PricingType[]>([]);
  const [formats, setFormats] = useState<Format[]>([]);

  const refreshData = useCallback(async () => {
    try {
      await migrateDb();
      const [mats, prints, procs, prices, sizes] = await Promise.all([
        getTable('materials'),
        getTable('print_methods'),
        getTable('processing_types'),
        getTable('pricing_types'),
        getTable('sizes'),
      ]);
      setMaterials(mats);
      setPrintMethods(prints);
      setProcessingTypes(procs);
      setPricingTypes(prices);
      setFormats(sizes);
    } catch (error) {
      console.error('Failed to refresh data', error);
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  return (
    <CalculatorContext.Provider
      value={{
        materials,
        printMethods,
        processingTypes,
        pricingTypes,
        formats,
        setMaterials,
        setPrintMethods,
        setProcessingTypes,
        setPricingTypes,
        setFormats,
        refreshData,
      }}
    >
      {children}
    </CalculatorContext.Provider>
  );
};

export const useCalculator = () => {
  const context = useContext(CalculatorContext);
  if (!context) throw new Error('useCalculator must be used within CalculatorProvider');
  return context;
};