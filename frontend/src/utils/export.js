import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export const exportChartAsPNG = async (elementId, filename = 'chart.png') => {
  const element = document.getElementById(elementId);
  if (!element) return;
  const canvas = await html2canvas(element, { backgroundColor: '#0a0f1a' });
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  link.click();
};

export const exportReportPDF = (title, summary, data = []) => {
  const doc = new jsPDF();
  doc.setFontSize(20);
  doc.text(title, 20, 20);
  doc.setFontSize(10);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 20, 30);

  let y = 45;
  doc.setFontSize(12);
  Object.entries(summary).forEach(([key, val]) => {
    if (typeof val === 'object') return;
    doc.text(`${key}: ${val}`, 20, y);
    y += 8;
  });

  y += 10;
  doc.setFontSize(11);
  doc.text('Detection Records', 20, y);
  y += 8;
  doc.setFontSize(9);
  data.slice(0, 20).forEach((item, i) => {
    if (y > 270) {
      doc.addPage();
      y = 20;
    }
    doc.text(
      `${i + 1}. ${item.sourceType || 'N/A'} - Anomaly: ${item.isAnomaly ? 'Yes' : 'No'} - ${item.overallConfidence?.toFixed(2) || 0}`,
      20,
      y
    );
    y += 6;
  });

  doc.save(`${title.replace(/\s+/g, '_').toLowerCase()}.pdf`);
};

export const downloadCSV = (content, filename = 'export.csv') => {
  const blob = new Blob([content], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};
