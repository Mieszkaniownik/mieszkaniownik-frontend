import { useContext } from "react";

import { UserContext } from "./UserProvider";
import type { UserContextValue } from "./UserProvider";

function useUser(): UserContextValue {
  const context = useContext(UserContext);
  if (context === null) {
    throw new Error("useUser must be used within a UserProvider");
  }

  return context;
}

export default useUser;
