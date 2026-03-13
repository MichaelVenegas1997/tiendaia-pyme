"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [modoRegistro, setModoRegistro] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [cargando, setCargando] = useState(false);

  const manejarAuth = async () => {
    setMensaje("");

    const emailLimpio = email.trim();
    const passwordLimpia = password.trim();

    if (!emailLimpio || !passwordLimpia) {
      setMensaje("Debes ingresar correo y contraseña.");
      return;
    }

    if (passwordLimpia.length < 6) {
      setMensaje("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    setCargando(true);

    if (modoRegistro) {
      const { error } = await supabase.auth.signUp({
        email: emailLimpio,
        password: passwordLimpia,
      });

      if (error) {
        setMensaje(error.message);
        setCargando(false);
        return;
      }

      setMensaje("Cuenta creada correctamente. Ahora inicia sesión.");
      setModoRegistro(false);
      setCargando(false);
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: emailLimpio,
      password: passwordLimpia,
    });

    if (error) {
      setMensaje(error.message);
      setCargando(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
    setCargando(false);
  };

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-md rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
        <h1 className="text-3xl font-bold text-slate-900">
          {modoRegistro ? "Crear cuenta" : "Iniciar sesión"}
        </h1>

        <p className="mt-2 text-slate-600">
          Accede a tu panel de TiendaIA Pyme.
        </p>

        <div className="mt-6 space-y-4">
          <input
            type="email"
            placeholder="Correo electrónico"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-500"
          />

          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={modoRegistro ? "new-password" : "current-password"}
            className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-500"
          />
        </div>

        <button
          onClick={manejarAuth}
          disabled={cargando}
          className="mt-6 w-full rounded-xl bg-slate-900 px-4 py-3 font-medium text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {cargando
            ? "Procesando..."
            : modoRegistro
            ? "Crear cuenta"
            : "Iniciar sesión"}
        </button>

        <button
          onClick={() => {
            setModoRegistro(!modoRegistro);
            setMensaje("");
          }}
          className="mt-3 w-full rounded-xl border border-slate-300 px-4 py-3 font-medium text-slate-700 hover:bg-slate-100"
        >
          {modoRegistro ? "Ya tengo cuenta" : "No tengo cuenta, quiero registrarme"}
        </button>

        {mensaje && (
          <p className="mt-4 text-sm font-medium text-slate-600">{mensaje}</p>
        )}
      </div>
    </main>
  );
}