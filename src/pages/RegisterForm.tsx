import { ArrowUpIcon, CircleArrowLeft, CircleArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

import { authRegister } from "../api/api";
import logo from "../assets/logo.png";
import Button from "../components/Button";
import GoogleLoginButton from "../components/GoogleLoginButton";
import PasswordField from "../components/PasswordField";
import useUser from "../context/UserContext/useUser";

type RegisterFormState = Record<string, string>;

const SPECIAL_CHARS = "!@#$%^&*()_+-=[]{};:'\\|,.<>/?";
function passwordMeetsRules(password: string): boolean {
  return (
    password.length >= 12 &&
    /[A-Z]/.test(password) &&
    /[0-9]/.test(password) &&
    [...password].some((char) => SPECIAL_CHARS.includes(char))
  );
}

function RegisterForm() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const { user } = useUser();
  const [passwordError, setPasswordError] = useState(false);
  const [passwordRuleError, setPasswordRuleError] = useState(false);
  const [formData, setFormData] = useState<RegisterFormState>({
    email: "",
    password: "",
    repeatPassword: "",
    username: "",
  });

  useEffect(() => {
    if (user) {
      navigate("/dashboard", { replace: true });
    }
  }, [user, navigate]);

  const nextStep = () => setStep(step + 1);
  const prevStep = () => setStep(step - 1);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  async function submitRegistration() {
    setLoading(true);

    const registered = await authRegister({
      email: formData.email,
      password: formData.password,
      username: formData.username,
    });
    if (registered) {
      navigate("/login", { replace: true });
    }

    setLoading(false);
  }

  return (
    <main className="flex w-full flex-col items-center justify-center p-5">
      {/* Back Button */}
      <div className="flex w-full max-w-350 flex-col items-start gap-8">
        <button
          className="flex items-center gap-2 text-blue-950 transition-colors duration-300 hover:text-blue-700"
          onClick={() => navigate("/")}
        >
          <ArrowUpIcon className="rotate-[-90deg]" />
          Powrót do strony głównej
        </button>
      </div>

      {/* Registration Form Container */}
      <div className="flex h-auto w-full max-w-md flex-col items-center justify-center gap-1 p-4">
        {/* Logo and Title */}
        <div className="flex w-full flex-col items-center gap-1 p-4">
          <img
            src={logo}
            alt="Logo strony Mieszkaniownik"
            width={80}
            height={80}
            className="bg-transparent"
          />
          <span className="text-center text-2xl font-bold tracking-wider text-blue-950">
            Mieszkaniownik
          </span>
          <p className="text-center text-base text-blue-950">
            Twój klucz do studenckiego mieszkania
          </p>
        </div>

        {/* Registration Form Steps */}
        <div className="flex w-full flex-col gap-4 border border-gray-200 p-4 shadow-sm">
          {/* Form Header */}
          <div className="flex flex-col gap-1">
            <h1 className="text-xl font-semibold text-blue-950">Rejestracja</h1>
            <p className="text-sm text-gray-500">
              Wypełnij formularz, aby utworzyć konto
            </p>
          </div>

          {/* Google Login Button */}
          {step === 1 && (
            <>
              <GoogleLoginButton text="Zarejestruj się przez Google" />

              {/* Divider */}
              <div className="relative flex items-center">
                <div className="flex-grow border-t border-gray-300"></div>
                <span className="mx-4 flex-shrink text-sm text-gray-500">
                  lub
                </span>
                <div className="flex-grow border-t border-gray-300"></div>
              </div>
            </>
          )}

          {/* Step 1: Email & Password */}
          {step === 1 && (
            <form
              id="step1-form"
              className="flex flex-col gap-4"
              onSubmit={(event) => {
                event.preventDefault();
                nextStep();
              }}
            >
              <div className="flex flex-col gap-1">
                <label htmlFor="email" className="font-medium text-blue-950">
                  Email:
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full border-1 border-solid border-gray-300 p-2"
                  required={true}
                  placeholder="email@example.com"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="username" className="font-medium text-blue-950">
                  Nick (widoczny tylko dla ciebie):
                </label>
                <input
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  type="text"
                  className="w-full border-1 border-solid border-gray-300 p-2"
                  required={true}
                  placeholder="Wybierz nick"
                />
              </div>

              <Button
                className="items-centers w-full cursor-pointer"
                type="submit"
              >
                <span>Dalej</span>
                <CircleArrowRight />
              </Button>
            </form>
          )}

          {step === 2 && (
            <form
              id="step2-form"
              className="flex flex-col gap-4"
              onSubmit={(event) => {
                event.preventDefault();
                const meetsRules = passwordMeetsRules(formData.password);
                setPasswordRuleError(!meetsRules);
                if (!passwordError && meetsRules) {
                  void submitRegistration();
                }
              }}
            >
              <div className="flex flex-col gap-1">
                <label htmlFor="password" className="font-medium text-blue-950">
                  Hasło:
                </label>
                <PasswordField
                  error={passwordError || passwordRuleError}
                  errorMessage={
                    passwordRuleError
                      ? "Min. 8 znaków, wielka litera, cyfra i znak specjalny"
                      : "Hasła nie są identyczne"
                  }
                  value={formData.password}
                  onChange={(event) => {
                    setPasswordRuleError(false);
                    setPasswordError(
                      formData.repeatPassword !== event.target.value,
                    );
                    handleChange(event);
                  }}
                  minLength={12}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="repeatPassword"
                  className="font-medium text-blue-950"
                >
                  Powtórz hasło:
                </label>
                <PasswordField
                  id="repeatPassword"
                  name="repeatPassword"
                  placeholder="Powtórz hasło"
                  onChange={(event) => {
                    setPasswordError(formData.password !== event.target.value);
                    handleChange(event);
                  }}
                  value={formData.repeatPassword}
                  error={passwordError}
                  minLength={12}
                />
              </div>

              <div className="flex flex-row gap-1">
                <Button
                  type="button"
                  className="items-centers w-full cursor-pointer"
                  onClick={prevStep}
                  disabled={loading}
                >
                  <CircleArrowLeft />
                  <span>Wróć</span>
                </Button>

                <Button
                  type="submit"
                  loading={loading}
                  className="w-full cursor-pointer"
                >
                  Zarejestruj się
                </Button>
              </div>
            </form>
          )}

          <p className="w-full text-sm text-gray-500">
            Rejestrując się, potwierdzasz, że znasz{" "}
            <Link to="/privacy" className="underline-offset-4 hover:underline">
              politykę prywatności
            </Link>
            .
          </p>

          <p className="w-full text-right text-sm text-gray-500">
            Już masz konto?{" "}
            <Link
              to="/login"
              className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
            >
              Zaloguj się
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

export default RegisterForm;
