export interface UserData {
  id: number;
  email: string;
  role: string;
  username?: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

interface LoginPayload {
  email: string;
  password: string;
}

interface RegisterPayload {
  email?: string;
  password?: string;
  username?: string;
  [key: string]: unknown;
}

export const API_BASE_URL: string =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ||
  "http://localhost:5001";
console.log("[API] Using API_BASE_URL:", API_BASE_URL);

export class ApiError extends Error {
  status: number | null;

  constructor(message: string, status: number | null = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = window.sessionStorage.getItem("mieszkaniownik:token");

  const config: RequestInit = {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token !== null ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...(options.body !== undefined ? { body: options.body } : {}),
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

    if (!response.ok) {
      const errorData = (await response.json().catch(() => ({}))) as {
        message?: string;
      };
      throw new ApiError(
        errorData.message ?? "Nieznany błąd API",
        response.status,
      );
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError("Błąd sieci", null);
  }
}

export const apiGet = <T>(endpoint: string): Promise<T> =>
  apiRequest<T>(endpoint, { method: "GET" });

export const apiPost = <T>(endpoint: string, data?: unknown): Promise<T> =>
  apiRequest<T>(endpoint, { method: "POST", body: JSON.stringify(data) });

export const apiPatch = <T>(endpoint: string, data?: unknown): Promise<T> =>
  apiRequest<T>(endpoint, { method: "PATCH", body: JSON.stringify(data) });

export const apiDelete = <T>(endpoint: string): Promise<T> =>
  apiRequest<T>(endpoint, { method: "DELETE" });

export async function authLogin({
  email,
  password,
}: LoginPayload): Promise<UserData | null> {
  try {
    const data = await apiPost<{ token: string }>("/auth/login", {
      email,
      password,
    });

    window.sessionStorage.setItem("mieszkaniownik:token", data.token);

    return (await getUserData()) ?? null;
  } catch (error) {
    console.error(error);
    if (isApiError(error)) {
      if (error.status === 400) {
        alert("Podany email nie jest poprawny");
        return null;
      }
      if (error.status === 401) {
        alert("Nieprawidłowy email, hasło lub konto nieaktywne");
        return null;
      }
      if (error.status === 403) {
        alert("Adres e-mail nie został zweryfikowany. Sprawdź skrzynkę.");
        return null;
      }
      if (error.status === 404) {
        alert("Konto o podanym emailu nie istnieje");
        return null;
      }
    }
    alert("Błąd logowania");
    return null;
  }
}

export async function authRegister(
  userData: RegisterPayload = {},
): Promise<boolean> {
  try {
    await apiPost("/auth/register", userData);
    alert(
      "Konto utworzone. Sprawdź skrzynkę e-mail i kliknij link weryfikacyjny, aby się zalogować.",
    );
    return true;
  } catch (error) {
    console.error(error);
    if (isApiError(error)) {
      if (error.status === 400) {
        alert("Nieprawidłowe dane lub walidacja nie powiodła się");
        return false;
      }
      if (error.status === 409) {
        alert("Ta nazwa użytkownika jest już zajęta");
        return false;
      }
    }
    alert("Błąd rejestracji");
    return false;
  }
}

export async function verifyEmail(token: string): Promise<boolean> {
  try {
    await apiPost("/auth/verify-email", { token });
    return true;
  } catch {
    return false;
  }
}

export async function getUserData(): Promise<UserData | undefined> {
  try {
    return await apiGet<UserData>("/auth/me");
  } catch (error) {
    console.error(error);
    if (isApiError(error) && (error.status === 401 || error.status === 500)) {
      window.sessionStorage.removeItem("mieszkaniownik:token");
      alert("Sesja wygasła, zaloguj się ponownie");
      return undefined;
    }
    alert("Nie udało się pobrać danych użytkownika");
    return undefined;
  }
}

export async function deleteAccount(password?: string): Promise<void> {
  await apiRequest<void>("/users/me", {
    method: "DELETE",
    body: JSON.stringify(password ? { password } : {}),
  });
}

export async function editUser(
  body: Record<string, unknown>,
  email: string,
): Promise<boolean> {
  try {
    await apiPatch(`/users/${email}`, body);
    alert("Dane użytkownika zaktualizowane pomyślnie");
    return true;
  } catch (error) {
    console.error(error);
    if (isApiError(error)) {
      if (error.status === 401 && "currentPassword" in body) {
        alert("Obecne hasło jest nieprawidłowe");
      } else if (error.status === 400 && "currentPassword" in body) {
        alert(
          "Nowe hasło musi mieć 12-72 znaków, wielką literę, cyfrę i znak specjalny",
        );
      } else if (error.status === 400) {
        alert("Złe dane lub walidacja nie powiodła się");
      } else if (error.status === 403) {
        alert("Zmiana danych innego użytkownika jest niedozwolona");
      } else {
        alert("Nie udało się zaktualizować danych użytkownika");
      }
    } else {
      alert("Nie udało się zaktualizować danych użytkownika");
    }
    return false;
  }
}
