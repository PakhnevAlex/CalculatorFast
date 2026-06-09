import { useState, useMemo } from 'react';

interface UsePaginationSearchProps<T> {
  data: T[];
  searchFields: (keyof T)[]; // поля, по которым искать
  itemsPerPage?: number;
}

export const usePaginationSearch = <T extends object>({
  data,
  searchFields,
  itemsPerPage = 25,
}: UsePaginationSearchProps<T>) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Фильтрация
  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return data;
    const term = searchTerm.toLowerCase();
    return data.filter(item =>
      searchFields.some(field => {
        const value = item[field];
        return value != null && String(value).toLowerCase().includes(term);
      })
    );
  }, [data, searchTerm, searchFields]);

  // Пагинация
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredData.slice(start, start + itemsPerPage);
  }, [filteredData, currentPage, itemsPerPage]);

  const goToPage = (page: number) => {
    setCurrentPage(Math.min(Math.max(1, page), totalPages));
  };

  const resetSearch = () => {
    setSearchTerm('');
    setCurrentPage(1);
  };

  return {
    searchTerm,
    setSearchTerm,
    currentPage,
    totalPages,
    paginatedData,
    filteredCount: filteredData.length,
    goToPage,
    resetSearch,
  };
};