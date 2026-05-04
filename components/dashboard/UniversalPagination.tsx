"use client";

import React, { useState } from 'react';

interface UniversalPaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  loading?: boolean;
  showPageSizeSelector?: boolean;
}

export const UniversalPagination: React.FC<UniversalPaginationProps> = ({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  loading = false,
  showPageSizeSelector = true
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
    if (onPageSizeChange) {
      onPageSizeChange(newSize);
    }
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
    <div className="relative p-6 border-t border-gray-200 dark:border-slate-700/50 bg-gradient-to-r from-slate-100 dark:from-slate-800/30 to-white dark:to-slate-900/80">
      <div className="flex justify-between items-center">
        {/* Información de registros */}
        <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
          <div className="font-mono text-xs text-slate-400 dark:text-slate-500">
            Mostrando {startItem}-{endItem} de {totalItems} registros
          </div>
          
          {/* Selector de tamaño de página */}
          {showPageSizeSelector && onPageSizeChange && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 dark:text-slate-500">Registros por página:</span>
              <div className="relative">
                <button
                  onClick={() => setShowPageSelector(!showPageSelector)}
                  disabled={loading}
                  className="px-2 py-1 text-xs border border-gray-200 dark:border-slate-700/50 rounded text-slate-400 hover:border-blue-500/50 hover:text-blue-700 dark:text-blue-300 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  {pageSize}
                  <span className="ml-1">▼</span>
                </button>
                
                {showPageSelector && (
                  <div className="absolute bottom-full mb-2 left-0 bg-slate-200 dark:bg-slate-200 dark:bg-slate-800 border border-gray-200 dark:border-slate-700/50 rounded shadow-lg z-50">
                    {pageSizeOptions.map(size => (
                      <button
                        key={size}
                        onClick={() => handlePageSizeChange(size)}
                        className={`block w-full px-3 py-1 text-xs text-left hover:bg-[var(--foreground-subtle)] transition-colors ${
                          size === pageSize ? 'bg-blue-600 text-slate-700 dark:text-white' : 'text-slate-700 dark:text-white'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Controles de paginación */}
        {totalPages > 1 && (
          <div className="flex items-center gap-2">
            {/* Botón Anterior */}
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1 || loading}
              className="px-4 py-2 text-xs border border-gray-200 dark:border-slate-700/50 rounded-xl text-slate-400 hover:border-blue-500/50 hover:text-blue-700 dark:text-blue-300 hover:bg-blue-500/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200 font-semibold"
            >
              <div className="flex items-center gap-2">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                <span>Anterior</span>
              </div>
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
                          : 'border-gray-200 dark:border-slate-700/50 text-slate-400 hover:border-blue-500/50 hover:text-blue-700 dark:text-blue-300 disabled:opacity-30 disabled:cursor-not-allowed'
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
              className="px-4 py-2 text-xs border border-gray-200 dark:border-slate-700/50 rounded-xl text-slate-400 hover:border-blue-500/50 hover:text-blue-700 dark:text-blue-300 hover:bg-blue-500/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200 font-semibold"
            >
              <div className="flex items-center gap-2">
                <span>Siguiente</span>
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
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
                className="w-12 px-2 py-1 text-xs border border-gray-200 dark:border-slate-700/50 rounded text-center text-slate-400 bg-slate-200 dark:bg-slate-200 dark:bg-slate-800 focus:outline-none focus:border-blue-500/50 disabled:opacity-30"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
