import { Truck, Settings, BarChart3, FileText, Users, Euro, MapPin, TrendingDown, Container } from "lucide-react";
import { useRole } from "@/contexts/RoleContext";
import { RoleSwitcher } from "@/components/RoleSwitcher";
import { FlotaAlertas } from "@/components/dashboard/FlotaAlertas";
import logoJedutec from "@/assets/logo-jedutec.png";

const Index = () => {
  const { isAdmin } = useRole();

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      {/* Header */}
      <nav className="border-b border-border bg-secondary text-secondary-foreground">
        <div className="container mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between gap-2">
            <a href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity shrink-0">
              <img src={logoJedutec} alt="Jedutec" className="h-10 w-auto object-contain" />
              <div className="hidden sm:block text-sm font-semibold text-secondary-foreground/80 leading-tight">
                Transportes y<br />Excavaciones
              </div>
            </a>
            <div className="flex items-center gap-1 sm:gap-2 flex-wrap justify-end">
              {isAdmin && (
                <a
                  href="/clientes"
                  className="px-4 py-2 text-sm font-medium text-secondary-foreground hover:bg-secondary-foreground/10 rounded-md transition-colors"
                >
                  Clientes
                </a>
              )}
              <a
                href="/obras"
                className="px-4 py-2 text-sm font-medium text-secondary-foreground hover:bg-secondary-foreground/10 rounded-md transition-colors"
              >
                Obras
              </a>
              <a
                href="/albaranes"
                className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
              >
                Albaranes
              </a>
              {isAdmin && (
                <a
                  href="/flota"
                  className="px-4 py-2 text-sm font-medium text-secondary-foreground hover:bg-secondary-foreground/10 rounded-md transition-colors"
                >
                  Flota
                </a>
              )}
              {isAdmin && (
                <a
                  href="/facturas"
                  className="px-4 py-2 text-sm font-medium text-secondary-foreground hover:bg-secondary-foreground/10 rounded-md transition-colors"
                >
                  Facturas
                </a>
              )}
              <a
                href="/cubas"
                className="px-4 py-2 text-sm font-medium text-secondary-foreground hover:bg-secondary-foreground/10 rounded-md transition-colors flex items-center gap-1.5"
              >
                <Container className="h-3.5 w-3.5" />
                Cubas
              </a>
              <div className="ml-2 border-l border-secondary-foreground/20 pl-4">
                <RoleSwitcher />
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-secondary text-secondary-foreground py-16">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl">
            <div className="flex items-center gap-5 mb-6">
              <img src={logoJedutec} alt="Jedutec" className="h-20 w-auto object-contain" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              JEDUTEC
            </h1>
            <p className="text-xl md:text-2xl opacity-90 mb-2">
              Transportes y Excavaciones
            </p>
            <p className="text-lg opacity-80 mb-6">
              JEDUTEC TRANSPORTES Y EXCAVACIONES S.L.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="/albaranes"
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 transition-colors"
              >
                <FileText className="h-5 w-5" />
                Crear Albarán
              </a>
              {isAdmin && (
                <a
                  href="/clientes"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-secondary-foreground/10 text-secondary-foreground rounded-lg font-semibold hover:bg-secondary-foreground/20 transition-colors"
                >
                  <Users className="h-5 w-5" />
                  Ver Clientes
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Servicios */}
      <main className="container mx-auto px-6 py-12 space-y-12">
        {isAdmin && <FlotaAlertas />}

        <h2 className="text-2xl font-bold text-foreground mb-8 text-center">
          Servicios Jedutec
        </h2>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          <div className="bg-card border border-border rounded-xl p-6 hover:shadow-lg hover:border-primary/30 transition-all">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
              <Truck className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Gestión de Flota</h3>
            <p className="text-muted-foreground text-sm">
              Control completo de camiones, góndolas, bañeras, pisos móviles y bateas. Seguimiento de matrículas y estado de cada unidad.
            </p>
          </div>

          <div className="bg-card border border-border rounded-xl p-6 hover:shadow-lg hover:border-primary/30 transition-all">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
              <Settings className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Control de Mantenimiento</h3>
            <p className="text-muted-foreground text-sm">
              Registro y seguimiento de revisiones, mantenimientos programados y alertas de vencimiento por kilometraje o fecha.
            </p>
          </div>

          <div className="bg-card border border-border rounded-xl p-6 hover:shadow-lg hover:border-primary/30 transition-all">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
              <MapPin className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Transporte Nacional</h3>
            <p className="text-muted-foreground text-sm">
              Control de orígenes y destinos, registro de portes de materiales de construcción, áridos, residuos y cargas especiales.
            </p>
          </div>

          <div className="bg-card border border-border rounded-xl p-6 hover:shadow-lg hover:border-primary/30 transition-all">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
              <TrendingDown className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Análisis de Costes</h3>
            <p className="text-muted-foreground text-sm">
              Análisis detallado de costes por vehículo, ruta y cliente. Informes de rentabilidad y seguimiento de precios por destino.
            </p>
          </div>

          <div className="bg-card border border-border rounded-xl p-6 hover:shadow-lg hover:border-primary/30 transition-all">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
              <FileText className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Albaranes y Facturación</h3>
            <p className="text-muted-foreground text-sm">
              Creación de albaranes con firma digital, generación de PDF y facturación mensual automática por cliente.
            </p>
          </div>

          {/* ALQUILER DE CUBAS - Enlace a la página del módulo */}
          <a
            href="/cubas"
            className="bg-card border-2 border-dashed border-primary/40 rounded-xl p-6 hover:shadow-lg hover:border-primary/70 hover:bg-primary/5 transition-all relative overflow-hidden group"
          >
            <div className="absolute top-3 right-3">
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                Próximamente
              </span>
            </div>
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
              <Container className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Alquiler de Cubas</h3>
            <p className="text-muted-foreground text-sm mb-3">
              Gestión integral del alquiler de cubas para residuos industriales, escombros y
              almacenamiento temporal. Cubas de diferentes tamaños adaptadas a cada necesidad.
            </p>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-primary/60 shrink-0" />
                Cubas para residuos industriales y urbanos
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-primary/60 shrink-0" />
                Alquiler a corto y largo plazo
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-primary/60 shrink-0" />
                Ver detalles del servicio →
              </li>
            </ul>
          </a>
        </div>

        {/* Accesos rápidos */}
        <h2 className="text-2xl font-bold text-foreground mb-6 text-center">
          Gestión del Negocio
        </h2>

        <div className={`grid gap-6 max-w-5xl mx-auto ${isAdmin ? 'md:grid-cols-3 lg:grid-cols-6' : 'md:grid-cols-2 lg:grid-cols-4'}`}>
          {isAdmin && (
            <a
              href="/clientes"
              className="bg-card border border-border rounded-xl p-6 hover:shadow-lg hover:border-primary transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center group-hover:bg-primary transition-colors">
                  <Users className="h-6 w-6 text-muted-foreground group-hover:text-primary-foreground transition-colors" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">Clientes</h3>
                  <p className="text-muted-foreground text-sm">Gestionar clientes</p>
                </div>
              </div>
            </a>
          )}

          <a
            href="/obras"
            className="bg-card border border-border rounded-xl p-6 hover:shadow-lg hover:border-primary transition-all group"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center group-hover:bg-primary transition-colors">
                <MapPin className="h-6 w-6 text-muted-foreground group-hover:text-primary-foreground transition-colors" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground">Obras</h3>
                <p className="text-muted-foreground text-sm">Consultar obras</p>
              </div>
            </div>
          </a>

          <a
            href="/albaranes"
            className="bg-card border border-border rounded-xl p-6 hover:shadow-lg hover:border-primary transition-all group"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
                <FileText className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground">Albaranes</h3>
                <p className="text-muted-foreground text-sm">Crear y gestionar</p>
              </div>
            </div>
          </a>

          {isAdmin && (
            <a
              href="/flota"
              className="bg-card border border-border rounded-xl p-6 hover:shadow-lg hover:border-primary transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center group-hover:bg-primary transition-colors">
                  <Truck className="h-6 w-6 text-muted-foreground group-hover:text-primary-foreground transition-colors" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">Flota</h3>
                  <p className="text-muted-foreground text-sm">Gestionar vehículos</p>
                </div>
              </div>
            </a>
          )}

          {isAdmin && (
            <a
              href="/facturas"
              className="bg-card border border-border rounded-xl p-6 hover:shadow-lg hover:border-primary transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center group-hover:bg-primary transition-colors">
                  <Euro className="h-6 w-6 text-muted-foreground group-hover:text-primary-foreground transition-colors" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">Facturas</h3>
                  <p className="text-muted-foreground text-sm">Facturación mensual</p>
                </div>
              </div>
            </a>
          )}

          {/* Acceso rápido a Alquiler de Cubas — visible para todos */}
          <a
            href="/cubas"
            className="bg-card border border-dashed border-primary/30 rounded-xl p-6 hover:shadow-lg hover:border-primary/70 hover:bg-primary/5 transition-all group"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <Container className="h-6 w-6 text-primary" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-semibold text-foreground">Cubas</h3>
                  <span className="text-xs text-primary border border-primary/30 rounded-full px-1.5 py-0.5 leading-none">
                    Nuevo
                  </span>
                </div>
                <p className="text-muted-foreground text-sm">Alquiler de cubas</p>
              </div>
            </div>
          </a>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-secondary text-secondary-foreground py-8 mt-12">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img src={logoJedutec} alt="Jedutec" className="h-8 w-auto object-contain opacity-90" />
              <span className="text-sm opacity-80">
                JEDUTEC TRANSPORTES Y EXCAVACIONES S.L.
              </span>
            </div>
            <div className="text-xs opacity-60 text-center md:text-right space-y-0.5">
              <p>C/ Ayllones, 5A · 11620 Jédula, Arcos de la Frontera (Cádiz)</p>
              <p>Tel.: 956 722 123 · 650 912 175 · info@jedutec.com · CIF: B11834728</p>
              <p className="mt-1">© {new Date().getFullYear()} Jedutec · Gestión de Flota</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
