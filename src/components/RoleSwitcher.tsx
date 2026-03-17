import { useRole } from "@/contexts/RoleContext";
import { Button } from "@/components/ui/button";
import { Shield, User } from "lucide-react";

export function RoleSwitcher() {
  const { role, setRole, isAdmin } = useRole();

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => setRole(isAdmin ? "trabajador" : "admin")}
      className="flex items-center gap-2"
    >
      {isAdmin ? (
        <>
          <Shield className="h-4 w-4" />
          <span className="hidden sm:inline">Admin</span>
        </>
      ) : (
        <>
          <User className="h-4 w-4" />
          <span className="hidden sm:inline">Trabajador</span>
        </>
      )}
    </Button>
  );
}
