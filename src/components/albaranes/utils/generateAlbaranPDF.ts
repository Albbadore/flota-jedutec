import jsPDF from "jspdf";
import logoJedutecBase64 from "@/assets/logo-jedutec-b64";

// Datos corporativos Jedutec
const EMPRESA = {
  nombre:    "JEDUTEC TRANSPORTES Y EXCAVACIONES S.L.",
  direccion: "C/ Ayllones, 5A  ·  C.P. 11620 – Jédula – Arcos de la Frontera, Cádiz",
  telefono:  "Telf.: 956 722 123  –  650 912 175",
  email:     "info@jedutec.com  ·  CIF: B11834728",
};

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
  jedutec_clientes?: { nombre: string; direccion?: string | null; telefono?: string | null };
  jedutec_obras?: { nombre: string; direccion?: string | null };
}

// Jedutec green #257700
const DARK_COLOR: [number, number, number]  = [30, 30, 30];
const GREEN_COLOR: [number, number, number] = [37, 119, 0];

export function generateAlbaranPDF(albaran: AlbaranData): jsPDF {
  const doc = new jsPDF();
  const pageWidth    = 210;
  const leftMargin   = 15;
  const rightMargin  = 195;
  const contentWidth = rightMargin - leftMargin;

  // === HEADER ===
  // Logo Jedutec (ajustado al area 48x24mm)
  try {
    doc.addImage(logoJedutecBase64, "PNG", leftMargin, 6, 48, 24);
  } catch {
    // Fallback: texto si falla la imagen
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...GREEN_COLOR);
    doc.text("JEDUTEC", leftMargin, 18);
  }

  // Datos empresa - lado derecho
  doc.setFontSize(7.5);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...DARK_COLOR);
  doc.text(EMPRESA.nombre, rightMargin, 10, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.text(EMPRESA.direccion, rightMargin, 15, { align: "right" });
  doc.text(EMPRESA.telefono,  rightMargin, 20, { align: "right" });
  doc.text(EMPRESA.email,     rightMargin, 25, { align: "right" });

  // Número de albarán — grande, en verde
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...GREEN_COLOR);
  doc.text(albaran.numero_albaran, rightMargin, 36, { align: "right" });

  // Separador
  doc.setDrawColor(...DARK_COLOR);
  doc.setLineWidth(0.5);
  doc.line(leftMargin, 40, rightMargin, 40);

  let yPos = 47;
  const lineHeight = 8;

  // Helper para dibujar campo con etiqueta + subrayado
  const drawField = (label: string, value: string, x: number, y: number, width: number) => {
    doc.setFontSize(8);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...DARK_COLOR);
    doc.text(label + ":", x, y);

    doc.setFont("helvetica", "normal");
    const labelW = doc.getTextWidth(label + ": ");
    doc.text(value || "", x + labelW + 1, y);

    doc.setDrawColor(180, 180, 180);
    doc.setLineWidth(0.2);
    doc.line(x + labelW + 1, y + 1, x + width, y + 1);
  };

  // Fila 1: CLIENTE | MATRÍCULA | FECHA
  drawField("CLIENTE",   albaran.jedutec_clientes?.nombre || "",                                          leftMargin, yPos, leftMargin + 80);
  drawField("MATRÍCULA", albaran.matricula_camion || "",                                                  100, yPos, 150);
  drawField("FECHA",     new Date(albaran.fecha_albaran).toLocaleDateString("es-ES"), 155, yPos, rightMargin);
  yPos += lineHeight + 2;

  // Fila 2: OBRA
  drawField("OBRA", albaran.jedutec_obras?.nombre || "", leftMargin, yPos, rightMargin);
  yPos += lineHeight + 2;

  // Fila 3: CANTIDAD | MATERIAL
  drawField("CANTIDAD", albaran.cantidad?.toString() || "", leftMargin, yPos, leftMargin + 60);
  drawField("MATERIAL", albaran.material || "",             85,         yPos, rightMargin);
  yPos += lineHeight + 2;

  // TRABAJOS REALIZADOS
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

  // ORIGEN
  drawField("ORIGEN",  albaran.origen  || "", leftMargin, yPos, rightMargin);
  yPos += lineHeight + 2;

  // DESTINO
  drawField("DESTINO", albaran.destino || "", leftMargin, yPos, rightMargin);
  yPos += lineHeight + 2;

  // PORTE COMPARTIDO (si aplica)
  if (albaran.origen_compartido || albaran.destino_compartido) {
    drawField("PORTE COMP. ORIGEN",  albaran.origen_compartido  || "", leftMargin, yPos, rightMargin);
    yPos += lineHeight + 2;
    drawField("PORTE COMP. DESTINO", albaran.destino_compartido || "", leftMargin, yPos, rightMargin);
    yPos += lineHeight + 2;
  }

  // HORAS DE ESPERA (si aplica)
  if (albaran.horas_espera !== null && albaran.horas_espera !== undefined) {
    drawField("HORAS DE ESPERA", String(albaran.horas_espera), leftMargin, yPos, rightMargin);
    yPos += lineHeight + 2;
  }

  // OBSERVACIONES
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
      doc.addImage(albaran.firma_base64, "PNG", leftMargin + 5, yPos + 2, 70, 30);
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
