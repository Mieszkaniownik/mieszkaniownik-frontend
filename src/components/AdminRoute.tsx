import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";

import useUser from "../context/UserContext/useUser";
import Header from "./Header";
import Loading from "./Loading";

interface AdminRouteProps {
  children: ReactNode;
}

function AdminRoute({ children }: AdminRouteProps) {
  const { user } = useUser();
  const hasToken = Boolean(
    window.sessionStorage.getItem("mieszkaniownik:token"),
  );

  if (!hasToken) {
    return <Navigate to="/login" replace />;
  }

  if (!user) {
    return (
      <>
        <Header />
        <main className="mt-16 flex min-h-[60vh] items-center justify-center">
          <Loading />
        </main>
      </>
    );
  }

  if (user.role !== "ADMIN") {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default AdminRoute;
