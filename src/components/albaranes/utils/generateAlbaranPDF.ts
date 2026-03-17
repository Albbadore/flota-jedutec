import jsPDF from "jspdf";

interface AlbaranData {
  numero_albaran: string;
  fecha_albaran: string;
  matricula_camion?: string | null;
  origen?: string | null;
  destino?: string | null;
  origen_compartido?: string | null;
  destino_compartido?: string | null;
  horas_espera?: number | null;
  cantidad?: number | null;
  material?: string | null;
  descripcion_servicio?: string | null;
  observaciones?: string | null;
  firma_base64?: string | null;
  flota_general_clientes?: { nombre: string; direccion?: string | null; telefono?: string | null };
  flota_general_obras?: { nombre: string; direccion?: string | null };
}

const DARK_COLOR: [number, number, number] = [30, 30, 30];
const RED_COLOR: [number, number, number] = [210, 70, 50];

export function generateAlbaranPDF(albaran: AlbaranData): jsPDF {
  const doc = new jsPDF();
  const pageWidth = 210;
  const leftMargin = 15;
  const rightMargin = 195;
  const contentWidth = rightMargin - leftMargin;

  // === HEADER ===
  // Logo placeholder box
  doc.setDrawColor(180, 180, 180);
  doc.setLineWidth(0.5);
  doc.rect(leftMargin, 8, 50, 20);
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(150, 150, 150);
  doc.text("Su Logo / Sus Datos", leftMargin + 25, 19, { align: "center" });

  // Company info placeholder - right side
  doc.setFontSize(7);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...DARK_COLOR);
  doc.text("Sus Datos de Empresa", rightMargin, 10, { align: "right" });
  doc.text("Sus Datos de Contacto", rightMargin, 15, { align: "right" });
  doc.text("Su Email de Empresa", rightMargin, 20, { align: "right" });

  // Albaran number - top right, large
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...RED_COLOR);
  doc.text(albaran.numero_albaran, rightMargin, 32, { align: "right" });

  // Separator line
  doc.setDrawColor(...DARK_COLOR);
  doc.setLineWidth(0.5);
  doc.line(leftMargin, 38, rightMargin, 38);

  let yPos = 44;
  const lineHeight = 8;
  const labelWidth = 35;

  // Helper to draw a field row
  const drawField = (label: string, value: string, x: number, y: number, width: number) => {
    doc.setFontSize(8);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...DARK_COLOR);
    doc.text(label + ":", x, y);

    doc.setFont("helvetica", "normal");
    const labelW = doc.getTextWidth(label + ": ");
    doc.text(value || "", x + labelW + 1, y);

    // Underline
    doc.setDrawColor(180, 180, 180);
    doc.setLineWidth(0.2);
    doc.line(x + labelW + 1, y + 1, x + width, y + 1);
  };

  // Row 1: CLIENTE | MATRÍCULA | FECHA
  drawField("CLIENTE", albaran.flota_general_clientes?.nombre || "", leftMargin, yPos, leftMargin + 80);
  drawField("MATRÍCULA", albaran.matricula_camion || "", 100, yPos, 150);
  drawField("FECHA", new Date(albaran.fecha_albaran).toLocaleDateString('es-ES'), 155, yPos, rightMargin);

  yPos += lineHeight + 2;

  // Row 2: OBRA
  drawField("OBRA", albaran.flota_general_obras?.nombre || "", leftMargin, yPos, rightMargin);

  yPos += lineHeight + 2;

  // Row 3: CANTIDAD | MATERIAL
  drawField("CANTIDAD", albaran.cantidad?.toString() || "", leftMargin, yPos, leftMargin + 60);
  drawField("MATERIAL", albaran.material || "", 85, yPos, rightMargin);

  yPos += lineHeight + 2;

  // Row 4: TRABAJOS REALIZADOS
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...DARK_COLOR);
  doc.text("TRABAJOS REALIZADOS:", leftMargin, yPos);
  yPos += 3;

  doc.setDrawColor(180, 180, 180);
  doc.setLineWidth(0.2);
  doc.rect(leftMargin, yPos, contentWidth, 20);

  if (albaran.descripcion_servicio) {
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    const lines = doc.splitTextToSize(albaran.descripcion_servicio, contentWidth - 4);
    doc.text(lines, leftMargin + 2, yPos + 5);
  }
  yPos += 24;

  // Row 5: ORIGEN
  drawField("ORIGEN", albaran.origen || "", leftMargin, yPos, rightMargin);
  yPos += lineHeight + 2;

  // Row 6: DESTINO
  drawField("DESTINO", albaran.destino || "", leftMargin, yPos, rightMargin);
  yPos += lineHeight + 2;

  // Row 7: PORTE COMPARTIDO (si aplica)
  if (albaran.origen_compartido || albaran.destino_compartido) {
    drawField("PORTE COMP. ORIGEN", albaran.origen_compartido || "", leftMargin, yPos, rightMargin);
    yPos += lineHeight + 2;

    drawField("PORTE COMP. DESTINO", albaran.destino_compartido || "", leftMargin, yPos, rightMargin);
    yPos += lineHeight + 2;
  }

  // Row 8: HORAS DE ESPERA (si aplica)
  if (albaran.horas_espera !== null && albaran.horas_espera !== undefined) {
    drawField("HORAS DE ESPERA", String(albaran.horas_espera), leftMargin, yPos, rightMargin);
    yPos += lineHeight + 2;
  }

  // Row 9: OBSERVACIONES
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...DARK_COLOR);
  doc.text("OBSERVACIONES:", leftMargin, yPos);
  yPos += 3;

  doc.setDrawColor(180, 180, 180);
  doc.setLineWidth(0.2);
  doc.rect(leftMargin, yPos, contentWidth, 15);

  if (albaran.observaciones) {
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    const obsLines = doc.splitTextToSize(albaran.observaciones, contentWidth - 4);
    doc.text(obsLines, leftMargin + 2, yPos + 5);
  }
  yPos += 20;

  // FIRMA
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...DARK_COLOR);
  doc.text("V.° B.° CLIENTE", leftMargin, yPos);
  yPos += 2;

  doc.setDrawColor(180, 180, 180);
  doc.rect(leftMargin, yPos, 80, 35);

  if (albaran.firma_base64) {
    try {
      doc.addImage(albaran.firma_base64, 'PNG', leftMargin + 5, yPos + 2, 70, 30);
    } catch (error) {
      console.error("Error al añadir firma:", error);
    }
  }


  return doc;
}

export function downloadAlbaranPDF(albaran: AlbaranData): void {
  const doc = generateAlbaranPDF(albaran);
  doc.save(`albaran_${albaran.numero_albaran}.pdf`);
}
