import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export interface ExportColumn {
  key: string;
  label: string;
}

/**
 * Export data to Excel format (.xlsx)
 */
export const exportToExcel = (
  data: any[],
  columns: ExportColumn[],
  filename: string
) => {
  // Prepare data for Excel
  const exportData = data.map((row) => {
    const rowData: any = {};
    columns.forEach((col) => {
      rowData[col.label] = row[col.key] || '';
    });
    return rowData;
  });

  // Create worksheet
  const ws = XLSX.utils.json_to_sheet(exportData);

  // Set column widths
  const colWidths = columns.map((col) => ({
    wch: Math.max(col.label.length, 15),
  }));
  ws['!cols'] = colWidths;

  // Create workbook and add worksheet
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Data');

  // Generate and download file
  XLSX.writeFile(wb, `${filename}.xlsx`);
};

/**
 * Export data to PDF format
 */
export const exportToPDF = (
  data: any[],
  columns: ExportColumn[],
  filename: string,
  title: string,
  options?: { forceLandscape?: boolean }
) => {
  const isWideTable = columns.length > 8;
  const orientation = options?.forceLandscape ? 'landscape' : isWideTable ? 'landscape' : 'portrait';
  const doc = new jsPDF({ orientation });

  // Add title
  doc.setFontSize(18);
  doc.text(title, 14, 22);

  // Add timestamp
  doc.setFontSize(10);
  doc.setTextColor(100);
  const date = new Date().toLocaleString('fr-FR');
  doc.text(`Généré le: ${date}`, 14, 30);

  // Prepare table headers
  const headers = columns.map((col) => col.label);

  // Prepare table body
  const body = data.map((row) =>
    columns.map((col) => {
      const value = row[col.key];
      if (value === null || value === undefined) return '';
      if (typeof value === 'object') return JSON.stringify(value);
      return String(value);
    })
  );

  // Generate table
  autoTable(doc, {
    head: [headers],
    body: body,
    startY: 35,
    styles: {
      fontSize: isWideTable ? 6 : 8,
      cellPadding: 2,
      overflow: 'linebreak',
    },
    headStyles: {
      fillColor: [41, 128, 185],
      textColor: 255,
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [245, 245, 245],
    },
    margin: { top: 35 },
    tableWidth: 'auto',
  });

  // Save PDF
  doc.save(`${filename}.pdf`);
};

/**
 * Export device details to PDF (special format for IoT devices)
 */
export const exportDeviceDetailsToPDF = (
  device: any,
  filename: string
) => {
  const doc = new jsPDF();

  // Title
  doc.setFontSize(20);
  doc.text('Détails de l\'appareil IoT', 14, 22);

  // Timestamp
  doc.setFontSize(10);
  doc.setTextColor(100);
  const date = new Date().toLocaleString('fr-FR');
  doc.text(`Généré le: ${date}`, 14, 30);

  // Reset color
  doc.setTextColor(0);

  let yPos = 45;

  // Basic Information Section
  doc.setFontSize(14);
  doc.setTextColor(41, 128, 185);
  doc.text('Informations générales', 14, yPos);
  yPos += 10;

  doc.setFontSize(10);
  doc.setTextColor(0);
  
  const basicInfo = [
    ['Device ID:', device.device_id || 'N/A'],
    ['Entity Name:', device.entity_name || 'N/A'],
    ['Entity Type:', device.entity_type || 'N/A'],
    ['Transport:', device.transport || 'N/A'],
  ];

  basicInfo.forEach(([label, value]) => {
    doc.setFont(undefined, 'bold');
    doc.text(label, 14, yPos);
    doc.setFont(undefined, 'normal');
    doc.text(String(value), 60, yPos);
    yPos += 7;
  });

  // Attributes Section
  if (device.attributes && device.attributes.length > 0) {
    yPos += 5;
    doc.setFontSize(14);
    doc.setTextColor(41, 128, 185);
    doc.text('Attributs', 14, yPos);
    yPos += 10;

    const attrHeaders = [['Nom', 'Type', 'Object ID']];
    const attrBody = device.attributes.map((attr: any) => [
      attr.name || '',
      attr.type || '',
      attr.object_id || '',
    ]);

    autoTable(doc, {
      head: attrHeaders,
      body: attrBody,
      startY: yPos,
      styles: { fontSize: 9 },
      headStyles: {
        fillColor: [41, 128, 185],
        textColor: 255,
      },
    });

    yPos = (doc as any).lastAutoTable.finalY + 10;
  }

  // Static Attributes Section
  if (device.static_attributes && device.static_attributes.length > 0) {
    doc.setFontSize(14);
    doc.setTextColor(41, 128, 185);
    doc.text('Attributs statiques', 14, yPos);
    yPos += 10;

    const staticHeaders = [['Nom', 'Type', 'Valeur']];
    const staticBody = device.static_attributes.map((attr: any) => [
      attr.name || '',
      attr.type || '',
      attr.value || '',
    ]);

    autoTable(doc, {
      head: staticHeaders,
      body: staticBody,
      startY: yPos,
      styles: { fontSize: 9 },
      headStyles: {
        fillColor: [41, 128, 185],
        textColor: 255,
      },
    });
  }

  // Save PDF
  doc.save(`${filename}.pdf`);
};

/**
 * Export real-time IoT data to Excel with special formatting
 */
export const exportIoTDataToExcel = (
  data: any[],
  deviceName: string,
  filename: string
) => {
  // Create workbook
  const wb = XLSX.utils.book_new();

  // Prepare metadata sheet
  const metadata = [
    ['Rapport de données IoT'],
    ['Appareil', deviceName],
    ['Date de génération', new Date().toLocaleString('fr-FR')],
    ['Nombre d\'enregistrements', data.length],
    [],
  ];

  const metaWs = XLSX.utils.aoa_to_sheet(metadata);
  XLSX.utils.book_append_sheet(wb, metaWs, 'Informations');

  // Prepare data sheet
  const dataWs = XLSX.utils.json_to_sheet(data);
  XLSX.utils.book_append_sheet(wb, dataWs, 'Données');

  // Generate and download file
  XLSX.writeFile(wb, `${filename}.xlsx`);
};
