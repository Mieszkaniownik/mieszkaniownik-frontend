import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import { verifyEmail } from "../api/api";

function VerifyEmailPage() {
  const [params] = useSearchParams();
  const [state, setState] = useState<"pending" | "ok" | "failed">("pending");

  useEffect(() => {
    const token = params.get("token");
    if (token === null || token === "") {
      setState("failed");
      return;
    }
    void verifyEmail(token).then((ok) => setState(ok ? "ok" : "failed"));
  }, [params]);

  return (
    <main style={{ padding: "2rem", textAlign: "center" }}>
      {state === "pending" && <p>Weryfikacja adresu e-mail...</p>}
      {state === "ok" && <p>Adres e-mail zweryfikowany. Możesz się zalogować.</p>}
      {state === "failed" && <p>Link jest nieprawidłowy lub wygasł.</p>}
      <Link to="/login">Przejdź do logowania</Link>
    </main>
  );
}

export default VerifyEmailPage;
