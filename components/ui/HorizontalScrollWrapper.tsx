"use client";

import React, { useRef, useState, useEffect, useCallback } from 'react';

interface HorizontalScrollWrapperProps {
  children: React.ReactNode;
  className?: string;
}

export const HorizontalScrollWrapper: React.FC<HorizontalScrollWrapperProps> = ({
  children,
  className = "",
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = useCallback(() => {
    const element = scrollRef.current;
    if (!element) return;

    const { scrollLeft, scrollWidth, clientWidth } = element;
    setCanScrollLeft(scrollLeft > 0);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1);
  }, []);

  useEffect(() => {
    checkScroll();
    const element = scrollRef.current;
    if (element) {
      element.addEventListener('scroll', checkScroll);
      window.addEventListener('resize', checkScroll);
    }
    return () => {
      if (element) {
        element.removeEventListener('scroll', checkScroll);
        window.removeEventListener('resize', checkScroll);
      }
    };
  }, [checkScroll]);

  const scroll = useCallback((direction: 'left' | 'right') => {
    const element = scrollRef.current;
    if (!element) return;

    const scrollAmount = 300;
    element.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  }, []);

  return (
    <div className={`relative ${className}`}>
      {/* Indicador de scroll izquierdo */}
      <div
        className={`absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-slate-200/80 dark:from-slate-900/80 to-transparent pointer-events-none z-20 transition-opacity duration-300 ${
          canScrollLeft ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Indicador de scroll derecho */}
      <div
        className={`absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-slate-200/80 dark:from-slate-900/80 to-transparent pointer-events-none z-20 transition-opacity duration-300 ${
          canScrollRight ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Botón navegación izquierda */}
      <button
        onClick={() => scroll('left')}
        className={`absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 dark:bg-slate-800/90 border border-slate-300 dark:border-slate-600 shadow-lg flex items-center justify-center transition-all duration-200 hover:scale-110 hover:bg-white dark:hover:bg-slate-700 z-30 ${
          canScrollLeft ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-label="Desplazar a la izquierda"
      >
        <svg
          className="w-4 h-4 text-slate-600 dark:text-slate-300"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 19l-7-7 7-7"
          />
        </svg>
      </button>

      {/* Botón navegación derecha */}
      <button
        onClick={() => scroll('right')}
        className={`absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 dark:bg-slate-800/90 border border-slate-300 dark:border-slate-600 shadow-lg flex items-center justify-center transition-all duration-200 hover:scale-110 hover:bg-white dark:hover:bg-slate-700 z-30 ${
          canScrollRight ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-label="Desplazar a la derecha"
      >
        <svg
          className="w-4 h-4 text-slate-600 dark:text-slate-300"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 5l7 7-7 7"
          />
        </svg>
      </button>

      {/* Contenedor scrollable */}
      <div
        ref={scrollRef}
        className="overflow-x-auto scrollbar-custom"
      >
        {children}
      </div>
    </div>
  );
};
