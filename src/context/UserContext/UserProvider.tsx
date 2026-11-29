import { createContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";

import { getUserData } from "../../api/api";
import type { UserData } from "../../api/api";

export interface UserContextValue {
  user: UserData | null;
  login: (user: UserData) => void;
  logout: () => void;
}

export const UserContext = createContext<UserContextValue | null>(null);

function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserData | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = window.sessionStorage.getItem("mieszkaniownik:token");
    if (!token) {
      return;
    }

    async function fetchUser() {
      const userData = await getUserData();
      if (userData) {
        setUser(userData);
      }
    }

    void fetchUser();
  }, []);

  function logout() {
    window.sessionStorage.removeItem("mieszkaniownik:token");
    setUser(null);
    navigate("/dashboard");
  }

  return (
    <UserContext.Provider value={{ user, login: setUser, logout }}>
      {children}
    </UserContext.Provider>
  );
}

export default UserProvider;
