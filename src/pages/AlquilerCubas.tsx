import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Container,
  Phone,
  Mail,
  Clock,
  Recycle,
  HardHat,
  Wheat,
  Factory,
  CalendarClock,
  ClipboardList,
  BarChart3,
  Wrench,
} from "lucide-react";
import { useRole } from "@/contexts/RoleContext";
import { RoleSwitcher } from "@/components/RoleSwitcher";
import logoJedutec from "@/assets/logo-jedutec.png";

// ---------------------------------------------------------------------------
// Tipos de cuba disponibles
// ---------------------------------------------------------------------------
const TIPOS_CUBA = [
  {
    nombre: "Cuba pequeña",
    capacidad: "3 m³",
    uso: "Residuos domésticos, escombros ligeros, jardín",
    icono: Recycle,
  },
  {
    nombre: "Cuba mediana",
    capacidad: "6 m³",
    uso: "Obras de reforma, escombros de construcción",
    icono: HardHat,
  },
  {
    nombre: "Cuba grande",
    capacidad: "12 m³",
    uso: "Demoliciones, residuos industriales, grandes obras",
    icono: Factory,
  },
  {
    nombre: "Cuba agrícola",
    capacidad: "8 m³",
    uso: "Cereales, productos agrícolas a granel",
    icono: Wheat,
  },
];

// ---------------------------------------------------------------------------
// Secciones de funcionalidad futura (placeholder visual)
// ---------------------------------------------------------------------------
const FUNCIONALIDADES_FUTURAS = [
  {
    icono: ClipboardList,
    titulo: "Registro de contratos",
    descripcion: "Alta y gestión de contratos de alquiler con datos del cliente, tipo de cuba, fechas y condiciones.",
    estado: "Planificado",
  },
  {
    icono: CalendarClock,
    titulo: "Control de disponibilidad",
    descripcion: "Calendario de cubas en uso, libres y en mantenimiento. Reservas y asignaciones por fecha.",
    estado: "Planificado",
  },
  {
    icono: BarChart3,
    titulo: "Facturación automática",
    descripcion: "Generación de albaranes y facturas de alquiler integrados con el módulo de facturación existente.",
    estado: "Planificado",
  },
  {
    icono: Wrench,
    titulo: "Mantenimiento de cubas",
    descripcion: "Registro del estado, limpiezas y reparaciones de cada cuba. Historial por unidad.",
    estado: "Planificado",
  },
];

// ---------------------------------------------------------------------------
const AlquilerCubas = () => {
  const navigate = useNavigate();
  const { isAdmin } = useRole();

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      {/* Navbar */}
      <nav className="border-b border-border bg-secondary text-secondary-foreground">
        <div className="container mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 sm:gap-4 shrink-0">
              <Button variant="ghost" size="sm" onClick={() => navigate("/")}>
                <ArrowLeft className="h-4 w-4 mr-1 sm:mr-2" />
                Volver
              </Button>
              <a href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                <img src={logoJedutec} alt="Jedutec" className="h-8 w-auto object-contain" />
              </a>
              <h1 className="text-lg sm:text-xl font-semibold">Alquiler de Cubas</h1>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="border-primary/40 text-primary text-xs hidden sm:flex">
                Próximamente
              </Badge>
              <RoleSwitcher />
            </div>
          </div>
        </div>
      </nav>

      {/* Hero de sección */}
      <section className="bg-secondary text-secondary-foreground py-10">
        <div className="container mx-auto px-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="w-14 h-14 bg-primary/20 rounded-xl flex items-center justify-center shrink-0">
              <Container className="h-8 w-8 text-primary" />
            </div>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h2 className="text-2xl sm:text-3xl font-bold">Alquiler de Cubas</h2>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/20 text-primary border border-primary/30">
                  En desarrollo
                </span>
              </div>
              <p className="text-secondary-foreground/80 text-base max-w-2xl">
                Servicio de alquiler de cubas para residuos industriales, escombros y almacenamiento
                temporal. Esta sección está preparada para la gestión completa del servicio.
              </p>
            </div>
          </div>
        </div>
      </section>

      <main className="container mx-auto px-6 py-10 space-y-12">

        {/* Aviso informativo */}
        <div className="bg-primary/5 border border-primary/20 rounded-xl p-5 flex gap-4 items-start">
          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
            <Container className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="font-semibold text-foreground mb-1">Módulo en preparación</p>
            <p className="text-muted-foreground text-sm">
              La gestión completa de contratos, disponibilidad y facturación de alquiler de cubas
              está planificada para una próxima versión. Por ahora puede consultar la información
              del servicio y contactar directamente con Jedutec para solicitar una cuba.
            </p>
          </div>
        </div>

        {/* Tipos de cuba */}
        <section>
          <h3 className="text-xl font-bold text-foreground mb-6">Tipos de Cuba Disponibles</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {TIPOS_CUBA.map((cuba) => {
              const Icon = cuba.icono;
              return (
                <Card key={cuba.nombre} className="border-border hover:border-primary/30 hover:shadow-md transition-all">
                  <CardHeader className="pb-2">
                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mb-3">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <CardTitle className="text-base">{cuba.nombre}</CardTitle>
                    <p className="text-2xl font-bold text-primary">{cuba.capacidad}</p>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground text-sm">{cuba.uso}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Cómo funciona el servicio */}
        <section>
          <h3 className="text-xl font-bold text-foreground mb-6">Cómo Funciona el Servicio</h3>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { paso: "1", titulo: "Solicitud", desc: "Contacta con Jedutec indicando el tipo de cuba, ubicación y fechas de alquiler.", color: "bg-primary" },
              { paso: "2", titulo: "Entrega",   desc: "Transportamos y colocamos la cuba en el lugar indicado en el plazo acordado.",     color: "bg-primary/80" },
              { paso: "3", titulo: "Recogida",  desc: "Una vez finalizado el servicio, recogemos la cuba y gestionamos los residuos.",     color: "bg-primary/60" },
            ].map((item) => (
              <div key={item.paso} className="flex gap-4">
                <div className={`w-10 h-10 ${item.color} rounded-full flex items-center justify-center text-white font-bold text-lg shrink-0`}>
                  {item.paso}
                </div>
                <div>
                  <h4 className="font-semibold text-foreground mb-1">{item.titulo}</h4>
                  <p className="text-muted-foreground text-sm">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Funcionalidades futuras */}
        <section>
          <div className="flex items-center gap-3 mb-6">
            <h3 className="text-xl font-bold text-foreground">Funcionalidades Planificadas</h3>
            <span className="text-xs text-muted-foreground border border-border rounded-full px-3 py-0.5">
              Próxima versión
            </span>
          </div>
          <div className="grid sm:grid-cols-2 gap-5">
            {FUNCIONALIDADES_FUTURAS.map((f) => {
              const Icon = f.icono;
              return (
                <div
                  key={f.titulo}
                  className="bg-card border border-dashed border-border rounded-xl p-5 flex gap-4 opacity-75 hover:opacity-100 transition-opacity"
                >
                  <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center shrink-0">
                    <Icon className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-foreground text-sm">{f.titulo}</h4>
                      <span className="text-xs text-muted-foreground border border-border rounded-full px-2 py-0.5">{f.estado}</span>
                    </div>
                    <p className="text-muted-foreground text-sm">{f.descripcion}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Contacto */}
        <section className="bg-secondary text-secondary-foreground rounded-xl p-8">
          <h3 className="text-xl font-bold mb-2">Solicitar una Cuba</h3>
          <p className="text-secondary-foreground/80 text-sm mb-6">
            Para contratar el servicio de alquiler de cubas, contacta directamente con Jedutec:
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <a
              href="tel:956722123"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors text-sm"
            >
              <Phone className="h-4 w-4" />
              956 722 123 / 650 912 175
            </a>
            <a
              href="mailto:info@jedutec.com"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-secondary-foreground/10 text-secondary-foreground rounded-lg font-medium hover:bg-secondary-foreground/20 transition-colors text-sm"
            >
              <Mail className="h-4 w-4" />
              info@jedutec.com
            </a>
            <div className="inline-flex items-center gap-2 px-5 py-2.5 text-secondary-foreground/70 text-sm">
              <Clock className="h-4 w-4" />
              Lun–Vie 8:00–18:00
            </div>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="bg-secondary text-secondary-foreground py-6 mt-8">
        <div className="container mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img src={logoJedutec} alt="Jedutec" className="h-7 w-auto object-contain opacity-90" />
            <span className="text-sm opacity-70">JEDUTEC TRANSPORTES Y EXCAVACIONES S.L.</span>
          </div>
          <p className="text-xs opacity-50">C/ Ayllones, 5A · 11620 Jédula, Cádiz · CIF: B11834728</p>
        </div>
      </footer>
    </div>
  );
};

export default AlquilerCubas;
