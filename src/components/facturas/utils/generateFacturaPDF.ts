import jsPDF from "jspdf";
import { generateAlbaranPDF } from "@/components/albaranes/utils/generateAlbaranPDF";
import logoJedutecBase64 from "@/assets/logo-jedutec-b64";

// Datos corporativos Jedutec
const EMPRESA = {
  nombre:    "JEDUTEC TRANSPORTES Y EXCAVACIONES S.L.",
  direccion: "C/ Ayllones, 5A  ·  C.P. 11620 – Jédula – Arcos de la Frontera, Cádiz",
  telefono:  "Telf.: 956 722 123  –  650 912 175",
  email:     "info@jedutec.com  ·  CIF: B11834728",
};

interface LineaFactura {
  numero_albaran: string;
  fecha: string;
  origen: string;
  destino: string;
  obra_nombre?: string;
  precio_unitario: number;
  cantidad: number;
  importe: number;
  horas_espera?: number;
  precio_hora_espera?: number;
  importe_espera?: number;
  es_compartido?: boolean;
  origen_compartido?: string;
  destino_compartido?: string;
  precio_compartido?: number;
  importe_compartido?: number;
}

interface FacturaData {
  numero_factura: string;
  cliente: {
    nombre: string;
    cif?: string;
    direccion?: string;
    telefono?: string;
    email?: string;
  };
  lineas: LineaFactura[];
  base_imponible: number;
  iva_porcentaje: number;
  iva_importe: number;
  total: number;
  mes: number;
  anio: number;
}

// Jedutec green #257700
const DARK: [number, number, number]  = [30, 30, 30];
const GREEN: [number, number, number] = [37, 119, 0];

const MESES = [
  "ENERO", "FEBRERO", "MARZO", "ABRIL", "MAYO", "JUNIO",
  "JULIO", "AGOSTO", "SEPTIEMBRE", "OCTUBRE", "NOVIEMBRE", "DICIEMBRE",
];

// Helper de cabecera compartida (factura y albaranes adjuntos)
function drawHeader(doc: jsPDF, lm: number, rm: number): void {
  // Logo Jedutec
  try {
    doc.addImage(logoJedutecBase64, "PNG", lm, 6, 48, 24);
  } catch {
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...GREEN);
    doc.text("JEDUTEC", lm, 18);
  }

  // Datos empresa - lado derecho
  doc.setFontSize(7.5);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...DARK);
  doc.text(EMPRESA.nombre, rm, 10, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.text(EMPRESA.direccion, rm, 15, { align: "right" });
  doc.text(EMPRESA.telefono,  rm, 20, { align: "right" });
  doc.text(EMPRESA.email,     rm, 25, { align: "right" });
}

export function generateFacturaPDF(data: FacturaData): jsPDF {
  const doc = new jsPDF();
  const lm = 15;
  const rm = 195;

  drawHeader(doc, lm, rm);

  // Número de factura — grande, en verde
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...GREEN);
  doc.text(`FACTURA ${data.numero_factura}`, rm, 36, { align: "right" });

  doc.setDrawColor(...DARK);
  doc.setLineWidth(0.5);
  doc.line(lm, 40, rm, 40);

  let y = 47;

  // Datos del cliente
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...DARK);
  doc.text("DATOS DEL CLIENTE:", lm, y);
  y += 6;
  doc.setFont("helvetica", "normal");
  doc.text(`Nombre/Razón Social: ${data.cliente.nombre || ""}`,     lm, y); y += 5;
  doc.text(`CIF/NIF: ${data.cliente.cif || ""}`,                    lm, y); y += 5;
  doc.text(`Dirección: ${data.cliente.direccion || ""}`,            lm, y); y += 5;
  doc.text(`Teléfono: ${data.cliente.telefono || ""}`,              lm, y); y += 5;
  doc.text(`Período: ${MESES[(data.mes || 1) - 1]} ${data.anio}`,   lm, y);
  y += 8;

  doc.setDrawColor(180, 180, 180);
  doc.setLineWidth(0.3);
  doc.line(lm, y, rm, y);
  y += 6;

  // Cabecera de tabla
  const cols = [lm, 40, 65, 105, 125, 145, 165, rm];
  doc.setFontSize(7);
  doc.setFont("helvetica", "bold");
  doc.setFillColor(240, 240, 240);
  doc.rect(lm, y - 4, rm - lm, 6, "F");
  doc.text("Nº ALBARÁN", cols[0] + 1, y);
  doc.text("FECHA",      cols[1] + 1, y);
  doc.text("CONCEPTO",   cols[2] + 1, y);
  doc.text("OBRA",       cols[3] + 1, y);
  doc.text("CANT.",      cols[4] + 1, y);
  doc.text("PRECIO",     cols[5] + 1, y);
  doc.text("IMPORTE",    cols[6] + 1, y);
  y += 6;

  // Filas de tabla
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);

  for (const l of data.lineas) {
    if (y > 245) {
      doc.addPage();
      y = 20;
    }

    doc.setTextColor(...DARK);
    doc.text(l.numero_albaran,                                              cols[0] + 1, y);
    doc.text(new Date(l.fecha).toLocaleDateString("es-ES"),                 cols[1] + 1, y);
    const desc      = `${l.origen} A ${l.destino}`;
    const descLines = doc.splitTextToSize(desc, 38);
    doc.text(descLines, cols[2] + 1, y);
    const obraLines = doc.splitTextToSize(l.obra_nombre || "", 18);
    doc.text(obraLines, cols[3] + 1, y);
    doc.text(l.cantidad.toString(),                                         cols[4] + 1, y);
    doc.text(`${l.precio_unitario.toFixed(2)} €`,                          cols[5] + 1, y);
    doc.text(`${l.importe.toFixed(2)} €`,                                  cols[6] + 1, y);

    const rowH = Math.max(descLines.length * 3.5, obraLines.length * 3.5, 5);
    doc.setDrawColor(220, 220, 220);
    doc.line(lm, y + 2, rm, y + 2);
    y += rowH + 2;

    // Línea de porte compartido
    if (l.es_compartido && (l.precio_compartido || 0) > 0) {
      if (y > 245) { doc.addPage(); y = 20; }
      doc.setTextColor(100, 100, 100);
      doc.text(`PORTE COMPARTIDO: ${l.origen_compartido} A ${l.destino_compartido}`, cols[2] + 1, y);
      doc.text(l.cantidad.toString(),                      cols[4] + 1, y);
      doc.text(`${(l.precio_compartido || 0).toFixed(2)} €`, cols[5] + 1, y);
      doc.text(`${(l.importe_compartido || 0).toFixed(2)} €`, cols[6] + 1, y);
      doc.setTextColor(...DARK);
      doc.line(lm, y + 2, rm, y + 2);
      y += 5;
    }

    // Línea de horas de espera
    if ((l.horas_espera || 0) > 0 && (l.precio_hora_espera || 0) > 0) {
      if (y > 245) { doc.addPage(); y = 20; }
      doc.setTextColor(100, 100, 100);
      doc.text("Horas de espera",                              cols[2] + 1, y);
      doc.text((l.horas_espera || 0).toString(),               cols[4] + 1, y);
      doc.text(`${(l.precio_hora_espera || 0).toFixed(2)} €`,  cols[5] + 1, y);
      doc.text(`${(l.importe_espera || 0).toFixed(2)} €`,      cols[6] + 1, y);
      doc.setTextColor(...DARK);
      doc.line(lm, y + 2, rm, y + 2);
      y += 5;
    }
  }

  // Totales
  y += 8;
  doc.setDrawColor(...DARK);
  doc.setLineWidth(0.5);
  doc.line(130, y - 4, rm, y - 4);

  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...DARK);
  doc.text("BASE IMPONIBLE:", 130, y);
  doc.text(`${data.base_imponible.toFixed(2)} €`, rm, y, { align: "right" });
  y += 6;
  doc.text(`IVA (${data.iva_porcentaje}%):`, 130, y);
  doc.text(`${data.iva_importe.toFixed(2)} €`, rm, y, { align: "right" });
  y += 6;
  doc.setFontSize(11);
  doc.setTextColor(...GREEN);
  doc.text("TOTAL:", 130, y);
  doc.text(`${data.total.toFixed(2)} €`, rm, y, { align: "right" });

  return doc;
}

interface AlbaranDataForPDF {
  numero_albaran: string;
  fecha_albaran: string;
  matricula_camion?: string | null;
  origen?: string | null;
  destino?: string | null;
  cantidad?: number | null;
  material?: string | null;
  descripcion_servicio?: string | null;
  observaciones?: string | null;
  firma_base64?: string | null;
  jedutec_clientes?: { nombre: string; direccion?: string | null; telefono?: string | null };
  jedutec_obras?: { nombre: string; direccion?: string | null };
}

export function generateFacturaConAlbaranesPDF(data: FacturaData, albaranes: AlbaranDataForPDF[]): jsPDF {
  const doc = generateFacturaPDF(data);

  for (const albaran of albaranes) {
    const albaranDoc = generateAlbaranPDF(albaran);
    const totalPages = albaranDoc.getNumberOfPages();

    for (let i = 1; i <= totalPages; i++) {
      albaranDoc.setPage(i);
      const pageData = albaranDoc.output("arraybuffer");

      doc.addPage();
      const pw = 210;
      const ph = 297;

      // Convert albaran page to image data and add to main doc
      break; // We'll use a different approach
    }

    // Remove the empty page we just added
    const lastPage = doc.getNumberOfPages();
    doc.deletePage(lastPage);

    // Regenerate albaran directly on the main doc
    addAlbaranPage(doc, albaran);
  }

  return doc;
}

function addAlbaranPage(doc: jsPDF, albaran: AlbaranDataForPDF) {
  doc.addPage();
  const leftMargin   = 15;
  const rightMargin  = 195;
  const contentWidth = rightMargin - leftMargin;

  drawHeader(doc, leftMargin, rightMargin);

  // Número de albarán en verde
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...GREEN);
  doc.text(albaran.numero_albaran, rightMargin, 36, { align: "right" });

  doc.setDrawColor(...DARK);
  doc.setLineWidth(0.5);
  doc.line(leftMargin, 40, rightMargin, 40);

  let yPos = 47;
  const lineHeight = 8;

  const drawField = (label: string, value: string, x: number, y: number, width: number) => {
    doc.setFontSize(8);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...DARK);
    doc.text(label + ":", x, y);
    doc.setFont("helvetica", "normal");
    const labelW = doc.getTextWidth(label + ": ");
    doc.text(value || "", x + labelW + 1, y);
    doc.setDrawColor(180, 180, 180);
    doc.setLineWidth(0.2);
    doc.line(x + labelW + 1, y + 1, x + width, y + 1);
  };

  drawField("CLIENTE",   albaran.jedutec_clientes?.nombre || "",                                          leftMargin, yPos, leftMargin + 80);
  drawField("MATRÍCULA", albaran.matricula_camion || "",                                                  100, yPos, 150);
  drawField("FECHA",     new Date(albaran.fecha_albaran).toLocaleDateString("es-ES"), 155, yPos, rightMargin);
  yPos += lineHeight + 2;

  drawField("OBRA",     albaran.jedutec_obras?.nombre || "", leftMargin, yPos, rightMargin);
  yPos += lineHeight + 2;

  drawField("CANTIDAD", albaran.cantidad?.toString() || "", leftMargin, yPos, leftMargin + 60);
  drawField("MATERIAL", albaran.material || "",             85,         yPos, rightMargin);
  yPos += lineHeight + 2;

  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...DARK);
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

  drawField("ORIGEN",  albaran.origen  || "", leftMargin, yPos, rightMargin);
  yPos += lineHeight + 2;
  drawField("DESTINO", albaran.destino || "", leftMargin, yPos, rightMargin);
  yPos += lineHeight + 2;

  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...DARK);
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

  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...DARK);
  doc.text("V.° B.° CLIENTE", leftMargin, yPos);
  yPos += 2;
  doc.setDrawColor(180, 180, 180);
  doc.rect(leftMargin, yPos, 80, 35);
  if (albaran.firma_base64) {
    try {
      doc.addImage(albaran.firma_base64, "PNG", leftMargin + 5, yPos + 2, 70, 30);
    } catch {}
  }
}
