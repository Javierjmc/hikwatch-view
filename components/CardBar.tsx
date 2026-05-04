"use client"
import { KpiCard } from "./index";
import { useKpiData } from "../hooks/useKpiData";

export const CardBar: React.FC = () => {
  const { data: kpiData, loading, error } = useKpiData();

  // Si hay error o está cargando, mostrar datos estáticos como fallback
  const displayData = kpiData || {
    totalEmpleados: {
      id: 1,
      title: "Total Empleados",
      value: "1728",
      variation: 2.0,
      subtitle: "Registrados en sistema",
      realData: {
        currentValue: 1728,
        previousValue: 1693,
        trend: 'up' as const,
        percentageChange: 2.0
      }
    },
    asistenciaNormal: {
      id: 2,
      title: "Asistencia Normal",
      value: "383",
      variation: 86.0,
      subtitle: "22.2% del total",
      realData: {
        currentValue: 383,
        previousValue: 206,
        trend: 'up' as const,
        percentageChange: 86.0
      }
    },
    ausentes: {
      id: 3,
      title: "Ausentes",
      value: "1313",
      variation: -7.3,
      subtitle: "76.0% del total",
      realData: {
        currentValue: 1313,
        previousValue: 1416,
        trend: 'down' as const,
        percentageChange: -7.3
      }
    },
    llegadasTardias: {
      id: 4,
      title: "Llegadas Tardías",
      value: "32",
      variation: -5.6,
      subtitle: "1.9% del total",
      realData: {
        currentValue: 32,
        previousValue: 34,
        trend: 'down' as const,
        percentageChange: -5.6
      }
    },
    porcentajePresencia: {
      id: 5,
      title: "% Presencia",
      value: "24.0%",
      variation: 0,
      subtitle: "Normal + Tardanzas",
      realData: {
        currentValue: 24.0,
        previousValue: 24.0,
        trend: 'stable' as const,
        percentageChange: 0
      }
    }
  };

  const kpiArray = [
    displayData.totalEmpleados,
    displayData.asistenciaNormal,
    displayData.ausentes,
    displayData.llegadasTardias,
    displayData.porcentajePresencia
  ];

  return (
    <div className="px-8 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            {
                kpiArray.map(kpi => (
                  <KpiCard 
                    key={kpi.id} 
                    title={kpi.title} 
                    value={kpi.value} 
                    variation={kpi.variation}
                    subtitle={kpi.subtitle}
                    loading={loading}
                    realData={kpi.realData}
                  />
                ))
            }
        </div>
    </div>
  )
}
