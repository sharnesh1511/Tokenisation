import { createContext, useContext, useState } from "react";

type UserRole = "investor" | "developer" | "admin" | "regulator";

interface RoleContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  userId: string;
}

const RoleContext = createContext<RoleContextType>({
  role: "investor",
  setRole: () => {},
  userId: "user-1",
});

const roleUserMap: Record<UserRole, string> = {
  investor: "user-1",
  developer: "user-2",
  admin: "user-3",
  regulator: "user-4",
};

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<UserRole>(() => {
    if (typeof window !== "undefined") {
      return (localStorage.getItem("userRole") as UserRole) || "investor";
    }
    return "investor";
  });

  const handleSetRole = (newRole: UserRole) => {
    setRole(newRole);
    localStorage.setItem("userRole", newRole);
  };

  return (
    <RoleContext.Provider value={{ role, setRole: handleSetRole, userId: roleUserMap[role] }}>
      {children}
    </RoleContext.Provider>
  );
}

export const useRole = () => useContext(RoleContext);
