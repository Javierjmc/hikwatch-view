"use client";

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { TabNavigation, TabType } from './TabNavigation';
import { CardBar } from './CardBar';
import { ResumenTab } from './dashboard/tabs/ResumenTab';
import { TarjetaTiempoTab } from './dashboard/tabs/TarjetaTiempoTab';
import { HorasTrabajadasTab } from './dashboard/tabs/HorasTrabajadasTab';
import { LlegadasTardiasTab } from './dashboard/tabs/LlegadasTardiasTab';
import { AusenciasTab } from './dashboard/tabs/AusenciasTab';

export const Dashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('resumen');

  // Debug: Mostrar estado activo en consola
  React.useEffect(() => {
    console.log('Tab activa en Dashboard:', activeTab);
  }, [activeTab]);

  // Manejador robusto para cambio de pestañas
  const handleTabChange = React.useCallback((tabId: TabType) => {
    console.log('Cambiando a tab:', tabId);
    setActiveTab(tabId);
  }, []);

  const renderActiveTab = () => {
    console.log('Renderizando tab con activeTab:', activeTab);
    switch (activeTab) {
      case 'resumen':
        return <ResumenTab />;
      case 'tarjeta':
        return <TarjetaTiempoTab />;
      case 'horas':
        return <HorasTrabajadasTab />;
      case 'tarde':
        return <LlegadasTardiasTab />;
      case 'ausencias':
        return <AusenciasTab />;
      default:
        return <ResumenTab />;
    }
  };

  return (
    <div id="dashboard-content" className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* KPIs fuera del menú de tabs */}
        <div className="mb-8">
          <CardBar />
        </div>
        
        <TabNavigation activeTab={activeTab} onTabChange={handleTabChange} />
        <div className="mt-8">
          {renderActiveTab()}
        </div>
      </div>
    </div>
  );
};
