// 📌 RoleContext.tsx
import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export type UserRole = 'Super Admin' | 'Admin' | 'User';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  name: string;
  role: UserRole;
  organization?: string;
  isUploadAllowed?: boolean;
  avatarUrl?: string;
  phoneNumber?: string;
}

interface RoleContextType {
  currentUser?: User;
  setCurrentUser: (user: User) => void;
  updateCurrentUser: (updated: Partial<User>) => void;
  hasUploadPermission: () => boolean;
  canSeeAdminPanel: () => boolean;
  canSeeSuperAdminPanel: () => boolean;
}

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export const useRole = () => {
  const context = useContext(RoleContext);
  if (!context) {
    throw new Error("useRole must be used within a RoleProvider");
  }
  return context;
};

export const RoleProvider = ({ children }: { children: ReactNode }) => {
  const navigate = useNavigate();

  const [currentUser, setCurrentUserState] = useState<User | undefined>(() => {
    const storedUser = localStorage.getItem("currentUser");
    return storedUser ? JSON.parse(storedUser) : undefined;
  });

  const setCurrentUser = (user: User) => {
    setCurrentUserState(user);
    localStorage.setItem("currentUser", JSON.stringify(user));
  };

  // 🔥 Partial update for avatar, phone, etc.
  const updateCurrentUser = (updated: Partial<User>) => {
    setCurrentUserState(prev => {
      if (!prev) return prev;
      const merged = { ...prev, ...updated };
      localStorage.setItem("currentUser", JSON.stringify(merged));
      return merged;
    });
  };

  useEffect(() => {
    if (!currentUser) navigate("/login");
  }, [currentUser]);

  const hasUploadPermission = () =>
    currentUser?.role === "Super Admin" || currentUser?.isUploadAllowed === true;

  const canSeeAdminPanel = () => currentUser?.role === "Admin";
  const canSeeSuperAdminPanel = () => currentUser?.role === "Super Admin";

  const getFullName = () =>
    currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : "";

  return (
    <RoleContext.Provider
      value={{
        currentUser: currentUser
          ? { ...currentUser, name: getFullName() }
          : undefined,
        setCurrentUser,
        updateCurrentUser,
        hasUploadPermission,
        canSeeAdminPanel,
        canSeeSuperAdminPanel,
      }}
    >
      {children}
    </RoleContext.Provider>
  );
};
