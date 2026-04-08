import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { RoleProvider } from "@/contexts/RoleContext";
import Index from "./pages/Index";
import Clientes from "./pages/Clientes";
import Obras from "./pages/Obras";
import Albaranes from "./pages/Albaranes";
import Flota from "./pages/Flota";
import VehiculoPerfil from "./pages/VehiculoPerfil";
import Facturas from "./pages/Facturas";
import AlquilerCubas from "./pages/AlquilerCubas";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <RoleProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/clientes" element={<Clientes />} />
            <Route path="/obras" element={<Obras />} />
            <Route path="/albaranes" element={<Albaranes />} />
            <Route path="/flota" element={<Flota />} />
            <Route path="/flota/:id" element={<VehiculoPerfil />} />
            <Route path="/facturas" element={<Facturas />} />
            <Route path="/cubas" element={<AlquilerCubas />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </RoleProvider>
  </QueryClientProvider>
);

export default App;
