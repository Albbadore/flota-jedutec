import { Truck, Settings, BarChart3, FileText, Users, Euro, MapPin, TrendingDown } from "lucide-react";
import { useRole } from "@/contexts/RoleContext";
import { RoleSwitcher } from "@/components/RoleSwitcher";
import { FlotaAlertas } from "@/components/dashboard/FlotaAlertas";

const Index = () => {
  const { isAdmin } = useRole();

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      {/* Header */}
      <nav className="border-b border-border bg-secondary text-secondary-foreground">
        <div className="container mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between gap-2">
            <a href="/" className="flex items-center gap-4 hover:opacity-80 transition-opacity shrink-0">
              <div className="text-2xl font-bold text-primary">Gestión Flota</div>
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
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              GESTIÓN FLOTA
            </h1>
            <p className="text-xl md:text-2xl opacity-90 mb-2">
              Gestión de Vehículos y Transportes
            </p>
            <p className="text-lg opacity-80 mb-6">
              Su Empresa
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
          Nuestros Servicios
        </h2>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          <div className="bg-card border border-border rounded-xl p-6 hover:shadow-lg hover:border-primary/30 transition-all">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
              <Truck className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Gestión de Vehículos</h3>
            <p className="text-muted-foreground text-sm">
              Control completo de la flota de vehículos, registro de matrículas y seguimiento del estado de cada unidad.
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
            <h3 className="text-lg font-semibold text-foreground mb-2">Seguimiento de Rutas</h3>
            <p className="text-muted-foreground text-sm">
              Control de orígenes y destinos, registro de portes y gestión de rutas compartidas entre vehículos.
            </p>
          </div>

          <div className="bg-card border border-border rounded-xl p-6 hover:shadow-lg hover:border-primary/30 transition-all">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
              <TrendingDown className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Análisis de Costes</h3>
            <p className="text-muted-foreground text-sm">
              Análisis detallado de costes por vehículo, ruta y cliente. Generación de informes y seguimiento de rentabilidad.
            </p>
          </div>

          <div className="bg-card border border-border rounded-xl p-6 hover:shadow-lg hover:border-primary/30 transition-all">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
              <FileText className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Gestión de Albaranes</h3>
            <p className="text-muted-foreground text-sm">
              Creación y gestión de albaranes de transporte con firma digital y generación de documentos PDF.
            </p>
          </div>

          <div className="bg-card border border-border rounded-xl p-6 hover:shadow-lg hover:border-primary/30 transition-all">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
              <BarChart3 className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Facturación</h3>
            <p className="text-muted-foreground text-sm">
              Generación automática de facturas mensuales por cliente a partir de los albaranes registrados.
            </p>
          </div>
        </div>

        {/* Accesos rápidos */}
        <h2 className="text-2xl font-bold text-foreground mb-6 text-center">
          Gestión del Negocio
        </h2>

        <div className={`grid gap-6 max-w-5xl mx-auto ${isAdmin ? 'md:grid-cols-5' : 'md:grid-cols-3'}`}>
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
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-secondary text-secondary-foreground py-8 mt-12">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="text-lg font-bold text-primary">Gestión Flota</div>
              <span className="text-sm opacity-80">
                Su Empresa
              </span>
            </div>
            <p className="text-sm opacity-70">
              © {new Date().getFullYear()} Gestión Flota · Gestión de Vehículos y Transportes
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
