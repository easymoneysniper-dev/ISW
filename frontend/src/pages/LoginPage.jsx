// Pantalla de inicio de sesión (React Hook Form + Zod). Usa el hook useSesion() para iniciar la sesión.
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "../schemas/auth.schema";
import { useSesion } from "../hooks/useSesion";
import "./LoginPage.css";

function LoginPage() {
  const { iniciarSesion } = useSesion();
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting: enviando },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit({ email, password }) {
    setError("");
    try {
      await iniciarSesion(email, password);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="login-page">
      <div className="login-container">
        <div className="login-brand">
          <span className="login-brand-icon" aria-hidden="true">
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="6" width="12" height="12" rx="3" />
              <path d="m15 10 6-3v10l-6-3" />
            </svg>
          </span>

          <span>Gestión de Transmisiones</span>
        </div>

        <section className="login-card" aria-labelledby="login-title">
          <div className="login-heading">
            <span className="login-eyebrow">ACCESO AL SISTEMA</span>
            <h1 id="login-title">Bienvenido</h1>
            <p>Ingresa tus credenciales para continuar.</p>
          </div>

          <form className="login-form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="login-field">
              <label htmlFor="email">Correo electrónico</label>
              <input
                id="email"
                type="email"
                autoComplete="username"
                placeholder="nombre@correo.cl"
                readOnly={enviando}
                aria-invalid={errors.email ? "true" : undefined}
                {...register("email")}
              />
              {errors.email && <span className="login-field-error" role="alert">{errors.email.message}</span>}
            </div>

            <div className="login-field">
              <label htmlFor="password">Contraseña</label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="Ingresa tu contraseña"
                readOnly={enviando}
                aria-invalid={errors.password ? "true" : undefined}
                {...register("password")}
              />
              {errors.password && <span className="login-field-error" role="alert">{errors.password.message}</span>}
            </div>

            {error && (
              <p className="login-error" role="alert">
                {error}
              </p>
            )}

            <button
              className="login-submit"
              type="submit"
              disabled={enviando}
            >
              {enviando ? "Ingresando..." : "Iniciar sesión"}
            </button>
          </form>

          <p className="login-help">
            Si necesitas acceso, contacta al administrador.
          </p>
        </section>

        <p className="login-footer">
          Sistema de Gestión de Transmisiones
        </p>
      </div>
    </main>
  );
}

export default LoginPage;