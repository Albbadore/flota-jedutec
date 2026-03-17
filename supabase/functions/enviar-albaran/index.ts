import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";
import { Resend } from "npm:resend@2.0.0";
import { jsPDF } from "npm:jspdf@2.5.2";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const resendApiKey = Deno.env.get("RESEND_API_KEY")!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);
const resend = new Resend(resendApiKey);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface AlbaranData {
  id: string;
  numero_albaran: string;
  fecha_albaran: string;
  matricula_camion: string;
  origen: string;
  destino: string;
  kg_transportados: number;
  observaciones: string;
  firma_base64: string;
  flota_general_clientes: { nombre: string; email: string };
  flota_general_obras: { nombre: string };
}

function generateAlbaranPDF(albaran: AlbaranData): Uint8Array {
  const doc = new jsPDF();
  doc.setFontSize(20);
  doc.text("ALBARÁN DE TRANSPORTE", 20, 30);
  doc.setFontSize(12);
  doc.text(`Número: ${albaran.numero_albaran}`, 20, 45);
  doc.text(`Fecha: ${new Date(albaran.fecha_albaran).toLocaleDateString('es-ES')}`, 20, 55);
  doc.setFontSize(14);
  doc.text("DATOS DEL CLIENTE:", 20, 75);
  doc.setFontSize(11);
  doc.text(`Cliente: ${albaran.flota_general_clientes.nombre}`, 20, 85);
  doc.text(`Obra: ${albaran.flota_general_obras.nombre}`, 20, 95);
  doc.setFontSize(14);
  doc.text("DATOS DEL TRANSPORTE:", 20, 115);
  doc.setFontSize(11);
  doc.text(`Matrícula: ${albaran.matricula_camion}`, 20, 125);
  doc.text(`Origen: ${albaran.origen}`, 20, 135);
  doc.text(`Destino: ${albaran.destino}`, 20, 145);
  doc.text(`Kg Transportados: ${albaran.kg_transportados}`, 20, 155);
  if (albaran.observaciones) {
    doc.setFontSize(14);
    doc.text("OBSERVACIONES:", 20, 175);
    doc.setFontSize(11);
    const splitObservaciones = doc.splitTextToSize(albaran.observaciones, 170);
    doc.text(splitObservaciones, 20, 185);
  }
  if (albaran.firma_base64) {
    doc.setFontSize(14);
    doc.text("FIRMA DEL CLIENTE:", 20, 220);
    try {
      doc.addImage(albaran.firma_base64, 'PNG', 20, 230, 100, 50);
    } catch (error) {
      console.error("Error al añadir firma:", error);
      doc.setFontSize(11);
      doc.text("Error al cargar la firma", 20, 240);
    }
  }
  return doc.output('arraybuffer') as Uint8Array;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  try {
    const { albaranId } = await req.json();
    if (!albaranId) throw new Error("ID del albarán es requerido");
    const { data: albaran, error: albaranError } = await supabase
      .from('flota_general_albaranes')
      .select(`*, flota_general_clientes (nombre, email), flota_general_obras (nombre)`)
      .eq('id', albaranId)
      .single();
    if (albaranError) throw new Error("Error al obtener el albarán: " + albaranError.message);
    if (!albaran) throw new Error("Albarán no encontrado");
    if (!albaran.firmado || !albaran.firma_base64) throw new Error("El albarán debe estar firmado antes de poder enviarlo");
    const pdfBuffer = generateAlbaranPDF(albaran);
    const pdfBase64 = btoa(String.fromCharCode(...pdfBuffer));
    const emailResponse = await resend.emails.send({
      from: "Albaranes <onboarding@resend.dev>",
      to: [albaran.flota_general_clientes.email],
      subject: `Albarán ${albaran.numero_albaran} - ${albaran.flota_general_clientes.nombre}`,
      html: `<h2>Nuevo Albarán de Transporte</h2><p><strong>Número:</strong> ${albaran.numero_albaran}</p><p><strong>Cliente:</strong> ${albaran.flota_general_clientes.nombre}</p><p><strong>Obra:</strong> ${albaran.flota_general_obras.nombre}</p><p><strong>Fecha:</strong> ${new Date(albaran.fecha_albaran).toLocaleDateString('es-ES')}</p><p><strong>Matrícula:</strong> ${albaran.matricula_camion}</p><p><strong>Origen:</strong> ${albaran.origen}</p><p><strong>Destino:</strong> ${albaran.destino}</p><p><strong>Kg Transportados:</strong> ${albaran.kg_transportados}</p>${albaran.observaciones ? `<p><strong>Observaciones:</strong> ${albaran.observaciones}</p>` : ''}<p>Adjunto encontrarás el albarán firmado en formato PDF.</p>`,
      attachments: [{ filename: `albaran_${albaran.numero_albaran}.pdf`, content: pdfBase64, content_type: 'application/pdf' }],
    });
    if (emailResponse.error) throw new Error("Error al enviar el email: " + emailResponse.error.message);
    await supabase.from('flota_general_albaranes').update({ enviado: true }).eq('id', albaranId);
    return new Response(JSON.stringify({ success: true, message: "Albarán enviado correctamente", emailId: emailResponse.data?.id }), { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message, success: false }), { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } });
  }
};

serve(handler);
