"use client";

import React, { useState } from 'react';

interface TarjetaTiempoPaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  loading?: boolean;
}

export const TarjetaTiempoPagination: React.FC<TarjetaTiempoPaginationProps> = ({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  loading = false
}) => {
  const [showPageSelector, setShowPageSelector] = useState(false);

  const pageSizeOptions = [10, 25, 50, 100];
  
  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages && !loading) {
      onPageChange(page);
    }
  };

  const handlePageSizeChange = (newSize: number) => {
    onPageSizeChange(newSize);
    setShowPageSelector(false);
  };

  const getVisiblePages = () => {
    const delta = 2; // Mostrar 2 páginas antes y después de la actual
    const range: number[] = [];
    const rangeWithDots: (number | string)[] = [];
    let l: number | undefined;

    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= currentPage - delta && i <= currentPage + delta)) {
        range.push(i);
      }
    }

    range.forEach((i) => {
      if (l) {
        if (i - l === 2) {
          rangeWithDots.push(l + 1);
        } else if (i - l !== 1) {
          rangeWithDots.push('...');
        }
      }
      rangeWithDots.push(i);
      l = i;
    });

    return rangeWithDots;
  };

  if (totalPages <= 1 && totalItems <= pageSize) {
    return null;
  }

  return (
    <div className="p-4 border-t border-gray-200 dark:border-gray-300 dark:border-gray-700">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        {/* Información de registros */}
        <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
          <div className="font-mono text-xs text-slate-400 dark:text-slate-500">
            Mostrando {startItem}-{endItem} de {totalItems} registros
          </div>
          
          {/* Selector de tamaño de página */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 dark:text-slate-500">Registros por página:</span>
            <div className="relative">
              <button
                onClick={() => setShowPageSelector(!showPageSelector)}
                disabled={loading}
                className="px-2 py-1 text-xs border border-gray-300 dark:border-gray-400 dark:border-gray-600 rounded text-slate-400 dark:text-slate-500 hover:border-blue-400 hover:text-blue-500 dark:text-blue-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                {pageSize}
                <span className="ml-1">▼</span>
              </button>
              
              {showPageSelector && (
                <div className="absolute bottom-full mb-2 left-0 bg-gray-200 dark:bg-gray-300 dark:bg-gray-700 border border-gray-300 dark:border-gray-400 dark:border-gray-600 rounded shadow-lg z-10">
                  {pageSizeOptions.map(size => (
                    <button
                      key={size}
                      onClick={() => handlePageSizeChange(size)}
                      className={`block w-full px-3 py-1 text-xs text-left hover:bg-gray-600 transition-colors ${
                        size === pageSize ? 'bg-blue-600 text-slate-700 dark:text-white' : 'text-slate-400'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Controles de paginación */}
        {totalPages > 1 && (
          <div className="flex items-center gap-2">
            {/* Botón Anterior */}
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1 || loading}
              className="px-3 py-1 text-xs border border-gray-300 dark:border-gray-400 dark:border-gray-600 rounded text-slate-400 dark:text-slate-500 hover:border-blue-400 hover:text-blue-500 dark:text-blue-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              ← Anterior
            </button>

            {/* Números de página */}
            <div className="flex gap-1">
              {getVisiblePages().map((page, index) => (
                <div key={index}>
                  {page === '...' ? (
                    <span className="px-2 py-1 text-xs text-slate-400 dark:text-slate-500">...</span>
                  ) : (
                    <button
                      onClick={() => handlePageChange(page as number)}
                      disabled={loading}
                      className={`px-3 py-1 text-xs border rounded transition-colors ${
                        page === currentPage
                          ? 'bg-blue-600 text-slate-700 dark:text-white border-blue-600'
                          : 'border-gray-300 dark:border-gray-400 dark:border-gray-600 text-slate-400 dark:text-slate-500 hover:border-blue-400 hover:text-blue-500 dark:text-blue-200 disabled:opacity-30 disabled:cursor-not-allowed'
                      }`}
                    >
                      {page}
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Botón Siguiente */}
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages || loading}
              className="px-3 py-1 text-xs border border-gray-300 dark:border-gray-400 dark:border-gray-600 rounded text-slate-400 dark:text-slate-500 hover:border-blue-400 hover:text-blue-500 dark:text-blue-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              Siguiente →
            </button>

            {/* Input para ir a página específica */}
            <div className="flex items-center gap-1 ml-2">
              <span className="text-xs text-slate-400 dark:text-slate-500">Ir a:</span>
              <input
                type="number"
                min="1"
                max={totalPages}
                value={currentPage}
                onChange={(e) => {
                  const page = parseInt(e.target.value);
                  if (!isNaN(page) && page >= 1 && page <= totalPages) {
                    handlePageChange(page);
                  }
                }}
                disabled={loading}
                className="w-12 px-2 py-1 text-xs border border-gray-300 dark:border-gray-400 dark:border-gray-600 rounded text-center text-slate-400 dark:text-slate-500 bg-gray-200 dark:bg-gray-300 dark:bg-gray-700 focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 disabled:opacity-30"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
