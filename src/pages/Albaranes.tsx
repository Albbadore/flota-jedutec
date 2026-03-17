import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { AlbaranesList } from "@/components/albaranes/AlbaranesList";
import { AlbaranForm } from "@/components/albaranes/AlbaranForm";
import { RoleSwitcher } from "@/components/RoleSwitcher";

export default function Albaranes() {
  const navigate = useNavigate();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAlbaran, setEditingAlbaran] = useState<any>(null);

  const handleEdit = (albaran: any) => {
    setEditingAlbaran(albaran);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingAlbaran(null);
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
              <h1 className="text-lg sm:text-xl font-semibold">Albaranes</h1>
            </div>
            <div className="flex items-center gap-1 sm:gap-2 flex-wrap justify-end">
              <Button onClick={() => setIsFormOpen(true)} size="sm">
                <Plus className="h-4 w-4 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">Nuevo Albarán</span>
                <span className="sm:hidden">Nuevo</span>
              </Button>
              <RoleSwitcher />
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-6 space-y-6">
        {isFormOpen ? (
          <Card>
            <CardHeader>
              <CardTitle>
                {editingAlbaran ? 'Editar Albarán' : 'Nuevo Albarán'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <AlbaranForm 
                albaran={editingAlbaran}
                onClose={handleCloseForm}
              />
            </CardContent>
          </Card>
        ) : (
          <AlbaranesList onEdit={handleEdit} />
        )}
      </div>
    </div>
  );
}
