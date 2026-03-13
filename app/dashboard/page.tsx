"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function DashboardPage() {
  const [totalProductos, setTotalProductos] = useState(0);
  const [totalPublicaciones, setTotalPublicaciones] = useState(0);
  const [cargando, setCargando] = useState(true);

  const obtenerUsuarioId = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    return session?.user?.id ?? null;
  };

  const obtenerTotales = async () => {
    setCargando(true);

    const userId = await obtenerUsuarioId();
    if (!userId) {
      setTotalProductos(0);
      setTotalPublicaciones(0);
      setCargando(false);
      return;
    }

    const { count: productosCount, error: productosError } = await supabase
      .from("products")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId);

    if (productosError) {
      console.error("Error al obtener total de productos:", productosError);
    }

    const { count: publicacionesCount, error: publicacionesError } =
      await supabase
        .from("posts")
        .select("*", { count: "exact", head: true })
        .eq("user_id", userId);

    if (publicacionesError) {
      console.error(
        "Error al obtener total de publicaciones:",
        publicacionesError
      );
    }

    setTotalProductos(productosCount || 0);
    setTotalPublicaciones(publicacionesCount || 0);
    setCargando(false);
  };

  useEffect(() => {
    obtenerTotales();
  }, []);

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
        <p className="mt-2 text-slate-600">
          Bienvenido a tu panel principal.
        </p>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h2 className="text-lg font-semibold">Productos</h2>
            <p className="mt-2 text-3xl font-bold">
              {cargando ? "..." : totalProductos}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h2 className="text-lg font-semibold">Publicaciones</h2>
            <p className="mt-2 text-3xl font-bold">
              {cargando ? "..." : totalPublicaciones}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h2 className="text-lg font-semibold">Respuestas rápidas</h2>
            <p className="mt-2 text-3xl font-bold">0</p>
          </div>
        </div>
      </div>
    </main>
  );
}