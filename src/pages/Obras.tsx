import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, ArrowLeft } from "lucide-react";
import { ObrasList } from "@/components/obras/ObrasList";
import { ObraForm } from "@/components/obras/ObraForm";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useRole } from "@/contexts/RoleContext";
import { RoleSwitcher } from "@/components/RoleSwitcher";

const Obras = () => {
  const navigate = useNavigate();
  const { isAdmin } = useRole();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedObra, setSelectedObra] = useState(null);

  const handleEdit = (obra: any) => {
    if (!isAdmin) return;
    setSelectedObra(obra);
    setIsFormOpen(true);
  };

  const handleClose = () => {
    setIsFormOpen(false);
    setSelectedObra(null);
  };

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <nav className="border-b border-border bg-secondary text-secondary-foreground mb-6">
        <div className="container mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 sm:gap-4 shrink-0">
              <Button variant="ghost" size="sm" onClick={() => navigate("/")}>
                <ArrowLeft className="h-4 w-4 mr-1 sm:mr-2" />
                Volver
              </Button>
              <h1 className="text-lg sm:text-xl font-semibold">
                {isAdmin ? "Obras" : "Obras"}
              </h1>
            </div>
            <div className="flex items-center gap-1 sm:gap-2 flex-wrap justify-end">
              <Button onClick={() => setIsFormOpen(true)} size="sm">
                <Plus className="h-4 w-4 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">Nueva Obra</span>
                <span className="sm:hidden">Nueva</span>
              </Button>
              <RoleSwitcher />
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-6">
        <Card>
          <CardHeader>
            <CardTitle>Lista de Obras</CardTitle>
          </CardHeader>
          <CardContent>
            <ObrasList onEdit={handleEdit} />
          </CardContent>
        </Card>
      </div>

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {selectedObra ? "Editar Obra" : "Nueva Obra"}
            </DialogTitle>
          </DialogHeader>
          <ObraForm
            obra={selectedObra}
            onSuccess={handleClose}
            onCancel={handleClose}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Obras;
