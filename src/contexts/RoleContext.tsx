import { createContext, useContext, useState, useEffect, ReactNode } from "react";

type Role = "admin" | "trabajador";

interface RoleContextType {
  role: Role;
  setRole: (role: Role) => void;
  isAdmin: boolean;
}

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<Role>(() => {
    const stored = localStorage.getItem("app_role");
    return (stored === "admin" || stored === "trabajador") ? stored : "trabajador";
  });

  const setRole = (newRole: Role) => {
    setRoleState(newRole);
    localStorage.setItem("app_role", newRole);
  };

  useEffect(() => {
    localStorage.setItem("app_role", role);
  }, [role]);

  return (
    <RoleContext.Provider value={{ role, setRole, isAdmin: role === "admin" }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const context = useContext(RoleContext);
  if (context === undefined) {
    throw new Error("useRole must be used within a RoleProvider");
  }
  return context;
}
