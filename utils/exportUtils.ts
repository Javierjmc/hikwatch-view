import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import * as XLSX from 'xlsx';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

// Interface para los datos de empleados
interface Employee {
  id: string;
  name: string;
  empresa: string;
  gerencia: string;
  departamento: string;
  estado: 'Normal' | 'Ausente' | 'Tardanza';
  horasTrabajadas: number;
  nivelTardanza: 'Leve' | 'Moderado' | 'Severo' | 'Crítico' | null;
}

// Interface para datos jerárquicos
interface HierarchicalData {
  empresas: Array<{
    id: string;
    name: string;
    gerencias: Array<{
      id: string;
      name: string;
      departamentos: Array<{
        id: string;
        name: string;
      }>;
    }>;
  }>;
}

// Interface para estadísticas
interface Statistics {
  total: number;
  normal: number;
  ausente: number;
  tardanza: number;
  avgHoras: string;
  normalPercentage: string;
  ausentePercentage: string;
  tardanzaPercentage: string;
}

/**
 * Exportar contenido HTML a PDF con diseño profesional mejorado
 */
export const exportToPDF = async (
  elementId: string,
  filename: string = 'dashboard-export.pdf',
  filteredData?: any[],
  filters?: any
): Promise<void> => {
  try {
    console.log(`Buscando elemento con ID: ${elementId}`);
    
    // Crear PDF para impresión (blanco y negro, sin colores)
    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
      compress: true
    });

    // Configurar fuentes para impresión
    pdf.setFont('helvetica');
    pdf.setTextColor(0, 0, 0); // Solo negro
    
    // Título dinámico según filtros
    const title = 'REPORTE DE ASISTENCIA';
    let subtitle = '';
    if (filters) {
      const titleParts = [];
      if (filters.gerencia) titleParts.push(filters.gerencia);
      if (filters.departamento) titleParts.push(filters.departamento);
      if (filters.fechaInicio && filters.fechaFin) {
        titleParts.push(`${filters.fechaInicio} - ${filters.fechaFin}`);
      }
      if (titleParts.length > 0) {
        subtitle = titleParts.join(' - ');
      }
    }
    
    // Encabezado
    pdf.setFontSize(16);
    pdf.text(title, 148.5, 18, { align: 'center' });
    
    if (subtitle) {
      pdf.setFontSize(11);
      pdf.setTextColor(100, 100, 100);
      pdf.text(subtitle, 148.5, 25, { align: 'center' });
      pdf.setTextColor(0, 0, 0); // Reset color
    }
    
    pdf.setFontSize(10);
    const fecha = new Date().toLocaleString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    pdf.text(`Fecha: ${fecha}`, 20, 30);
    
    // Estadísticas simples
    let stats = {
      total: 0,
      normal: 0,
      ausente: 0,
      tardanza: 0,
      avgHoras: 0
    };
    
    if (filteredData && filteredData.length > 0) {
      const total = filteredData.length;
      const normal = filteredData.filter(item => item.estado === 'Normal').length;
      const ausente = filteredData.filter(item => item.estado === 'Ausente').length;
      const tardanza = filteredData.filter(item => item.estado === 'Tarde').length;
      const avgHoras = filteredData.reduce((sum, item) => sum + item.horasTrabajadas, 0) / total || 0;
      
      stats = { total, normal, ausente, tardanza, avgHoras };
    }
    
    // Tabla de resumen simple
    let yPosition = 50;
    pdf.setFontSize(12);
    pdf.text('RESUMEN', 20, yPosition);
    yPosition += 10;
    
    pdf.setFontSize(10);
    pdf.text(`Total Empleados: ${stats.total}`, 25, yPosition);
    yPosition += 6;
    pdf.text(`Normales: ${stats.normal} (${((stats.normal/stats.total)*100).toFixed(1)}%)`, 25, yPosition);
    yPosition += 6;
    pdf.text(`Ausentes: ${stats.ausente} (${((stats.ausente/stats.total)*100).toFixed(1)}%)`, 25, yPosition);
    yPosition += 6;
    pdf.text(`Tardanza: ${stats.tardanza} (${((stats.tardanza/stats.total)*100).toFixed(1)}%)`, 25, yPosition);
    yPosition += 6;
    pdf.text(`Promedio Horas: ${stats.avgHoras.toFixed(1)}`, 25, yPosition);
    yPosition += 15;
    
    // Tabla de datos principal
    if (filteredData && filteredData.length > 0) {
      pdf.setFontSize(12);
      pdf.text('DETALLE DE REGISTROS', 20, yPosition);
      yPosition += 12;
      
      // Encabezados de tabla
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'bold');
      
      const headers = ['ID', 'Empleado', 'Gerencia', 'Departamento', 'Estado', 'Entrada', 'Salida', 'Horas'];
      const headerWidths = [15, 42, 50, 55, 20, 25, 25, 25]; // Sum = 257
      let xPos = 20;
      
      headers.forEach((header, index) => {
        pdf.text(header, xPos, yPosition);
        xPos += headerWidths[index];
      });
      
      yPosition += 8;
      pdf.setFont('helvetica', 'normal');
      
      // Datos de la tabla
      filteredData.slice(0, 50).forEach((record, index) => {
        if (yPosition > 190) {
          pdf.addPage();
          yPosition = 30;
          
          // Repetir encabezados en nueva página
          pdf.setFont('helvetica', 'bold');
          xPos = 20;
          headers.forEach((header, index) => {
            pdf.text(header, xPos, yPosition);
            xPos += headerWidths[index];
          });
          yPosition += 8;
          pdf.setFont('helvetica', 'normal');
        }
        
        const truncate = (str: string, maxLen: number) => 
          str.length > maxLen ? str.substring(0, maxLen - 3) + '...' : str;

        // Datos del registro
        xPos = 20;
        const rowData = [
          truncate(record.employee.id, 12),
          truncate(record.employee.name, 26),
          truncate(record.employee.gerencia || 'N/A', 35),
          truncate(record.employee.department || 'N/A', 40),
          truncate(record.estado === 'Tarde' ? 'Tardanza' : record.estado, 15),
          record.entrada,
          record.salida,
          `${record.horasTrabajadas}h`
        ];
        
        rowData.forEach((data, index) => {
          pdf.text(data.toString(), xPos, yPosition);
          xPos += headerWidths[index];
        });
        
        yPosition += 6;
      });
      
      if (filteredData.length > 50) {
        yPosition += 8;
        pdf.setFontSize(9);
        pdf.text(`... y ${filteredData.length - 50} registros más (mostrados los primeros 50)`, 20, yPosition);
      }
    } else {
      pdf.setFontSize(12);
      pdf.text('No se encontraron datos con los filtros seleccionados', 20, yPosition);
    }
    
    console.log('PDF para impresión generado exitosamente');
    pdf.save(filename);
  } catch (error) {
    console.error('Error exporting to PDF:', error);
    throw error;
  }
};

/**
 * Exportar datos de empleados a Excel con diseño mejorado
 */
export const exportToExcel = (
  employees: Employee[],
  hierarchicalData: HierarchicalData,
  statistics: Statistics,
  filename: string = 'dashboard-export.xlsx'
): void => {
  try {
    // Crear workbook
    const wb = XLSX.utils.book_new();

    // Hoja 1: Portada y Resumen Ejecutivo
    const coverData = [
      ['HIKWATCH DASHBOARD'],
      ['REPORTE DE ASISTENCIA Y CONTROL HORARIO'],
      [],
      [`Fecha de Generación: ${format(new Date(), 'dd \de MMMM \de yyyy HH:mm', { locale: es })}`],
      [],
      ['RESUMEN EJECUTIVO'],
      [],
      ['Métrica', 'Valor', 'Porcentaje', 'Indicador'],
      ['Total Empleados', statistics.total.toString(), '100%', '👥'],
      ['Empleados Normales', statistics.normal.toString(), `${statistics.normalPercentage}%`, '✅'],
      ['Empleados Ausentes', statistics.ausente.toString(), `${statistics.ausentePercentage}%`, '❌'],
      ['Empleados con Tardanza', statistics.tardanza.toString(), `${statistics.tardanzaPercentage}%`, '⏰'],
      ['Promedio Horas Trabajadas', `${statistics.avgHoras}h`, '-', '⏱️'],
      [],
      ['KPIs CLAVE'],
      [],
      ['Tasa de Asistencia', `${statistics.normalPercentage}%`, 'Meta: >90%', parseFloat(statistics.normalPercentage) >= 90 ? '✅' : '⚠️'],
      ['Tasa de Ausentismo', `${statistics.ausentePercentage}%`, 'Meta: <5%', parseFloat(statistics.ausentePercentage) <= 5 ? '✅' : '⚠️'],
      ['Tasa de Tardanza', `${statistics.tardanzaPercentage}%`, 'Meta: <10%', parseFloat(statistics.tardanzaPercentage) <= 10 ? '✅' : '⚠️']
    ];
    
    const wsCover = XLSX.utils.aoa_to_sheet(coverData);
    
    // Aplicar estilos a la portada
    const wsCoverRange = XLSX.utils.decode_range(wsCover['!ref'] || 'A1:D1');
    for (let row = 0; row <= wsCoverRange.e.r; row++) {
      for (let col = 0; col <= wsCoverRange.e.c; col++) {
        const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
        const cell = wsCover[cellAddress];
        if (!cell) continue;
        
        // Títulos principales
        if (row === 0) {
          cell.s = {
            font: { sz: 24, bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: '2E7D32' } },
            alignment: { horizontal: 'center', vertical: 'center' }
          };
        } else if (row === 1) {
          cell.s = {
            font: { sz: 16, bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: '388E3C' } },
            alignment: { horizontal: 'center', vertical: 'center' }
          };
        } else if (row === 5 || row === 14) {
          // Secciones
          cell.s = {
            font: { sz: 14, bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: '1976D2' } },
            alignment: { horizontal: 'center', vertical: 'center' }
          };
        } else if (row === 7) {
          // Encabezados de tabla
          cell.s = {
            font: { sz: 12, bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: '424242' } },
            alignment: { horizontal: 'center', vertical: 'center' }
          };
        } else if (row >= 8 && row <= 12) {
          // Datos de estadísticas
          cell.s = {
            font: { sz: 11 },
            fill: { fgColor: { rgb: 'F5F5F5' } },
            alignment: { horizontal: 'left', vertical: 'center' },
            border: {
              top: { style: 'thin', color: { rgb: 'E0E0E0' } },
              bottom: { style: 'thin', color: { rgb: 'E0E0E0' } },
              left: { style: 'thin', color: { rgb: 'E0E0E0' } },
              right: { style: 'thin', color: { rgb: 'E0E0E0' } }
            }
          };
        } else if (row >= 16 && row <= 18) {
          // KPIs
          const isGood = cell.v && cell.v.includes('✅');
          cell.s = {
            font: { sz: 11, bold: true },
            fill: { fgColor: { rgb: isGood ? 'E8F5E9' : 'FFF3E0' } },
            alignment: { horizontal: 'left', vertical: 'center' },
            border: {
              top: { style: 'thin', color: { rgb: 'E0E0E0' } },
              bottom: { style: 'thin', color: { rgb: 'E0E0E0' } },
              left: { style: 'thin', color: { rgb: 'E0E0E0' } },
              right: { style: 'thin', color: { rgb: 'E0E0E0' } }
            }
          };
        }
      }
    }
    
    // Ajustar anchos de columna
    wsCover['!cols'] = [
      { wch: 25 }, { wch: 15 }, { wch: 12 }, { wch: 8 }
    ];
    
    XLSX.utils.book_append_sheet(wb, wsCover, 'Portada');

    // Hoja 2: Detalle de Empleados con formato mejorado
    const employeeData = [
      ['DETALLE DE EMPLEADOS'],
      [],
      ['ID', 'Nombre Completo', 'Empresa', 'Gerencia', 'Departamento', 'Estado', 'Horas Trabajadas', 'Nivel Tardanza', 'Indicador', 'Fecha Registro']
    ];

    employees.forEach((employee, index) => {
      const empresa = hierarchicalData.empresas.find(emp => emp.id === employee.empresa);
      const gerencia = empresa?.gerencias.find(g => g.id === employee.gerencia);
      const departamento = gerencia?.departamentos.find(d => d.id === employee.departamento);
      
      let indicador = '✅';
      if (employee.estado === 'Ausente') indicador = '❌';
      else if (employee.estado === 'Tardanza') {
        if (employee.nivelTardanza === 'Crítico') indicador = '🔴';
        else if (employee.nivelTardanza === 'Severo') indicador = '🟠';
        else if (employee.nivelTardanza === 'Moderado') indicador = '🟡';
        else indicador = '🟢';
      }

      employeeData.push([
        employee.id,
        employee.name,
        empresa?.name || 'Desconocida',
        gerencia?.name || 'Desconocida',
        departamento?.name || 'Desconocido',
        employee.estado,
        `${employee.horasTrabajadas}h`,
        employee.nivelTardanza || '-',
        indicador,
        format(new Date(), 'dd/MM/yyyy HH:mm')
      ]);
    });

    const wsEmployees = XLSX.utils.aoa_to_sheet(employeeData);
    
    // Aplicar estilos a la hoja de empleados
    const wsEmpRange = XLSX.utils.decode_range(wsEmployees['!ref'] || 'A1:J1');
    for (let row = 0; row <= wsEmpRange.e.r; row++) {
      for (let col = 0; col <= wsEmpRange.e.c; col++) {
        const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
        const cell = wsEmployees[cellAddress];
        if (!cell) continue;
        
        if (row === 0) {
          // Título principal
          cell.s = {
            font: { sz: 18, bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: '1565C0' } },
            alignment: { horizontal: 'center', vertical: 'center' }
          };
        } else if (row === 2) {
          // Encabezados
          cell.s = {
            font: { sz: 12, bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: '424242' } },
            alignment: { horizontal: 'center', vertical: 'center' },
            border: {
              top: { style: 'thin', color: { rgb: 'E0E0E0' } },
              bottom: { style: 'thin', color: { rgb: 'E0E0E0' } },
              left: { style: 'thin', color: { rgb: 'E0E0E0' } },
              right: { style: 'thin', color: { rgb: 'E0E0E0' } }
            }
          };
        } else if (row >= 3) {
          // Datos de empleados
          const estado = wsEmployees[XLSX.utils.encode_cell({ r: row, c: 5 })]?.v;
          let bgColor = 'FFFFFF';
          let fontColor = '000000';
          
          if (estado === 'Normal') {
            bgColor = 'E8F5E9';
            fontColor = '2E7D32';
          } else if (estado === 'Ausente') {
            bgColor = 'FFEBEE';
            fontColor = 'C62828';
          } else if (estado === 'Tardanza') {
            bgColor = 'FFF3E0';
            fontColor = 'F57C00';
          }
          
          cell.s = {
            font: { sz: 10, color: { rgb: fontColor } },
            fill: { fgColor: { rgb: bgColor } },
            alignment: { horizontal: 'left', vertical: 'center' },
            border: {
              top: { style: 'thin', color: { rgb: 'E0E0E0' } },
              bottom: { style: 'thin', color: { rgb: 'E0E0E0' } },
              left: { style: 'thin', color: { rgb: 'E0E0E0' } },
              right: { style: 'thin', color: { rgb: 'E0E0E0' } }
            }
          };
        }
      }
    }
    
    // Ajustar anchos de columna
    wsEmployees['!cols'] = [
      { wch: 8 }, { wch: 30 }, { wch: 20 }, { wch: 20 }, { wch: 20 }, 
      { wch: 12 }, { wch: 15 }, { wch: 15 }, { wch: 10 }, { wch: 18 }
    ];
    
    XLSX.utils.book_append_sheet(wb, wsEmployees, 'Empleados');

    // Hoja 3: Análisis por Departamento con gráficos
    const deptoStats: { [key: string]: { count: number; totalHours: number; normal: number; ausente: number; tardanza: number; avgHours: number } } = {};
    
    employees.forEach(employee => {
      const empresa = hierarchicalData.empresas.find(emp => emp.id === employee.empresa);
      const gerencia = empresa?.gerencias.find(g => g.id === employee.gerencia);
      const deptoName = gerencia?.departamentos.find(d => d.id === employee.departamento)?.name || 'Desconocido';
      
      if (!deptoStats[deptoName]) {
        deptoStats[deptoName] = { count: 0, totalHours: 0, normal: 0, ausente: 0, tardanza: 0, avgHours: 0 };
      }
      
      deptoStats[deptoName].count++;
      deptoStats[deptoName].totalHours += employee.horasTrabajadas;
      deptoStats[deptoName].avgHours = deptoStats[deptoName].totalHours / deptoStats[deptoName].count;
      
      if (employee.estado === 'Normal') deptoStats[deptoName].normal++;
      else if (employee.estado === 'Ausente') deptoStats[deptoName].ausente++;
      else if (employee.estado === 'Tardanza') deptoStats[deptoName].tardanza++;
    });

    const deptoData = [
      ['ANÁLISIS POR DEPARTAMENTO'],
      [],
      ['Departamento', 'Total Empleados', 'Horas Totales', 'Promedio Horas', 'Normales', 'Ausentes', 'Tardanza', '% Asistencia', 'Rendimiento', 'Estado']
    ];

    Object.entries(deptoStats).forEach(([depto, stats]) => {
      const asistenciaPercentage = ((stats.normal / stats.count) * 100).toFixed(1);
      let rendimiento = 'Excelente';
      let estado = '✅';
      let estadoColor = '4CAF50';
      
      if (parseFloat(asistenciaPercentage) < 70) {
        rendimiento = 'Crítico';
        estado = '🔴';
        estadoColor = 'F44336';
      } else if (parseFloat(asistenciaPercentage) < 85) {
        rendimiento = 'Regular';
        estado = '🟡';
        estadoColor = 'FF9800';
      } else if (parseFloat(asistenciaPercentage) < 95) {
        rendimiento = 'Bueno';
        estado = '🟢';
        estadoColor = '8BC34A';
      }

      deptoData.push([
        depto,
        stats.count.toString(),
        `${stats.totalHours}h`,
        `${stats.avgHours.toFixed(1)}h`,
        stats.normal.toString(),
        stats.ausente.toString(),
        stats.tardanza.toString(),
        `${asistenciaPercentage}%`,
        rendimiento,
        estado
      ]);
    });

    const wsDepto = XLSX.utils.aoa_to_sheet(deptoData);
    
    // Aplicar estilos a la hoja de departamentos
    const wsDeptoRange = XLSX.utils.decode_range(wsDepto['!ref'] || 'A1:J1');
    for (let row = 0; row <= wsDeptoRange.e.r; row++) {
      for (let col = 0; col <= wsDeptoRange.e.c; col++) {
        const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
        const cell = wsDepto[cellAddress];
        if (!cell) continue;
        
        if (row === 0) {
          // Título principal
          cell.s = {
            font: { sz: 18, bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: '7B1FA2' } },
            alignment: { horizontal: 'center', vertical: 'center' }
          };
        } else if (row === 2) {
          // Encabezados
          cell.s = {
            font: { sz: 11, bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: '424242' } },
            alignment: { horizontal: 'center', vertical: 'center' },
            border: {
              top: { style: 'thin', color: { rgb: 'E0E0E0' } },
              bottom: { style: 'thin', color: { rgb: 'E0E0E0' } },
              left: { style: 'thin', color: { rgb: 'E0E0E0' } },
              right: { style: 'thin', color: { rgb: 'E0E0E0' } }
            }
          };
        } else if (row >= 3) {
          // Datos de departamentos
          const rendimiento = wsDepto[XLSX.utils.encode_cell({ r: row, c: 8 })]?.v;
          let bgColor = 'FFFFFF';
          let fontColor = '000000';
          
          if (rendimiento === 'Excelente') {
            bgColor = 'E8F5E9';
            fontColor = '2E7D32';
          } else if (rendimiento === 'Bueno') {
            bgColor = 'F1F8E9';
            fontColor = '558B2F';
          } else if (rendimiento === 'Regular') {
            bgColor = 'FFF8E1';
            fontColor = 'F57F17';
          } else if (rendimiento === 'Crítico') {
            bgColor = 'FFEBEE';
            fontColor = 'C62828';
          }
          
          cell.s = {
            font: { sz: 10, color: { rgb: fontColor } },
            fill: { fgColor: { rgb: bgColor } },
            alignment: { horizontal: 'left', vertical: 'center' },
            border: {
              top: { style: 'thin', color: { rgb: 'E0E0E0' } },
              bottom: { style: 'thin', color: { rgb: 'E0E0E0' } },
              left: { style: 'thin', color: { rgb: 'E0E0E0' } },
              right: { style: 'thin', color: { rgb: 'E0E0E0' } }
            }
          };
        }
      }
    }
    
    // Ajustar anchos de columna
    wsDepto['!cols'] = [
      { wch: 25 }, { wch: 15 }, { wch: 12 }, { wch: 15 }, { wch: 10 }, 
      { wch: 10 }, { wch: 10 }, { wch: 12 }, { wch: 12 }, { wch: 8 }
    ];
    
    XLSX.utils.book_append_sheet(wb, wsDepto, 'Análisis Departamento');
    
    // Hoja 4: Gráficos y Métricas Avanzadas
    const chartsData = [
      ['MÉTRICAS AVANZADAS Y GRÁFICOS'],
      [],
      ['DISTRIBUCIÓN POR ESTADO'],
      [],
      ['Estado', 'Cantidad', 'Porcentaje', 'Visualización'],
      ['Normal', statistics.normal.toString(), `${statistics.normalPercentage}%`, generateBarChart(statistics.normalPercentage, '4CAF50')],
      ['Ausente', statistics.ausente.toString(), `${statistics.ausentePercentage}%`, generateBarChart(statistics.ausentePercentage, 'F44336')],
      ['Tardanza', statistics.tardanza.toString(), `${statistics.tardanzaPercentage}%`, generateBarChart(statistics.tardanzaPercentage, 'FF9800')],
      [],
      ['INDICADORES DE RENDIMIENTO'],
      [],
      ['Métrica', 'Valor Actual', 'Meta', 'Estado', 'Tendencia'],
      ['Asistencia', `${statistics.normalPercentage}%`, '>90%', parseFloat(statistics.normalPercentage) >= 90 ? '✅' : '⚠️', '📈'],
      ['Productividad Horaria', `${statistics.avgHoras}h`, '>7.5h', parseFloat(statistics.avgHoras) >= 7.5 ? '✅' : '⚠️', '📊'],
      ['Control Ausentismo', `${statistics.ausentePercentage}%`, '<5%', parseFloat(statistics.ausentePercentage) <= 5 ? '✅' : '⚠️', '📉'],
      [],
      ['RECOMENDACIONES'],
      [],
      generateRecommendations(statistics)
    ];
    
    const wsCharts = XLSX.utils.aoa_to_sheet(chartsData);
    
    // Aplicar estilos a la hoja de gráficos
    const wsChartsRange = XLSX.utils.decode_range(wsCharts['!ref'] || 'A1:E1');
    for (let row = 0; row <= wsChartsRange.e.r; row++) {
      for (let col = 0; col <= wsChartsRange.e.c; col++) {
        const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
        const cell = wsCharts[cellAddress];
        if (!cell) continue;
        
        if (row === 0) {
          cell.s = {
            font: { sz: 20, bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: 'FF6F00' } },
            alignment: { horizontal: 'center', vertical: 'center' }
          };
        } else if (row === 2 || row === 10 || row === 17) {
          cell.s = {
            font: { sz: 14, bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: '455A64' } },
            alignment: { horizontal: 'center', vertical: 'center' }
          };
        } else if (row === 4 || row === 12) {
          cell.s = {
            font: { sz: 11, bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: '607D8B' } },
            alignment: { horizontal: 'center', vertical: 'center' }
          };
        }
      }
    }
    
    wsCharts['!cols'] = [
      { wch: 20 }, { wch: 12 }, { wch: 12 }, { wch: 30 }, { wch: 10 }
    ];
    
    XLSX.utils.book_append_sheet(wb, wsCharts, 'Métricas Avanzadas');

    // Guardar archivo Excel
    XLSX.writeFile(wb, filename);
  } catch (error) {
    console.error('Error exporting to Excel:', error);
    throw error;
  }
};

// Funciones auxiliares para el PDF mejorado
const generateReportId = (): string => {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `RPT-${timestamp}-${random}`.toUpperCase();
};

const generatePDFRecommendations = (normalPercentage: number, ausentePercentage: number, tardanzaPercentage: number, avgHours: number): string[] => {
  const recommendations: string[] = [];
  
  if (normalPercentage < 90) {
    recommendations.push('⚠️ TASA DE ASISTENCIA POR DEBAJO DEL ÓPTIMO');
    recommendations.push('   - Implementar programas de incentivos por asistencia');
    recommendations.push('   - Revisar políticas de flexibilidad laboral');
    recommendations.push('   - Realizar encuestas de satisfacción');
  } else {
    recommendations.push('✅ TASA DE ASISTENCIA DENTRO DE RANGOS ÓPTIMOS');
    recommendations.push('   - Mantener políticas actuales');
  }
  
  if (ausentePercentage > 5) {
    recommendations.push('❌ AUSENTISMO ELEVADO DETECTADO');
    recommendations.push('   - Investigar causas raíz del ausentismo');
    recommendations.push('   - Implementar programa de bienestar');
    recommendations.push('   - Establecer seguimiento médico proactivo');
  }
  
  if (tardanzaPercentage > 10) {
    recommendations.push('⏰ TARDANZA REQUIERE ATENCIÓN INMEDIATA');
    recommendations.push('   - Optimizar horarios de entrada');
    recommendations.push('   - Revisar rutas de transporte');
    recommendations.push('   - Establecer políticas claras y consistentes');
  }
  
  if (avgHours < 7.5) {
    recommendations.push('📊 PRODUCTIVIDAD HORARIA POR DEBAJO DE META');
    recommendations.push('   - Identificar tareas no productivas');
    recommendations.push('   - Optimizar procesos de trabajo');
    recommendations.push('   - Implementar herramientas de automatización');
  }
  
  if (recommendations.length === 0) {
    recommendations.push('✅ TODOS LOS INDICADORES DENTRO DE RANGOS ÓPTIMOS');
    recommendations.push('   - Continuar monitoreando tendencias');
    recommendations.push('   - Mantener políticas actuales');
    recommendations.push('   - Preparar planes de mejora continua');
  }
  
  recommendations.push('');
  recommendations.push('PRÓXIMOS PASOS RECOMENDADOS:');
  recommendations.push('   - Reunión de seguimiento en 15 días');
  recommendations.push('   - Implementar dashboard en tiempo real');
  recommendations.push('   - Establecer metas trimestrales');
  
  return recommendations;
};

// Funciones auxiliares para el Excel mejorado
const generateBarChart = (percentage: string, color: string): string => {
  const value = parseFloat(percentage);
  const bars = Math.round(value / 10);
  const emptyBars = 10 - bars;
  return '█'.repeat(bars) + '░'.repeat(emptyBars);
};

const generateRecommendations = (statistics: Statistics): string[] => {
  const recommendations = [];
  
  if (parseFloat(statistics.normalPercentage) < 90) {
    recommendations.push('⚠️ La tasa de asistencia está por debajo del 90%');
    recommendations.push('   - Implementar programas de incentivos');
    recommendations.push('   - Revisar políticas de flexibilidad laboral');
  }
  
  if (parseFloat(statistics.ausentePercentage) > 5) {
    recommendations.push('❌ El ausentismo es elevado (>5%)');
    recommendations.push('   - Investigar causas de ausentismo');
    recommendations.push('   - Implementar seguimiento médico');
  }
  
  if (parseFloat(statistics.tardanzaPercentage) > 10) {
    recommendations.push('⏰ La tardanza requiere atención (>10%)');
    recommendations.push('   - Revisar horarios y rutas');
    recommendations.push('   - Establecer políticas claras');
  }
  
  if (parseFloat(statistics.avgHoras) < 7.5) {
    recommendations.push('📊 Productividad horaria baja (<7.5h)');
    recommendations.push('   - Optimizar procesos de trabajo');
    recommendations.push('   - Eliminar tareas no productivas');
  }
  
  if (recommendations.length === 0) {
    recommendations.push('✅ Todos los indicadores están dentro de los rangos óptimos');
    recommendations.push('   - Mantener las políticas actuales');
    recommendations.push('   - Continuar monitoreando tendencias');
  }
  
  return recommendations;
};

/**
 * Exportar gráficos a PDF (función alternativa)
 */
export const exportChartsToPDF = async (
  chartIds: string[],
  filename: string = 'charts-export.pdf'
): Promise<void> => {
  try {
    const pdf = new jsPDF('landscape', 'mm', 'a4');
    
    for (let i = 0; i < chartIds.length; i++) {
      const chartElement = document.getElementById(chartIds[i]);
      if (!chartElement) continue;

      const canvas = await html2canvas(chartElement, {
        scale: 2,
        backgroundColor: '#ffffff'
      });

      const imgData = canvas.toDataURL('image/png');
      const imgWidth = 280;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      if (i > 0) pdf.addPage();
      pdf.addImage(imgData, 'PNG', 10, 10, imgWidth, imgHeight);
    }

    pdf.save(filename);
  } catch (error) {
    console.error('Error exporting charts to PDF:', error);
    throw error;
  }
};

/**
 * Exportar datos de ausencias a PDF con formato de impresión (blanco y negro)
 */
export const exportAusenciasToPDF = async (
  filteredData: any[],
  filters: any,
  filename: string = 'ausencias-export.pdf'
): Promise<void> => {
  try {
    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
      compress: true
    });

    // Configurar fuentes para impresión (blanco y negro)
    pdf.setFont('helvetica');
    pdf.setTextColor(0, 0, 0);

    // Título dinámico según filtros
    const title = 'REPORTE DE AUSENCIAS';
    let subtitle = '';
    if (filters) {
      const titleParts = [];
      if (filters.direccion) titleParts.push(filters.direccion);
      if (filters.gerencia) titleParts.push(filters.gerencia);
      if (filters.departamento) titleParts.push(filters.departamento);
      if (filters.estado) titleParts.push(filters.estado);
      if (filters.fechaInicio && filters.fechaFin) {
        titleParts.push(`${filters.fechaInicio} - ${filters.fechaFin}`);
      }
      if (titleParts.length > 0) {
        subtitle = titleParts.join(' - ');
      }
    }

    // Encabezado con línea separadora
    pdf.setFontSize(20);
    pdf.setFont('helvetica', 'bold');
    pdf.text(title, 148.5, 18, { align: 'center' });

    if (subtitle) {
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(100, 100, 100);
      pdf.text(subtitle, 148.5, 25, { align: 'center' });
      pdf.setTextColor(0, 0, 0); // Reset color
    }

    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    const fecha = new Date().toLocaleString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    pdf.text(`Fecha de generación: ${fecha}`, 148.5, 30, { align: 'center' });

    // Línea separadora
    pdf.setDrawColor(200, 200, 200);
    pdf.line(20, 35, 277, 35);

    // Estadísticas de ausencias
    let stats = {
      total: 0,
      justificadas: 0,
      noJustificadas: 0
    };

    if (filteredData && filteredData.length > 0) {
      const total = filteredData.length;
      const justificadas = filteredData.filter(item => item.justificada === true).length;
      const noJustificadas = filteredData.filter(item => item.justificada === false).length;
      stats = { total, justificadas, noJustificadas };
    }

    // Tabla de resumen con mejor diseño
    let yPosition = 45;
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text('RESUMEN', 20, yPosition);
    yPosition += 10;

    // Caja de resumen
    pdf.setDrawColor(150, 150, 150);
    pdf.rect(20, yPosition - 5, 257, 25);
    
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Total de Registros: ${stats.total}`, 30, yPosition + 2);
    pdf.text(`Justificadas: ${stats.justificadas} (${stats.total > 0 ? ((stats.justificadas / stats.total) * 100).toFixed(1) : 0}%)`, 100, yPosition + 2);
    pdf.text(`No Justificadas: ${stats.noJustificadas} (${stats.total > 0 ? ((stats.noJustificadas / stats.total) * 100).toFixed(1) : 0}%)`, 200, yPosition + 2);
    yPosition += 35;

    // Tabla de datos principal
    if (filteredData && filteredData.length > 0) {
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text('DETALLE DE AUSENCIAS', 20, yPosition);
      yPosition += 12;

      // Línea separadora
      pdf.setDrawColor(200, 200, 200);
      pdf.line(20, yPosition - 5, 277, yPosition - 5);

      // Encabezados de tabla con fondo
      pdf.setFillColor(240, 240, 240);
      pdf.rect(20, yPosition, 257, 8, 'F');
      
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(0, 0, 0);

      const headers = ['ID', 'Empleado', 'Dirección', 'Gerencia', 'Departamento', 'Fecha', 'Motivo', 'Estado'];
      const headerWidths = [12, 38, 25, 37, 45, 25, 50, 25]; // Sum = 257
      let xPos = 20;

      headers.forEach((header, index) => {
        pdf.text(header, xPos + 2, yPosition + 5);
        xPos += headerWidths[index];
      });

      yPosition += 8;
      pdf.setFont('helvetica', 'normal');

      // Datos de la tabla con filas alternadas
      filteredData.forEach((record, index) => {
        if (yPosition > 185) {
          pdf.addPage();
          yPosition = 30;

          // Repetir encabezados en nueva página
          pdf.setFillColor(240, 240, 240);
          pdf.rect(20, yPosition, 257, 8, 'F');
          pdf.setFont('helvetica', 'bold');
          xPos = 20;
          headers.forEach((header, index) => {
            pdf.text(header, xPos + 2, yPosition + 5);
            xPos += headerWidths[index];
          });
          yPosition += 8;
          pdf.setFont('helvetica', 'normal');
        }

        // Fondo alternado para filas
        if (index % 2 === 0) {
          pdf.setFillColor(250, 250, 250);
          pdf.rect(20, yPosition, 257, 7, 'F');
        }

        const truncate = (str: string, maxLen: number) => 
          str.length > maxLen ? str.substring(0, maxLen - 3) + '...' : str;

        // Datos del registro
        xPos = 20;
        const rowData = [
          truncate(record.employee?.id || record.id || 'N/A', 10),
          truncate(record.employee?.name || record.nombre || 'N/A', 24),
          truncate(record.employee?.direccion || record.direccion || 'N/A', 18),
          truncate(record.employee?.gerencia || '', 25),
          truncate(record.employee?.department || '', 32),
          record.fecha || 'N/A',
          truncate(record.motivo || 'N/A', 36),
          record.justificada ? 'Justificada' : 'No Justificada'
        ];

        rowData.forEach((data, index) => {
          pdf.text(data.toString(), xPos + 2, yPosition + 5);
          xPos += headerWidths[index];
        });

        yPosition += 7;
      });
    } else {
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'normal');
      pdf.text('No se encontraron datos con los filtros seleccionados', 148.5, yPosition, { align: 'center' });
    }

    console.log('PDF de ausencias generado exitosamente');
    pdf.save(filename);
  } catch (error) {
    console.error('Error exporting ausencias to PDF:', error);
    throw error;
  }
};

/**
 * Exportar datos de llegadas tardías a PDF con formato de impresión (blanco y negro)
 */
export const exportLlegadasTardiasToPDF = async (
  filteredData: any[],
  filters: any,
  filename: string = 'llegadas-tardias-export.pdf'
): Promise<void> => {
  try {
    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
      compress: true
    });

    // Configurar fuentes para impresión (blanco y negro)
    pdf.setFont('helvetica');
    pdf.setTextColor(0, 0, 0);

    // Título dinámico según filtros
    const title = 'REPORTE DE LLEGADAS TARDÍAS';
    let subtitle = '';
    if (filters) {
      const titleParts = [];
      if (filters.direccion) titleParts.push(filters.direccion);
      if (filters.gerencia) titleParts.push(filters.gerencia);
      if (filters.departamento) titleParts.push(filters.departamento);
      if (filters.fechaInicio && filters.fechaFin) {
        titleParts.push(`${filters.fechaInicio} - ${filters.fechaFin}`);
      }
      if (titleParts.length > 0) {
        subtitle = titleParts.join(' - ');
      }
    }

    // Encabezado con línea separadora
    pdf.setFontSize(20);
    pdf.setFont('helvetica', 'bold');
    pdf.text(title, 148.5, 18, { align: 'center' });

    if (subtitle) {
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(100, 100, 100);
      pdf.text(subtitle, 148.5, 25, { align: 'center' });
      pdf.setTextColor(0, 0, 0); // Reset color
    }

    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    const fecha = new Date().toLocaleString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    pdf.text(`Fecha de generación: ${fecha}`, 148.5, 30, { align: 'center' });

    // Línea separadora
    pdf.setDrawColor(200, 200, 200);
    pdf.line(20, 35, 277, 35);

    // Estadísticas de llegadas tardías
    let stats = {
      total: 0,
      leve: 0,
      moderada: 0,
      severa: 0
    };

    if (filteredData && filteredData.length > 0) {
      const total = filteredData.length;
      const leve = filteredData.filter(item => {
        const tardanzaMinutos = parseInt(item.tardanza?.split(':')[0] || '0') * 60 + parseInt(item.tardanza?.split(':')[1] || '0');
        return tardanzaMinutos <= 15;
      }).length;
      const moderada = filteredData.filter(item => {
        const tardanzaMinutos = parseInt(item.tardanza?.split(':')[0] || '0') * 60 + parseInt(item.tardanza?.split(':')[1] || '0');
        return tardanzaMinutos > 15 && tardanzaMinutos <= 60;
      }).length;
      const severa = filteredData.filter(item => {
        const tardanzaMinutos = parseInt(item.tardanza?.split(':')[0] || '0') * 60 + parseInt(item.tardanza?.split(':')[1] || '0');
        return tardanzaMinutos > 60;
      }).length;
      stats = { total, leve, moderada, severa };
    }

    // Tabla de resumen con mejor diseño
    let yPosition = 45;
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text('RESUMEN', 20, yPosition);
    yPosition += 10;

    // Caja de resumen
    pdf.setDrawColor(150, 150, 150);
    pdf.rect(20, yPosition - 5, 257, 25);
    
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Total de Registros: ${stats.total}`, 30, yPosition + 2);
    pdf.text(`Leves (≤15 min): ${stats.leve} (${stats.total > 0 ? ((stats.leve / stats.total) * 100).toFixed(1) : 0}%)`, 100, yPosition + 2);
    pdf.text(`Moderadas (16-60 min): ${stats.moderada} (${stats.total > 0 ? ((stats.moderada / stats.total) * 100).toFixed(1) : 0}%)`, 200, yPosition + 2);
    pdf.text(`Severas (>60 min): ${stats.severa} (${stats.total > 0 ? ((stats.severa / stats.total) * 100).toFixed(1) : 0}%)`, 30, yPosition + 12);
    yPosition += 35;

    // Tabla de datos principal
    if (filteredData && filteredData.length > 0) {
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text('DETALLE DE LLEGADAS TARDÍAS', 20, yPosition);
      yPosition += 12;

      // Línea separadora
      pdf.setDrawColor(200, 200, 200);
      pdf.line(20, yPosition - 5, 277, yPosition - 5);

      // Encabezados de tabla con fondo
      pdf.setFillColor(240, 240, 240);
      pdf.rect(20, yPosition, 257, 8, 'F');
      
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(0, 0, 0);

      const headers = ['ID', 'Empleado', 'Dirección', 'Gerencia', 'Departamento', 'Fecha', 'H. Entrada', 'H. Esperada', 'Tardanza', 'Motivo', 'Estado'];
      const headerWidths = [10, 32, 22, 32, 36, 18, 18, 18, 15, 36, 20]; // Sum = 257
      let xPos = 20;

      headers.forEach((header, index) => {
        pdf.text(header, xPos + 2, yPosition + 5);
        xPos += headerWidths[index];
      });

      yPosition += 8;
      pdf.setFont('helvetica', 'normal');

      // Datos de la tabla con filas alternadas
      filteredData.forEach((record, index) => {
        if (yPosition > 185) {
          pdf.addPage();
          yPosition = 30;

          // Repetir encabezados en nueva página
          pdf.setFillColor(240, 240, 240);
          pdf.rect(20, yPosition, 257, 8, 'F');
          pdf.setFont('helvetica', 'bold');
          xPos = 20;
          headers.forEach((header, index) => {
            pdf.text(header, xPos + 2, yPosition + 5);
            xPos += headerWidths[index];
          });
          yPosition += 8;
          pdf.setFont('helvetica', 'normal');
        }

        // Fondo alternado para filas
        if (index % 2 === 0) {
          pdf.setFillColor(250, 250, 250);
          pdf.rect(20, yPosition, 257, 7, 'F');
        }

        const truncate = (str: string, maxLen: number) => 
          str.length > maxLen ? str.substring(0, maxLen - 3) + '...' : str;

        // Datos del registro
        xPos = 20;
        const orgParts = (record.organizacion || '').split('>').map((p: string) => p.trim());
        const gerencia = orgParts[1] || '';
        const departamento = orgParts[2] || '';
        
        // Calcular nivel de tardanza
        const tardanzaMinutos = parseInt(record.tardanza?.split(':')[0] || '0') * 60 + parseInt(record.tardanza?.split(':')[1] || '0');
        let nivel = 'Leve';
        if (tardanzaMinutos > 60) nivel = 'Severa';
        else if (tardanzaMinutos > 15) nivel = 'Moderada';

        const rowData = [
          truncate(record.id || 'N/A', 8),
          truncate(record.nombre || 'N/A', 22),
          truncate(record.direccion || 'N/A', 15),
          truncate(gerencia, 22),
          truncate(departamento, 25),
          record.fecha || 'N/A',
          record.entradaReal || 'N/A',
          record.horaNormal || 'N/A',
          record.tardanza || 'N/A',
          truncate('Sin especificar', 25),
          truncate(nivel, 15)
        ];

        rowData.forEach((data, index) => {
          pdf.text(data.toString(), xPos + 2, yPosition + 5);
          xPos += headerWidths[index];
        });

        yPosition += 7;
      });
    } else {
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'normal');
      pdf.text('No se encontraron datos con los filtros seleccionados', 148.5, yPosition, { align: 'center' });
    }

    console.log('PDF de llegadas tardías generado exitosamente');
    pdf.save(filename);
  } catch (error) {
    console.error('Error exporting llegadas tardías to PDF:', error);
    throw error;
  }
};

/**
 * Exportar datos de horas trabajadas a PDF con formato de impresión (blanco y negro)
 */
export const exportHorasTrabajadasToPDF = async (
  filteredData: any[],
  filters: any,
  filename: string = 'horas-trabajadas-export.pdf'
): Promise<void> => {
  try {
    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
      compress: true
    });

    // Configurar fuentes para impresión (blanco y negro)
    pdf.setFont('helvetica');
    pdf.setTextColor(0, 0, 0);

    // Título dinámico según filtros
    const title = 'REPORTE DE HORAS TRABAJADAS';
    let subtitle = '';
    if (filters) {
      const titleParts = [];
      if (filters.direccion) titleParts.push(filters.direccion);
      if (filters.gerencia) titleParts.push(filters.gerencia);
      if (filters.departamento) titleParts.push(filters.departamento);
      if (filters.fechaInicio && filters.fechaFin) {
        titleParts.push(`${filters.fechaInicio} - ${filters.fechaFin}`);
      }
      if (titleParts.length > 0) {
        subtitle = titleParts.join(' - ');
      }
    }

    // Encabezado con línea separadora
    pdf.setFontSize(20);
    pdf.setFont('helvetica', 'bold');
    pdf.text(title, 148.5, 18, { align: 'center' });

    if (subtitle) {
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(100, 100, 100);
      pdf.text(subtitle, 148.5, 25, { align: 'center' });
      pdf.setTextColor(0, 0, 0); // Reset color
    }

    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    const fecha = new Date().toLocaleString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    pdf.text(`Fecha de generación: ${fecha}`, 148.5, 30, { align: 'center' });

    // Línea separadora
    pdf.setDrawColor(200, 200, 200);
    pdf.line(20, 35, 277, 35);

    // Estadísticas de horas trabajadas
    let stats = {
      total: 0,
      completo: 0,
      parcial: 0,
      insuficiente: 0,
      conNovedades: 0
    };

    if (filteredData && filteredData.length > 0) {
      const total = filteredData.length;
      const completo = filteredData.filter(item => {
        const totalMinutes = parseInt(item.total?.split(':')[0] || '0') * 60 + parseInt(item.total?.split(':')[1] || '0');
        const tardanzaMinutes = parseInt(item.tardanza?.split(':')[0] || '0') * 60 + parseInt(item.tardanza?.split(':')[1] || '0');
        const ausenteMinutes = parseInt(item.horasAusente?.split(':')[0] || '0') * 60 + parseInt(item.horasAusente?.split(':')[1] || '0');
        return totalMinutes >= 360 && tardanzaMinutes <= 30 && ausenteMinutes <= 60;
      }).length;
      const parcial = filteredData.filter(item => {
        const totalMinutes = parseInt(item.total?.split(':')[0] || '0') * 60 + parseInt(item.total?.split(':')[1] || '0');
        return totalMinutes >= 240 && totalMinutes < 360;
      }).length;
      const insuficiente = filteredData.filter(item => {
        const totalMinutes = parseInt(item.total?.split(':')[0] || '0') * 60 + parseInt(item.total?.split(':')[1] || '0');
        return totalMinutes < 240;
      }).length;
      const conNovedades = filteredData.filter(item => {
        const tardanzaMinutes = parseInt(item.tardanza?.split(':')[0] || '0') * 60 + parseInt(item.tardanza?.split(':')[1] || '0');
        const ausenteMinutes = parseInt(item.horasAusente?.split(':')[0] || '0') * 60 + parseInt(item.horasAusente?.split(':')[1] || '0');
        return tardanzaMinutes > 30 || ausenteMinutes > 60;
      }).length;
      stats = { total, completo, parcial, insuficiente, conNovedades };
    }

    // Tabla de resumen con mejor diseño
    let yPosition = 45;
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text('RESUMEN', 20, yPosition);
    yPosition += 10;

    // Caja de resumen
    pdf.setDrawColor(150, 150, 150);
    pdf.rect(20, yPosition - 5, 257, 25);
    
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Total de Registros: ${stats.total}`, 30, yPosition + 2);
    pdf.text(`Completo: ${stats.completo} (${stats.total > 0 ? ((stats.completo / stats.total) * 100).toFixed(1) : 0}%)`, 100, yPosition + 2);
    pdf.text(`Parcial: ${stats.parcial} (${stats.total > 0 ? ((stats.parcial / stats.total) * 100).toFixed(1) : 0}%)`, 200, yPosition + 2);
    pdf.text(`Insuficiente: ${stats.insuficiente} (${stats.total > 0 ? ((stats.insuficiente / stats.total) * 100).toFixed(1) : 0}%)`, 30, yPosition + 12);
    pdf.text(`Con Novedades: ${stats.conNovedades} (${stats.total > 0 ? ((stats.conNovedades / stats.total) * 100).toFixed(1) : 0}%)`, 200, yPosition + 12);
    yPosition += 35;

    // Tabla de datos principal
    if (filteredData && filteredData.length > 0) {
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text('DETALLE DE HORAS TRABAJADAS', 20, yPosition);
      yPosition += 12;

      // Línea separadora
      pdf.setDrawColor(200, 200, 200);
      pdf.line(20, yPosition - 5, 277, yPosition - 5);

      // Encabezados de tabla con fondo
      pdf.setFillColor(240, 240, 240);
      pdf.rect(20, yPosition, 257, 8, 'F');
      
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(0, 0, 0);

      const headers = ['ID', 'Empleado', 'Dirección', 'Gerencia', 'Departamento', 'Total', 'Entrada', 'Salida', 'Tardanza', 'Horas Ausente', 'Estado'];
      const headerWidths = [10, 32, 22, 32, 36, 15, 18, 18, 15, 25, 34]; // Sum = 257
      let xPos = 20;

      headers.forEach((header, index) => {
        pdf.text(header, xPos + 2, yPosition + 5);
        xPos += headerWidths[index];
      });

      yPosition += 8;
      pdf.setFont('helvetica', 'normal');

      // Datos de la tabla con filas alternadas
      filteredData.forEach((record, index) => {
        if (yPosition > 185) {
          pdf.addPage();
          yPosition = 30;

          // Repetir encabezados en nueva página
          pdf.setFillColor(240, 240, 240);
          pdf.rect(20, yPosition, 257, 8, 'F');
          pdf.setFont('helvetica', 'bold');
          xPos = 20;
          headers.forEach((header, index) => {
            pdf.text(header, xPos + 2, yPosition + 5);
            xPos += headerWidths[index];
          });
          yPosition += 8;
          pdf.setFont('helvetica', 'normal');
        }

        // Fondo alternado para filas
        if (index % 2 === 0) {
          pdf.setFillColor(250, 250, 250);
          pdf.rect(20, yPosition, 257, 7, 'F');
        }

        // Datos del registro
        xPos = 20;
        const orgParts = (record.organizacion || '').split('>').map((p: string) => p.trim());
        const gerencia = orgParts[1] || '';
        const departamento = orgParts[2] || '';
        
        // Calcular estado
        const totalMinutes = parseInt(record.total?.split(':')[0] || '0') * 60 + parseInt(record.total?.split(':')[1] || '0');
        const tardanzaMinutes = parseInt(record.tardanza?.split(':')[0] || '0') * 60 + parseInt(record.tardanza?.split(':')[1] || '0');
        const ausenteMinutes = parseInt(record.horasAusente?.split(':')[0] || '0') * 60 + parseInt(record.horasAusente?.split(':')[1] || '0');
        
        let estado = 'Completo';
        if (totalMinutes < 240) estado = 'Insuficiente';
        else if (totalMinutes < 360) estado = 'Parcial';
        else if (tardanzaMinutes > 30 || ausenteMinutes > 60) estado = 'Con novedades';

        const truncate = (str: string, maxLen: number) => 
          str.length > maxLen ? str.substring(0, maxLen - 3) + '...' : str;

        const rowData = [
          truncate(record.id || 'N/A', 8),
          truncate(record.nombre || 'N/A', 22),
          truncate(record.direccion || 'N/A', 15),
          truncate(gerencia, 22),
          truncate(departamento, 25),
          record.total || '0:00',
          record.entrada || 'N/A',
          record.salida || 'N/A',
          record.tardanza || 'N/A',
          record.horasAusente || 'N/A',
          estado
        ];

        rowData.forEach((data, index) => {
          pdf.text(data.toString(), xPos + 2, yPosition + 5);
          xPos += headerWidths[index];
        });

        yPosition += 7;
      });
    } else {
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'normal');
      pdf.text('No se encontraron datos con los filtros seleccionados', 148.5, yPosition, { align: 'center' });
    }

    console.log('PDF de horas trabajadas generado exitosamente');
    pdf.save(filename);
  } catch (error) {
    console.error('Error exporting horas trabajadas to PDF:', error);
    throw error;
  }
};

/**
 * Exportar datos de ausencias a Excel
 */
export const exportAusenciasToExcel = (
  filteredData: any[],
  filters: any,
  filename?: string
): void => {
  try {
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const finalFilename = filename || `ausencias-hikwatch-${timestamp}.xlsx`;
    
    // Crear workbook
    const wb = XLSX.utils.book_new();

    // Hoja 1: Resumen
    const total = filteredData.length;
    const justificadas = filteredData.filter(item => item.justificada === true).length;
    const noJustificadas = filteredData.filter(item => item.justificada === false).length;

    const summaryData = [
      ['REPORTE DE AUSENCIAS'],
      [],
      [`Fecha de Generación: ${format(new Date(), 'dd/MM/yyyy HH:mm', { locale: es })}`],
      [],
      ['RESUMEN'],
      [],
      ['Métrica', 'Valor', 'Porcentaje'],
      ['Total de Registros', total.toString(), '100%'],
      ['Justificadas', justificadas.toString(), `${total > 0 ? ((justificadas / total) * 100).toFixed(1) : 0}%`],
      ['No Justificadas', noJustificadas.toString(), `${total > 0 ? ((noJustificadas / total) * 100).toFixed(1) : 0}%`],
    ];

    const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
    
    // Aplicar estilos a la hoja de resumen
    const wsSummaryRange = XLSX.utils.decode_range(wsSummary['!ref'] || 'A1:C1');
    for (let row = 0; row <= wsSummaryRange.e.r; row++) {
      for (let col = 0; col <= wsSummaryRange.e.c; col++) {
        const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
        const cell = wsSummary[cellAddress];
        if (!cell) continue;
        
        if (row === 0) {
          cell.s = {
            font: { sz: 18, bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: '1976D2' } },
            alignment: { horizontal: 'center', vertical: 'center' }
          };
        } else if (row === 5) {
          cell.s = {
            font: { sz: 14, bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: '388E3C' } },
            alignment: { horizontal: 'center', vertical: 'center' }
          };
        } else if (row === 7) {
          cell.s = {
            font: { sz: 12, bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: '424242' } },
            alignment: { horizontal: 'center', vertical: 'center' }
          };
        } else if (row >= 8) {
          cell.s = {
            font: { sz: 11 },
            fill: { fgColor: { rgb: 'F5F5F5' } },
            alignment: { horizontal: 'left', vertical: 'center' },
            border: {
              top: { style: 'thin', color: { rgb: 'E0E0E0' } },
              bottom: { style: 'thin', color: { rgb: 'E0E0E0' } },
              left: { style: 'thin', color: { rgb: 'E0E0E0' } },
              right: { style: 'thin', color: { rgb: 'E0E0E0' } }
            }
          };
        }
      }
    }
    
    wsSummary['!cols'] = [{ wch: 25 }, { wch: 15 }, { wch: 12 }];
    XLSX.utils.book_append_sheet(wb, wsSummary, 'Resumen');

    // Hoja 2: Datos principales
    const mainData = [
      ['DETALLE DE AUSENCIAS'],
      [],
      ['ID', 'Empleado', 'Dirección', 'Gerencia', 'Departamento', 'Fecha', 'Motivo', 'Estado']
    ];

    filteredData.forEach((record) => {
      const orgParts = (record.organizacion || '').split('>').map((p: string) => p.trim());
      const gerencia = orgParts[1] || '';
      const departamento = orgParts[2] || '';
      
      mainData.push([
        record.id || 'N/A',
        record.nombre || 'N/A',
        record.direccion || 'N/A',
        gerencia,
        departamento,
        record.fecha || 'N/A',
        record.motivo || 'N/A',
        record.justificada ? 'Justificada' : 'No Justificada'
      ]);
    });

    const wsMain = XLSX.utils.aoa_to_sheet(mainData);
    
    // Aplicar estilos a la hoja principal
    const wsMainRange = XLSX.utils.decode_range(wsMain['!ref'] || 'A1:H1');
    for (let row = 0; row <= wsMainRange.e.r; row++) {
      for (let col = 0; col <= wsMainRange.e.c; col++) {
        const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
        const cell = wsMain[cellAddress];
        if (!cell) continue;
        
        if (row === 0) {
          cell.s = {
            font: { sz: 18, bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: '1565C0' } },
            alignment: { horizontal: 'center', vertical: 'center' }
          };
        } else if (row === 2) {
          cell.s = {
            font: { sz: 12, bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: '424242' } },
            alignment: { horizontal: 'center', vertical: 'center' },
            border: {
              top: { style: 'thin', color: { rgb: 'E0E0E0' } },
              bottom: { style: 'thin', color: { rgb: 'E0E0E0' } },
              left: { style: 'thin', color: { rgb: 'E0E0E0' } },
              right: { style: 'thin', color: { rgb: 'E0E0E0' } }
            }
          };
        } else if (row >= 3) {
          const estado = wsMain[XLSX.utils.encode_cell({ r: row, c: 7 })]?.v;
          let bgColor = 'FFFFFF';
          let fontColor = '000000';
          
          if (estado === 'Justificada') {
            bgColor = 'E8F5E9';
            fontColor = '2E7D32';
          } else if (estado === 'No Justificada') {
            bgColor = 'FFEBEE';
            fontColor = 'C62828';
          }
          
          cell.s = {
            font: { sz: 10, color: { rgb: fontColor } },
            fill: { fgColor: { rgb: bgColor } },
            alignment: { horizontal: 'left', vertical: 'center' },
            border: {
              top: { style: 'thin', color: { rgb: 'E0E0E0' } },
              bottom: { style: 'thin', color: { rgb: 'E0E0E0' } },
              left: { style: 'thin', color: { rgb: 'E0E0E0' } },
              right: { style: 'thin', color: { rgb: 'E0E0E0' } }
            }
          };
        }
      }
    }
    
    wsMain['!cols'] = [{ wch: 10 }, { wch: 30 }, { wch: 15 }, { wch: 20 }, { wch: 20 }, { wch: 12 }, { wch: 25 }, { wch: 15 }];
    XLSX.utils.book_append_sheet(wb, wsMain, 'Ausencias');

    // Guardar archivo
    XLSX.writeFile(wb, finalFilename);
  } catch (error) {
    console.error('Error exporting ausencias to Excel:', error);
    throw error;
  }
};

/**
 * Exportar datos de llegadas tardías a Excel
 */
export const exportLlegadasTardiasToExcel = (
  filteredData: any[],
  filters: any,
  filename?: string
): void => {
  try {
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const finalFilename = filename || `llegadas-tardias-hikwatch-${timestamp}.xlsx`;
    
    // Crear workbook
    const wb = XLSX.utils.book_new();

    // Calcular estadísticas
    const total = filteredData.length;
    const leve = filteredData.filter(item => {
      const tardanzaMinutos = parseInt(item.tardanza?.split(':')[0] || '0') * 60 + parseInt(item.tardanza?.split(':')[1] || '0');
      return tardanzaMinutos <= 15;
    }).length;
    const moderada = filteredData.filter(item => {
      const tardanzaMinutos = parseInt(item.tardanza?.split(':')[0] || '0') * 60 + parseInt(item.tardanza?.split(':')[1] || '0');
      return tardanzaMinutos > 15 && tardanzaMinutos <= 60;
    }).length;
    const severa = filteredData.filter(item => {
      const tardanzaMinutos = parseInt(item.tardanza?.split(':')[0] || '0') * 60 + parseInt(item.tardanza?.split(':')[1] || '0');
      return tardanzaMinutos > 60;
    }).length;

    // Hoja 1: Resumen
    const summaryData = [
      ['REPORTE DE LLEGADAS TARDÍAS'],
      [],
      [`Fecha de Generación: ${format(new Date(), 'dd/MM/yyyy HH:mm', { locale: es })}`],
      [],
      ['RESUMEN'],
      [],
      ['Métrica', 'Valor', 'Porcentaje'],
      ['Total de Registros', total.toString(), '100%'],
      ['Leves (≤15 min)', leve.toString(), `${total > 0 ? ((leve / total) * 100).toFixed(1) : 0}%`],
      ['Moderadas (16-60 min)', moderada.toString(), `${total > 0 ? ((moderada / total) * 100).toFixed(1) : 0}%`],
      ['Severas (>60 min)', severa.toString(), `${total > 0 ? ((severa / total) * 100).toFixed(1) : 0}%`],
    ];

    const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
    
    // Aplicar estilos a la hoja de resumen
    const wsSummaryRange = XLSX.utils.decode_range(wsSummary['!ref'] || 'A1:C1');
    for (let row = 0; row <= wsSummaryRange.e.r; row++) {
      for (let col = 0; col <= wsSummaryRange.e.c; col++) {
        const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
        const cell = wsSummary[cellAddress];
        if (!cell) continue;
        
        if (row === 0) {
          cell.s = {
            font: { sz: 18, bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: 'FF9800' } },
            alignment: { horizontal: 'center', vertical: 'center' }
          };
        } else if (row === 5) {
          cell.s = {
            font: { sz: 14, bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: '388E3C' } },
            alignment: { horizontal: 'center', vertical: 'center' }
          };
        } else if (row === 7) {
          cell.s = {
            font: { sz: 12, bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: '424242' } },
            alignment: { horizontal: 'center', vertical: 'center' }
          };
        } else if (row >= 8) {
          cell.s = {
            font: { sz: 11 },
            fill: { fgColor: { rgb: 'F5F5F5' } },
            alignment: { horizontal: 'left', vertical: 'center' },
            border: {
              top: { style: 'thin', color: { rgb: 'E0E0E0' } },
              bottom: { style: 'thin', color: { rgb: 'E0E0E0' } },
              left: { style: 'thin', color: { rgb: 'E0E0E0' } },
              right: { style: 'thin', color: { rgb: 'E0E0E0' } }
            }
          };
        }
      }
    }
    
    wsSummary['!cols'] = [{ wch: 25 }, { wch: 15 }, { wch: 12 }];
    XLSX.utils.book_append_sheet(wb, wsSummary, 'Resumen');

    // Hoja 2: Datos principales
    const mainData = [
      ['DETALLE DE LLEGADAS TARDÍAS'],
      [],
      ['ID', 'Empleado', 'Dirección', 'Gerencia', 'Departamento', 'Fecha', 'H. Entrada', 'H. Esperada', 'Tardanza', 'Motivo', 'Estado']
    ];

    filteredData.forEach((record) => {
      const orgParts = (record.organizacion || '').split('>').map((p: string) => p.trim());
      const gerencia = orgParts[1] || '';
      const departamento = orgParts[2] || '';
      
      // Calcular nivel de tardanza
      const tardanzaMinutos = parseInt(record.tardanza?.split(':')[0] || '0') * 60 + parseInt(record.tardanza?.split(':')[1] || '0');
      let nivel = 'Leve';
      if (tardanzaMinutos > 60) nivel = 'Severa';
      else if (tardanzaMinutos > 15) nivel = 'Moderada';
      
      mainData.push([
        record.id || 'N/A',
        record.nombre || 'N/A',
        record.direccion || 'N/A',
        gerencia,
        departamento,
        record.fecha || 'N/A',
        record.entradaReal || 'N/A',
        record.horaNormal || 'N/A',
        record.tardanza || 'N/A',
        'Sin especificar',
        nivel
      ]);
    });

    const wsMain = XLSX.utils.aoa_to_sheet(mainData);
    
    // Aplicar estilos a la hoja principal
    const wsMainRange = XLSX.utils.decode_range(wsMain['!ref'] || 'A1:K1');
    for (let row = 0; row <= wsMainRange.e.r; row++) {
      for (let col = 0; col <= wsMainRange.e.c; col++) {
        const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
        const cell = wsMain[cellAddress];
        if (!cell) continue;
        
        if (row === 0) {
          cell.s = {
            font: { sz: 18, bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: 'FF9800' } },
            alignment: { horizontal: 'center', vertical: 'center' }
          };
        } else if (row === 2) {
          cell.s = {
            font: { sz: 11, bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: '424242' } },
            alignment: { horizontal: 'center', vertical: 'center' },
            border: {
              top: { style: 'thin', color: { rgb: 'E0E0E0' } },
              bottom: { style: 'thin', color: { rgb: 'E0E0E0' } },
              left: { style: 'thin', color: { rgb: 'E0E0E0' } },
              right: { style: 'thin', color: { rgb: 'E0E0E0' } }
            }
          };
        } else if (row >= 3) {
          const estado = wsMain[XLSX.utils.encode_cell({ r: row, c: 10 })]?.v;
          let bgColor = 'FFFFFF';
          let fontColor = '000000';
          
          if (estado === 'Leve') {
            bgColor = 'E8F5E9';
            fontColor = '2E7D32';
          } else if (estado === 'Moderada') {
            bgColor = 'FFF3E0';
            fontColor = 'F57C00';
          } else if (estado === 'Severa') {
            bgColor = 'FFEBEE';
            fontColor = 'C62828';
          }
          
          cell.s = {
            font: { sz: 10, color: { rgb: fontColor } },
            fill: { fgColor: { rgb: bgColor } },
            alignment: { horizontal: 'left', vertical: 'center' },
            border: {
              top: { style: 'thin', color: { rgb: 'E0E0E0' } },
              bottom: { style: 'thin', color: { rgb: 'E0E0E0' } },
              left: { style: 'thin', color: { rgb: 'E0E0E0' } },
              right: { style: 'thin', color: { rgb: 'E0E0E0' } }
            }
          };
        }
      }
    }
    
    wsMain['!cols'] = [{ wch: 10 }, { wch: 25 }, { wch: 15 }, { wch: 18 }, { wch: 18 }, { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 18 }, { wch: 12 }];
    XLSX.utils.book_append_sheet(wb, wsMain, 'Llegadas Tardías');

    // Guardar archivo
    XLSX.writeFile(wb, finalFilename);
  } catch (error) {
    console.error('Error exporting llegadas tardías to Excel:', error);
    throw error;
  }
};

/**
 * Exportar datos de horas trabajadas a Excel
 */
export const exportHorasTrabajadasToExcel = (
  filteredData: any[],
  filters: any,
  filename?: string
): void => {
  try {
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const finalFilename = filename || `horas-trabajadas-hikwatch-${timestamp}.xlsx`;
    
    // Crear workbook
    const wb = XLSX.utils.book_new();

    // Calcular estadísticas
    const total = filteredData.length;
    const completo = filteredData.filter(item => {
      const totalMinutes = parseInt(item.total?.split(':')[0] || '0') * 60 + parseInt(item.total?.split(':')[1] || '0');
      const tardanzaMinutes = parseInt(item.tardanza?.split(':')[0] || '0') * 60 + parseInt(item.tardanza?.split(':')[1] || '0');
      const ausenteMinutes = parseInt(item.horasAusente?.split(':')[0] || '0') * 60 + parseInt(item.horasAusente?.split(':')[1] || '0');
      return totalMinutes >= 360 && tardanzaMinutes <= 30 && ausenteMinutes <= 60;
    }).length;
    const parcial = filteredData.filter(item => {
      const totalMinutes = parseInt(item.total?.split(':')[0] || '0') * 60 + parseInt(item.total?.split(':')[1] || '0');
      return totalMinutes >= 240 && totalMinutes < 360;
    }).length;
    const insuficiente = filteredData.filter(item => {
      const totalMinutes = parseInt(item.total?.split(':')[0] || '0') * 60 + parseInt(item.total?.split(':')[1] || '0');
      return totalMinutes < 240;
    }).length;
    const conNovedades = filteredData.filter(item => {
      const tardanzaMinutes = parseInt(item.tardanza?.split(':')[0] || '0') * 60 + parseInt(item.tardanza?.split(':')[1] || '0');
      const ausenteMinutes = parseInt(item.horasAusente?.split(':')[0] || '0') * 60 + parseInt(item.horasAusente?.split(':')[1] || '0');
      return tardanzaMinutes > 30 || ausenteMinutes > 60;
    }).length;

    // Hoja 1: Resumen
    const summaryData = [
      ['REPORTE DE HORAS TRABAJADAS'],
      [],
      [`Fecha de Generación: ${format(new Date(), 'dd/MM/yyyy HH:mm', { locale: es })}`],
      [],
      ['RESUMEN'],
      [],
      ['Métrica', 'Valor', 'Porcentaje'],
      ['Total de Registros', total.toString(), '100%'],
      ['Completo', completo.toString(), `${total > 0 ? ((completo / total) * 100).toFixed(1) : 0}%`],
      ['Parcial', parcial.toString(), `${total > 0 ? ((parcial / total) * 100).toFixed(1) : 0}%`],
      ['Insuficiente', insuficiente.toString(), `${total > 0 ? ((insuficiente / total) * 100).toFixed(1) : 0}%`],
      ['Con Novedades', conNovedades.toString(), `${total > 0 ? ((conNovedades / total) * 100).toFixed(1) : 0}%`],
    ];

    const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
    
    // Aplicar estilos a la hoja de resumen
    const wsSummaryRange = XLSX.utils.decode_range(wsSummary['!ref'] || 'A1:C1');
    for (let row = 0; row <= wsSummaryRange.e.r; row++) {
      for (let col = 0; col <= wsSummaryRange.e.c; col++) {
        const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
        const cell = wsSummary[cellAddress];
        if (!cell) continue;
        
        if (row === 0) {
          cell.s = {
            font: { sz: 18, bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: '4CAF50' } },
            alignment: { horizontal: 'center', vertical: 'center' }
          };
        } else if (row === 5) {
          cell.s = {
            font: { sz: 14, bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: '388E3C' } },
            alignment: { horizontal: 'center', vertical: 'center' }
          };
        } else if (row === 7) {
          cell.s = {
            font: { sz: 12, bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: '424242' } },
            alignment: { horizontal: 'center', vertical: 'center' }
          };
        } else if (row >= 8) {
          cell.s = {
            font: { sz: 11 },
            fill: { fgColor: { rgb: 'F5F5F5' } },
            alignment: { horizontal: 'left', vertical: 'center' },
            border: {
              top: { style: 'thin', color: { rgb: 'E0E0E0' } },
              bottom: { style: 'thin', color: { rgb: 'E0E0E0' } },
              left: { style: 'thin', color: { rgb: 'E0E0E0' } },
              right: { style: 'thin', color: { rgb: 'E0E0E0' } }
            }
          };
        }
      }
    }
    
    wsSummary['!cols'] = [{ wch: 25 }, { wch: 15 }, { wch: 12 }];
    XLSX.utils.book_append_sheet(wb, wsSummary, 'Resumen');

    // Hoja 2: Datos principales
    const mainData = [
      ['DETALLE DE HORAS TRABAJADAS'],
      [],
      ['ID', 'Empleado', 'Dirección', 'Gerencia', 'Departamento', 'Total', 'Entrada', 'Salida', 'Tardanza', 'Horas Ausente', 'Estado']
    ];

    filteredData.forEach((record) => {
      const orgParts = (record.organizacion || '').split('>').map((p: string) => p.trim());
      const gerencia = orgParts[1] || '';
      const departamento = orgParts[2] || '';
      
      // Calcular estado
      const totalMinutes = parseInt(record.total?.split(':')[0] || '0') * 60 + parseInt(record.total?.split(':')[1] || '0');
      const tardanzaMinutes = parseInt(record.tardanza?.split(':')[0] || '0') * 60 + parseInt(record.tardanza?.split(':')[1] || '0');
      const ausenteMinutes = parseInt(record.horasAusente?.split(':')[0] || '0') * 60 + parseInt(record.horasAusente?.split(':')[1] || '0');
      
      let estado = 'Completo';
      if (totalMinutes < 240) estado = 'Insuficiente';
      else if (totalMinutes < 360) estado = 'Parcial';
      else if (tardanzaMinutes > 30 || ausenteMinutes > 60) estado = 'Con novedades';
      
      mainData.push([
        record.id || 'N/A',
        record.nombre || 'N/A',
        record.direccion || 'N/A',
        gerencia,
        departamento,
        record.total || 'N/A',
        record.entrada || 'N/A',
        record.salida || 'N/A',
        record.tardanza || 'N/A',
        record.horasAusente || 'N/A',
        estado
      ]);
    });

    const wsMain = XLSX.utils.aoa_to_sheet(mainData);
    
    // Aplicar estilos a la hoja principal
    const wsMainRange = XLSX.utils.decode_range(wsMain['!ref'] || 'A1:K1');
    for (let row = 0; row <= wsMainRange.e.r; row++) {
      for (let col = 0; col <= wsMainRange.e.c; col++) {
        const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
        const cell = wsMain[cellAddress];
        if (!cell) continue;
        
        if (row === 0) {
          cell.s = {
            font: { sz: 18, bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: '4CAF50' } },
            alignment: { horizontal: 'center', vertical: 'center' }
          };
        } else if (row === 2) {
          cell.s = {
            font: { sz: 11, bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: '424242' } },
            alignment: { horizontal: 'center', vertical: 'center' },
            border: {
              top: { style: 'thin', color: { rgb: 'E0E0E0' } },
              bottom: { style: 'thin', color: { rgb: 'E0E0E0' } },
              left: { style: 'thin', color: { rgb: 'E0E0E0' } },
              right: { style: 'thin', color: { rgb: 'E0E0E0' } }
            }
          };
        } else if (row >= 3) {
          const estado = wsMain[XLSX.utils.encode_cell({ r: row, c: 10 })]?.v;
          let bgColor = 'FFFFFF';
          let fontColor = '000000';
          
          if (estado === 'Completo') {
            bgColor = 'E8F5E9';
            fontColor = '2E7D32';
          } else if (estado === 'Parcial') {
            bgColor = 'FFF3E0';
            fontColor = 'F57C00';
          } else if (estado === 'Insuficiente') {
            bgColor = 'FFEBEE';
            fontColor = 'C62828';
          } else if (estado === 'Con novedades') {
            bgColor = 'E3F2FD';
            fontColor = '1976D2';
          }
          
          cell.s = {
            font: { sz: 10, color: { rgb: fontColor } },
            fill: { fgColor: { rgb: bgColor } },
            alignment: { horizontal: 'left', vertical: 'center' },
            border: {
              top: { style: 'thin', color: { rgb: 'E0E0E0' } },
              bottom: { style: 'thin', color: { rgb: 'E0E0E0' } },
              left: { style: 'thin', color: { rgb: 'E0E0E0' } },
              right: { style: 'thin', color: { rgb: 'E0E0E0' } }
            }
          };
        }
      }
    }
    
    wsMain['!cols'] = [{ wch: 10 }, { wch: 25 }, { wch: 15 }, { wch: 18 }, { wch: 18 }, { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 15 }, { wch: 15 }];
    XLSX.utils.book_append_sheet(wb, wsMain, 'Horas Trabajadas');

    // Guardar archivo
    XLSX.writeFile(wb, finalFilename);
  } catch (error) {
    console.error('Error exporting horas trabajadas to Excel:', error);
    throw error;
  }
};

/**
 * Exportar datos de tarjeta de tiempo a PDF con formato de impresión (blanco y negro)
 */
export const exportTarjetaTiempoToPDF = async (
  filteredData: any[],
  filters: any,
  filename: string = 'tarjeta-tiempo-export.pdf'
): Promise<void> => {
  try {
    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
      compress: true
    });

    // Configurar fuentes para impresión (blanco y negro)
    pdf.setFont('helvetica');
    pdf.setTextColor(0, 0, 0);

    // Título dinámico según filtros
    const title = 'REPORTE DE TARJETA DE TIEMPO';
    let subtitle = '';
    if (filters) {
      const titleParts = [];
      if (filters.direccion) titleParts.push(filters.direccion);
      if (filters.gerencia) titleParts.push(filters.gerencia);
      if (filters.departamento) titleParts.push(filters.departamento);
      if (filters.fechaInicio && filters.fechaFin) {
        titleParts.push(`${filters.fechaInicio} - ${filters.fechaFin}`);
      }
      if (titleParts.length > 0) {
        subtitle = titleParts.join(' - ');
      }
    }

    // Encabezado con línea separadora
    pdf.setFontSize(20);
    pdf.setFont('helvetica', 'bold');
    pdf.text(title, 148.5, 18, { align: 'center' });

    if (subtitle) {
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(100, 100, 100);
      pdf.text(subtitle, 148.5, 25, { align: 'center' });
      pdf.setTextColor(0, 0, 0); // Reset color
    }

    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    const fecha = new Date().toLocaleString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    pdf.text(`Fecha de generación: ${fecha}`, 148.5, 30, { align: 'center' });

    // Línea separadora
    pdf.setDrawColor(200, 200, 200);
    pdf.line(20, 35, 277, 35);

    // Estadísticas de tarjeta de tiempo
    let stats = {
      total: 0,
      normal: 0,
      tarde: 0,
      ausente: 0
    };

    if (filteredData && filteredData.length > 0) {
      const total = filteredData.length;
      const normal = filteredData.filter(item => item.estado === 'Normal').length;
      const tarde = filteredData.filter(item => item.estado === 'Tarde').length;
      const ausente = filteredData.filter(item => item.estado === 'Ausente').length;
      stats = { total, normal, tarde, ausente };
    }

    // Tabla de resumen con mejor diseño
    let yPosition = 45;
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text('RESUMEN', 20, yPosition);
    yPosition += 10;

    // Caja de resumen
    pdf.setDrawColor(150, 150, 150);
    pdf.rect(20, yPosition - 5, 257, 25);

    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Total de Registros: ${stats.total}`, 30, yPosition + 2);
    pdf.text(`Normal: ${stats.normal} (${stats.total > 0 ? ((stats.normal / stats.total) * 100).toFixed(1) : 0}%)`, 80, yPosition + 2);
    pdf.text(`Tarde: ${stats.tarde} (${stats.total > 0 ? ((stats.tarde / stats.total) * 100).toFixed(1) : 0}%)`, 140, yPosition + 2);
    pdf.text(`Ausente: ${stats.ausente} (${stats.total > 0 ? ((stats.ausente / stats.total) * 100).toFixed(1) : 0}%)`, 200, yPosition + 2);
    yPosition += 35;

    // Tabla de datos principal
    if (filteredData && filteredData.length > 0) {
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text('DETALLE DE TARJETA DE TIEMPO', 20, yPosition);
      yPosition += 12;

      // Línea separadora
      pdf.setDrawColor(200, 200, 200);
      pdf.line(20, yPosition - 5, 277, yPosition - 5);

      // Encabezados de tabla con fondo
      pdf.setFillColor(240, 240, 240);
      pdf.rect(20, yPosition, 257, 8, 'F');

      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(0, 0, 0);

      const headers = ['ID', 'Empleado', 'Dirección', 'Gerencia', 'Departamento', 'Fecha', 'Entrada', 'Salida', 'Horas', 'Estado'];
      const headerWidths = [12, 35, 25, 37, 45, 25, 18, 18, 15, 27]; // Sum = 257
      let xPos = 20;

      headers.forEach((header, index) => {
        pdf.text(header, xPos + 2, yPosition + 5);
        xPos += headerWidths[index];
      });

      yPosition += 8;
      pdf.setFont('helvetica', 'normal');

      // Datos de la tabla con filas alternadas
      filteredData.forEach((record, index) => {
        if (yPosition > 185) {
          pdf.addPage();
          yPosition = 30;

          // Repetir encabezados en nueva página
          pdf.setFillColor(240, 240, 240);
          pdf.rect(20, yPosition, 257, 8, 'F');
          pdf.setFont('helvetica', 'bold');
          xPos = 20;
          headers.forEach((header, index) => {
            pdf.text(header, xPos + 2, yPosition + 5);
            xPos += headerWidths[index];
          });
          yPosition += 8;
          pdf.setFont('helvetica', 'normal');
        }

        // Fondo alternado para filas
        if (index % 2 === 0) {
          pdf.setFillColor(250, 250, 250);
          pdf.rect(20, yPosition, 257, 7, 'F');
        }

        const truncate = (str: string, maxLen: number) => 
          str.length > maxLen ? str.substring(0, maxLen - 3) + '...' : str;

        // Datos del registro
        xPos = 20;
        const rowData = [
          truncate(record.employee?.id || record.id || 'N/A', 10),
          truncate(record.employee?.name || record.nombre || 'N/A', 22),
          truncate(record.employee?.direccion || record.direccion || 'N/A', 18),
          truncate(record.employee?.gerencia || '', 25),
          truncate(record.employee?.department || '', 32),
          record.fecha || 'N/A',
          record.entrada || 'N/A',
          record.salida || 'N/A',
          record.horasTrabajadas?.toString() || '0',
          record.estado || 'N/A'
        ];

        rowData.forEach((data, index) => {
          pdf.text(data.toString(), xPos + 2, yPosition + 5);
          xPos += headerWidths[index];
        });

        yPosition += 7;
      });
    } else {
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'normal');
      pdf.text('No se encontraron datos con los filtros seleccionados', 148.5, yPosition, { align: 'center' });
    }

    console.log('PDF de tarjeta de tiempo generado exitosamente');
    pdf.save(filename);
  } catch (error) {
    console.error('Error exporting tarjeta de tiempo to PDF:', error);
    throw error;
  }
};

/**
 * Exportar datos de tarjeta de tiempo a Excel
 */
export const exportTarjetaTiempoToExcel = (
  filteredData: any[],
  filters: any,
  filename?: string
): void => {
  try {
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const finalFilename = filename || `tarjeta-tiempo-hikwatch-${timestamp}.xlsx`;

    // Crear workbook
    const wb = XLSX.utils.book_new();

    // Calcular estadísticas
    const total = filteredData.length;
    const normal = filteredData.filter(item => item.estado === 'Normal').length;
    const tarde = filteredData.filter(item => item.estado === 'Tarde').length;
    const ausente = filteredData.filter(item => item.estado === 'Ausente').length;

    // Hoja 1: Resumen
    const summaryData = [
      ['REPORTE DE TARJETA DE TIEMPO'],
      [],
      [`Fecha de Generación: ${format(new Date(), 'dd/MM/yyyy HH:mm', { locale: es })}`],
      [],
      ['RESUMEN'],
      [],
      ['Métrica', 'Valor', 'Porcentaje'],
      ['Total de Registros', total.toString(), '100%'],
      ['Normal', normal.toString(), `${total > 0 ? ((normal / total) * 100).toFixed(1) : 0}%`],
      ['Tarde', tarde.toString(), `${total > 0 ? ((tarde / total) * 100).toFixed(1) : 0}%`],
      ['Ausente', ausente.toString(), `${total > 0 ? ((ausente / total) * 100).toFixed(1) : 0}%`],
    ];

    const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);

    // Aplicar estilos a la hoja de resumen
    const wsSummaryRange = XLSX.utils.decode_range(wsSummary['!ref'] || 'A1:C1');
    for (let row = 0; row <= wsSummaryRange.e.r; row++) {
      for (let col = 0; col <= wsSummaryRange.e.c; col++) {
        const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
        const cell = wsSummary[cellAddress];
        if (!cell) continue;

        if (row === 0) {
          cell.s = {
            font: { sz: 18, bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: '1976D2' } },
            alignment: { horizontal: 'center', vertical: 'center' }
          };
        } else if (row === 5) {
          cell.s = {
            font: { sz: 14, bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: '388E3C' } },
            alignment: { horizontal: 'center', vertical: 'center' }
          };
        } else if (row === 7) {
          cell.s = {
            font: { sz: 12, bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: '424242' } },
            alignment: { horizontal: 'center', vertical: 'center' }
          };
        } else if (row >= 8) {
          cell.s = {
            font: { sz: 11 },
            fill: { fgColor: { rgb: 'F5F5F5' } },
            alignment: { horizontal: 'left', vertical: 'center' },
            border: {
              top: { style: 'thin', color: { rgb: 'E0E0E0' } },
              bottom: { style: 'thin', color: { rgb: 'E0E0E0' } },
              left: { style: 'thin', color: { rgb: 'E0E0E0' } },
              right: { style: 'thin', color: { rgb: 'E0E0E0' } }
            }
          };
        }
      }
    }

    wsSummary['!cols'] = [{ wch: 25 }, { wch: 15 }, { wch: 12 }];
    XLSX.utils.book_append_sheet(wb, wsSummary, 'Resumen');

    // Hoja 2: Datos principales
    const mainData = [
      ['DETALLE DE TARJETA DE TIEMPO'],
      [],
      ['ID', 'Empleado', 'Dirección', 'Gerencia', 'Departamento', 'Fecha', 'Entrada', 'Salida', 'Horas Trab.', 'Estado']
    ];

    filteredData.forEach((record) => {
      const orgParts = (record.organizacion || '').split('>').map((p: string) => p.trim());
      const gerencia = orgParts[1] || record.employee?.gerencia || '';
      const departamento = orgParts[2] || record.employee?.department || '';

      mainData.push([
        record.employee?.id || record.id || 'N/A',
        record.employee?.name || record.nombre || 'N/A',
        record.employee?.direccion || record.direccion || 'N/A',
        gerencia,
        departamento,
        record.fecha || 'N/A',
        record.entrada || 'N/A',
        record.salida || 'N/A',
        record.horasTrabajadas?.toString() || '0',
        record.estado || 'N/A'
      ]);
    });

    const wsMain = XLSX.utils.aoa_to_sheet(mainData);

    // Aplicar estilos a la hoja principal
    const wsMainRange = XLSX.utils.decode_range(wsMain['!ref'] || 'A1:J1');
    for (let row = 0; row <= wsMainRange.e.r; row++) {
      for (let col = 0; col <= wsMainRange.e.c; col++) {
        const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
        const cell = wsMain[cellAddress];
        if (!cell) continue;

        if (row === 0) {
          cell.s = {
            font: { sz: 18, bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: '1565C0' } },
            alignment: { horizontal: 'center', vertical: 'center' }
          };
        } else if (row === 2) {
          cell.s = {
            font: { sz: 12, bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: '424242' } },
            alignment: { horizontal: 'center', vertical: 'center' },
            border: {
              top: { style: 'thin', color: { rgb: 'E0E0E0' } },
              bottom: { style: 'thin', color: { rgb: 'E0E0E0' } },
              left: { style: 'thin', color: { rgb: 'E0E0E0' } },
              right: { style: 'thin', color: { rgb: 'E0E0E0' } }
            }
          };
        } else if (row >= 3) {
          const estado = wsMain[XLSX.utils.encode_cell({ r: row, c: 9 })]?.v;
          let bgColor = 'FFFFFF';
          let fontColor = '000000';

          if (estado === 'Normal') {
            bgColor = 'E8F5E9';
            fontColor = '2E7D32';
          } else if (estado === 'Tarde') {
            bgColor = 'FFF3E0';
            fontColor = 'F57C00';
          } else if (estado === 'Ausente') {
            bgColor = 'FFEBEE';
            fontColor = 'C62828';
          }

          cell.s = {
            font: { sz: 10, color: { rgb: fontColor } },
            fill: { fgColor: { rgb: bgColor } },
            alignment: { horizontal: 'left', vertical: 'center' },
            border: {
              top: { style: 'thin', color: { rgb: 'E0E0E0' } },
              bottom: { style: 'thin', color: { rgb: 'E0E0E0' } },
              left: { style: 'thin', color: { rgb: 'E0E0E0' } },
              right: { style: 'thin', color: { rgb: 'E0E0E0' } }
            }
          };
        }
      }
    }

    wsMain['!cols'] = [{ wch: 10 }, { wch: 30 }, { wch: 15 }, { wch: 20 }, { wch: 20 }, { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 15 }];
    XLSX.utils.book_append_sheet(wb, wsMain, 'Tarjeta de Tiempo');

    // Guardar archivo
    XLSX.writeFile(wb, finalFilename);
  } catch (error) {
    console.error('Error exporting tarjeta de tiempo to Excel:', error);
    throw error;
  }
};

/**
 * Exportar dashboard general a PDF con todas las pestañas (portada + tablas sin filtros)
 */
export const exportDashboardGeneralToPDF = async (
  data: {
    tarjetaTiempo: any[];
    horasTrabajadas: any[];
    llegadasTardias: any[];
    ausencias: any[];
    resumen?: any[];
  },
  filename: string = 'dashboard-general-hikwatch.pdf'
): Promise<void> => {
  try {
    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
      compress: true
    });

    pdf.setFont('helvetica');
    pdf.setTextColor(0, 0, 0);

    // ========== PORTADA ==========
    let yPosition = 30;

    // Título principal
    pdf.setFontSize(24);
    pdf.setFont('helvetica', 'bold');
    pdf.text('REPORTE GENERAL HIKWATCH', 148.5, yPosition, { align: 'center' });
    yPosition += 15;

    // Subtítulo
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'normal');
    pdf.text('Dashboard de Recursos Humanos - Control de Asistencia', 148.5, yPosition, { align: 'center' });
    yPosition += 25;

    // Fecha de generación
    const fecha = new Date().toLocaleString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    pdf.setFontSize(12);
    pdf.text(`Fecha de generación: ${fecha}`, 148.5, yPosition, { align: 'center' });
    yPosition += 30;

    // Línea separadora
    pdf.setDrawColor(200, 200, 200);
    pdf.line(40, yPosition - 10, 257, yPosition - 10);

    // ========== RESUMEN EJECUTIVO ==========
    pdf.setFontSize(16);
    pdf.setFont('helvetica', 'bold');
    pdf.text('RESUMEN EJECUTIVO', 148.5, yPosition, { align: 'center' });
    yPosition += 20;

    // Calcular estadísticas globales
    const totalEmpleados = new Set([
      ...data.tarjetaTiempo.map(r => r.employee?.id || r.id),
      ...data.horasTrabajadas.map(r => r.id),
      ...data.llegadasTardias.map(r => r.id),
      ...data.ausencias.map(r => r.id)
    ]).size;

    const totalTarjeta = data.tarjetaTiempo.length;
    const totalHoras = data.horasTrabajadas.length;
    const totalTardias = data.llegadasTardias.length;
    const totalAusencias = data.ausencias.length;

    // Contar estados de tarjeta de tiempo
    const normalCount = data.tarjetaTiempo.filter(r => r.estado === 'Normal').length;
    const tardeCount = data.tarjetaTiempo.filter(r => r.estado === 'Tarde').length;
    const ausenteCount = data.tarjetaTiempo.filter(r => r.estado === 'Ausente').length;

    // Tabla de resumen
    pdf.setFontSize(11);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Métrica', 50, yPosition);
    pdf.text('Valor', 120, yPosition);
    pdf.text('Porcentaje', 180, yPosition);
    yPosition += 8;

    pdf.setDrawColor(150, 150, 150);
    pdf.line(40, yPosition - 4, 220, yPosition - 4);

    const resumenData = [
      ['Total Empleados', totalEmpleados.toString(), '100%'],
      ['Registros Tarjeta de Tiempo', totalTarjeta.toString(), '-'],
      ['  - Estado Normal', normalCount.toString(), totalTarjeta > 0 ? ((normalCount / totalTarjeta) * 100).toFixed(1) + '%' : '0%'],
      ['  - Estado Tarde', tardeCount.toString(), totalTarjeta > 0 ? ((tardeCount / totalTarjeta) * 100).toFixed(1) + '%' : '0%'],
      ['  - Estado Ausente', ausenteCount.toString(), totalTarjeta > 0 ? ((ausenteCount / totalTarjeta) * 100).toFixed(1) + '%' : '0%'],
      ['Registros Horas Trabajadas', totalHoras.toString(), '-'],
      ['Llegadas Tardías', totalTardias.toString(), '-'],
      ['Ausencias', totalAusencias.toString(), '-']
    ];

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    resumenData.forEach(([metrica, valor, porcentaje]) => {
      if (yPosition > 180) {
        pdf.addPage();
        yPosition = 30;
      }
      pdf.text(metrica, 50, yPosition);
      pdf.text(valor, 120, yPosition);
      pdf.text(porcentaje, 180, yPosition);
      yPosition += 7;
    });

    // ========== FUNCIÓN AUXILIAR PARA AGREGAR TABLA ==========
    const addTableSection = (
      sectionTitle: string,
      tableData: any[],
      headers: string[],
      columnWidths: number[],
      rowMapper: (row: any) => string[]
    ) => {
      pdf.addPage();
      yPosition = 20;

      // Título de sección
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.text(sectionTitle, 20, yPosition);
      yPosition += 12;

      // Encabezados de tabla
      pdf.setFillColor(240, 240, 240);
      pdf.rect(20, yPosition - 5, 257, 8, 'F');

      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'bold');
      let xPos = 20;
      headers.forEach((header, index) => {
        pdf.text(header, xPos + 2, yPosition + 2);
        xPos += columnWidths[index];
      });
      yPosition += 10;

      // Datos
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8);

      const maxRows = 50;
      const displayData = tableData.slice(0, maxRows);

      displayData.forEach((row) => {
        if (yPosition > 190) {
          pdf.addPage();
          yPosition = 30;

          // Repetir encabezados
          pdf.setFillColor(240, 240, 240);
          pdf.rect(20, yPosition - 5, 257, 8, 'F');
          pdf.setFont('helvetica', 'bold');
          xPos = 20;
          headers.forEach((header, index) => {
            pdf.text(header, xPos + 2, yPosition + 2);
            xPos += columnWidths[index];
          });
          pdf.setFont('helvetica', 'normal');
          yPosition += 10;
        }

        const rowData = rowMapper(row);
        xPos = 20;
        rowData.forEach((cell, index) => {
          // Truncate based on column width (approx 1.5 chars per mm)
          const cellStr = cell?.toString() || '-';
          const maxLen = Math.floor(columnWidths[index] * 0.7);
          const displayStr = cellStr.length > maxLen ? cellStr.substring(0, maxLen - 3) + '...' : cellStr;
          pdf.text(displayStr, xPos + 2, yPosition);
          xPos += columnWidths[index];
        });
        yPosition += 6;
      });

      if (tableData.length > maxRows) {
        yPosition += 8;
        pdf.setFontSize(9);
        pdf.text(`... y ${tableData.length - maxRows} registros más (mostrados los primeros ${maxRows})`, 20, yPosition);
      }

      if (tableData.length === 0) {
        pdf.setFontSize(11);
        pdf.text('No hay datos disponibles para esta sección', 148.5, yPosition, { align: 'center' });
      }
    };

    // ========== SECCIÓN 1: TARJETA DE TIEMPO ==========
    addTableSection(
      '1. TARJETA DE TIEMPO',
      data.tarjetaTiempo,
      ['ID', 'Empleado', 'Organización', 'Fecha', 'Entrada', 'Salida', 'Horas', 'Estado'],
      [15, 45, 75, 25, 22, 25, 25, 25],
      (row) => [
        row.employee?.id || row.id || 'N/A',
        row.employee?.name || row.nombre || 'N/A',
        (row.employee?.organization || row.organizacion || 'N/A').toString().substring(0, 35),
        row.fecha || 'N/A',
        row.entrada || 'N/A',
        row.salida || 'N/A',
        row.horasTrabajadas?.toString() || '0',
        row.estado || 'N/A'
      ]
    );

    // ========== SECCIÓN 2: HORAS TRABAJADAS ==========
    addTableSection(
      '2. HORAS TRABAJADAS',
      data.horasTrabajadas,
      ['ID', 'Nombre', 'Organización', 'Dirección', 'Total', 'Entrada', 'Salida', 'Tardanza', 'Ausente'],
      [15, 42, 65, 35, 20, 20, 20, 20, 20],
      (row) => [
        row.id || 'N/A',
        row.nombre || 'N/A',
        (row.organizacion || 'N/A').toString().substring(0, 35),
        row.direccion || 'N/A',
        row.total || 'N/A',
        row.entrada || 'N/A',
        row.salida || 'N/A',
        row.tardanza || '0:00',
        row.horasAusente || '0:00'
      ]
    );

    // ========== SECCIÓN 3: LLEGADAS TARDÍAS ==========
    addTableSection(
      '3. LLEGADAS TARDÍAS',
      data.llegadasTardias,
      ['ID', 'Nombre', 'Organización', 'Dirección', 'Turno', 'Entrada Real', 'Salida Real', 'Hora Normal', 'Tardanza'],
      [15, 35, 50, 25, 25, 22, 22, 23, 40],
      (row) => [
        row.id || 'N/A',
        row.nombre || 'N/A',
        (row.organizacion || 'N/A').toString().substring(0, 30),
        row.direccion || 'N/A',
        row.turno || 'N/A',
        row.entradaReal || 'N/A',
        row.salidaReal || 'N/A',
        row.horaNormal || 'N/A',
        row.tardanza || '0:00'
      ]
    );

    // ========== SECCIÓN 4: AUSENCIAS ==========
    addTableSection(
      '4. AUSENCIAS',
      data.ausencias,
      ['ID', 'Nombre', 'Organización', 'Dirección', 'Fecha', 'Motivo', 'Justificada'],
      [15, 40, 65, 30, 25, 57, 25],
      (row) => [
        row.id || 'N/A',
        row.nombre || 'N/A',
        (row.organizacion || 'N/A').toString().substring(0, 30),
        row.direccion || 'N/A',
        row.fecha || 'N/A',
        row.motivo || 'N/A',
        row.justificada ? 'Sí' : 'No'
      ]
    );

    // Guardar PDF
    pdf.save(filename);
    console.log('PDF general del dashboard generado exitosamente');
  } catch (error) {
    console.error('Error exporting dashboard general to PDF:', error);
    throw error;
  }
};
