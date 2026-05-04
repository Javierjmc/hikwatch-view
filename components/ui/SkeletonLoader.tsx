import React from 'react';

interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'rectangular' | 'circular';
  width?: string | number;
  height?: string | number;
  lines?: number; // Para variant 'text'
}

export const Skeleton: React.FC<SkeletonProps> = ({
  className = '',
  variant = 'text',
  width,
  height,
  lines = 1
}) => {
  const baseClasses = 'animate-pulse bg-gradient-to-r from-slate-200 via-slate-300 to-slate-200 bg-[length:200%_100%]';
  const animationStyle = {
    animation: 'shimmer 1.5s ease-in-out infinite'
  };

  const getVariantClasses = () => {
    switch (variant) {
      case 'text':
        return 'h-4 rounded';
      case 'rectangular':
        return 'rounded-md';
      case 'circular':
        return 'rounded-full';
      default:
        return 'h-4 rounded';
    }
  };

  const getStyle = () => {
    const style: React.CSSProperties = { ...animationStyle };
    
    if (width) style.width = typeof width === 'number' ? `${width}px` : width;
    if (height) style.height = typeof height === 'number' ? `${height}px` : height;
    
    return style;
  };

  if (variant === 'text' && lines > 1) {
    return (
      <div className={`space-y-2 ${className}`}>
        {Array.from({ length: lines }, (_, index) => (
          <div
            key={index}
            className={`${baseClasses} ${getVariantClasses()}`}
            style={{
              ...getStyle(),
              width: index === lines - 1 ? '70%' : width // Última línea más corta
            }}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      className={`${baseClasses} ${getVariantClasses()} ${className}`}
      style={getStyle()}
    />
  );
};

// Componente específico para tabla de tarjeta de tiempo
export const TarjetaTiempoTableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      {/* Header skeleton */}
      <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center justify-between">
          <Skeleton width="200px" height="24px" />
          <div className="flex gap-2">
            <Skeleton width="80px" height="32px" variant="rectangular" />
            <Skeleton width="80px" height="32px" variant="rectangular" />
          </div>
        </div>
      </div>

      {/* Table header */}
      <div className="px-6 py-3 bg-gray-50 border-b border-gray-200">
        <div className="grid grid-cols-12 gap-4 text-xs font-medium text-gray-500 uppercase tracking-wider">
          <div className="col-span-3">
            <Skeleton width="60px" height="16px" />
          </div>
          <div className="col-span-2">
            <Skeleton width="50px" height="16px" />
          </div>
          <div className="col-span-2">
            <Skeleton width="40px" height="16px" />
          </div>
          <div className="col-span-2">
            <Skeleton width="45px" height="16px" />
          </div>
          <div className="col-span-2">
            <Skeleton width="55px" height="16px" />
          </div>
          <div className="col-span-1">
            <Skeleton width="35px" height="16px" />
          </div>
        </div>
      </div>

      {/* Table rows skeleton */}
      <div className="divide-y divide-gray-200">
        {Array.from({ length: rows }, (_, index) => (
          <div key={index} className="px-6 py-4 hover:bg-gray-50 transition-colors">
            <div className="grid grid-cols-12 gap-4 items-center">
              {/* Employee info */}
              <div className="col-span-3">
                <div className="flex items-center gap-3">
                  <Skeleton 
                    width="40px" 
                    height="40px" 
                    variant="circular" 
                    className="flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <Skeleton width="120px" height="16px" className="mb-1" />
                    <Skeleton width="80px" height="12px" />
                  </div>
                </div>
              </div>

              {/* Organization */}
              <div className="col-span-2">
                <Skeleton width="100px" height="14px" lines={2} />
              </div>

              {/* Status */}
              <div className="col-span-2">
                <Skeleton width="60px" height="28px" variant="rectangular" />
              </div>

              {/* Entry time */}
              <div className="col-span-2">
                <Skeleton width="45px" height="14px" />
              </div>

              {/* Exit time */}
              <div className="col-span-2">
                <Skeleton width="45px" height="14px" />
              </div>

              {/* Hours worked */}
              <div className="col-span-1">
                <Skeleton width="35px" height="14px" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination skeleton */}
      <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
        <div className="flex items-center justify-between">
          <Skeleton width="150px" height="16px" />
          <div className="flex gap-1">
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton 
                key={index}
                width="32px" 
                height="32px" 
                variant="rectangular" 
                className="rounded"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Componente skeleton para tarjetas KPI
export const KpiCardsSkeleton: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <Skeleton width="40px" height="40px" variant="circular" />
            <Skeleton width="60px" height="20px" />
          </div>
          <div className="space-y-2">
            <Skeleton width="80px" height="28px" />
            <Skeleton width="100px" height="14px" />
            <Skeleton width="120px" height="12px" />
          </div>
        </div>
      ))}
    </div>
  );
};

// Componente skeleton para filtros
export const FiltersSkeleton: React.FC = () => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 space-y-4">
      <div className="flex items-center justify-between">
        <Skeleton width="150px" height="24px" />
        <Skeleton width="60px" height="32px" variant="rectangular" />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="space-y-2">
          <Skeleton width="100px" height="16px" />
          <Skeleton width="100%" height="40px" variant="rectangular" />
        </div>
        <div className="space-y-2">
          <Skeleton width="80px" height="16px" />
          <Skeleton width="100%" height="40px" variant="rectangular" />
        </div>
        <div className="space-y-2">
          <Skeleton width="90px" height="16px" />
          <Skeleton width="100%" height="40px" variant="rectangular" />
        </div>
        <div className="space-y-2">
          <Skeleton width="110px" height="16px" />
          <Skeleton width="100%" height="40px" variant="rectangular" />
        </div>
      </div>
    </div>
  );
};

// Componente skeleton para página completa
export const PageSkeleton: React.FC<{ showFilters?: boolean }> = ({ 
  showFilters = true 
}) => {
  return (
    <div className="min-h-screen bg-gray-50 p-6 space-y-6">
      {/* Header */}
      <div className="mb-8">
        <Skeleton width="300px" height="36px" className="mb-2" />
        <Skeleton width="400px" height="20px" />
      </div>

      {/* Filters */}
      {showFilters && <FiltersSkeleton />}

      {/* KPI Cards */}
      <KpiCardsSkeleton />

      {/* Table */}
      <TarjetaTiempoTableSkeleton rows={10} />
    </div>
  );
};

// Componente skeleton inline para contenido dinámico
export const InlineSkeleton: React.FC<{
  show?: boolean;
  children: React.ReactNode;
  className?: string;
}> = ({ show, children, className = '' }) => {
  if (!show) return <>{children}</>;

  return (
    <div className={`animate-pulse ${className}`}>
      <div className="bg-gradient-to-r from-slate-200 via-slate-300 to-slate-200 bg-[length:200%_100%] rounded"
           style={{ animation: 'shimmer 1.5s ease-in-out infinite' }}>
        <div className="opacity-0">{children}</div>
      </div>
    </div>
  );
};

// Estilos CSS para animación shimmer
export const shimmerStyles = `
  @keyframes shimmer {
    0% {
      background-position: -200% 0;
    }
    100% {
      background-position: 200% 0;
    }
  }
`;

export default Skeleton;
