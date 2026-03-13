"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Producto = {
  id: number;
  name: string;
  price: string;
  description: string | null;
  category: string | null;
  user_id?: string | null;
};

type Publicacion = {
  id: number;
  product_id: number | null;
  style: string;
  content: string;
  created_at: string;
  user_id?: string | null;
};

type EstiloPublicacion = "venta" | "elegante" | "cercano";

export default function PublicacionesPage() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [productoSeleccionado, setProductoSeleccionado] = useState("");
  const [textoGenerado, setTextoGenerado] = useState("");
  const [estilo, setEstilo] = useState<EstiloPublicacion>("venta");
  const [mensajeCopiado, setMensajeCopiado] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [historial, setHistorial] = useState<Publicacion[]>([]);
  const [eliminandoId, setEliminandoId] = useState<number | null>(null);

  const obtenerUsuarioId = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    return session?.user?.id ?? null;
  };

  const obtenerProductos = async () => {
    const userId = await obtenerUsuarioId();
    if (!userId) return;

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("user_id", userId)
      .order("id", { ascending: false });

    if (error) {
      console.error("Error al obtener productos:", error);
      return;
    }

    setProductos(data || []);
  };

  const obtenerHistorial = async () => {
    const userId = await obtenerUsuarioId();
    if (!userId) return;

    const { data, error } = await supabase
      .from("posts")
      .select("*")
      .eq("user_id", userId)
      .order("id", { ascending: false });

    if (error) {
      console.error("Error al obtener publicaciones:", error);
      return;
    }

    setHistorial(data || []);
  };

  const generarTexto = async () => {
    const producto = productos.find(
      (item) => item.id.toString() === productoSeleccionado
    );

    if (!producto) {
      setTextoGenerado("Selecciona un producto para generar una publicación.");
      return;
    }

    try {
      setTextoGenerado("Generando texto con IA...");

      const response = await fetch("/api/generar-publicacion", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nombre: producto.name,
          precio: producto.price,
          categoria: producto.category,
          descripcion: producto.description,
          estilo,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setTextoGenerado(data.error || "No se pudo generar el texto.");
        return;
      }

      setTextoGenerado(data.texto || "No se generó contenido.");
      setMensajeCopiado("");
    } catch (error) {
      console.error("Error al llamar la API:", error);
      setTextoGenerado("Ocurrió un error al generar el texto.");
    }
  };

  const copiarTexto = async () => {
    if (!textoGenerado.trim()) return;

    try {
      await navigator.clipboard.writeText(textoGenerado);
      setMensajeCopiado("Texto copiado correctamente");
      setTimeout(() => setMensajeCopiado(""), 2000);
    } catch (error) {
      console.error("Error al copiar texto:", error);
      setMensajeCopiado("No se pudo copiar el texto");
    }
  };

  const guardarPublicacion = async () => {
    if (!textoGenerado.trim() || !productoSeleccionado) return;

    const userId = await obtenerUsuarioId();
    if (!userId) {
      alert("Debes iniciar sesión.");
      return;
    }

    setGuardando(true);

    const { error } = await supabase.from("posts").insert([
      {
        product_id: Number(productoSeleccionado),
        style: estilo,
        content: textoGenerado,
        user_id: userId,
      },
    ]);

    if (error) {
      console.error("Error al guardar publicación:", error);
      setGuardando(false);
      return;
    }

    await obtenerHistorial();
    setGuardando(false);
  };

  const eliminarPublicacion = async (id: number) => {
    const userId = await obtenerUsuarioId();
    if (!userId) return;

    setEliminandoId(id);

    const { error } = await supabase
      .from("posts")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (error) {
      console.error("Error al eliminar publicación:", error);
      setEliminandoId(null);
      return;
    }

    await obtenerHistorial();
    setEliminandoId(null);
  };

  const obtenerNombreProducto = (productId: number | null) => {
    const producto = productos.find((p) => p.id === productId);
    return producto ? producto.name : "Producto no disponible";
  };

  const formatearFecha = (fecha: string) => {
    return new Date(fecha).toLocaleString("es-CL");
  };

  useEffect(() => {
    obtenerProductos();
    obtenerHistorial();
  }, []);

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-bold text-slate-900">Publicaciones</h1>
        <p className="mt-2 text-slate-600">
          Aquí generaremos textos promocionales para tus productos.
        </p>

        <div className="mt-8 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h2 className="text-xl font-semibold text-slate-900">
            Generador de publicación
          </h2>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <select
              value={productoSeleccionado}
              onChange={(e) => setProductoSeleccionado(e.target.value)}
              className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-500"
            >
              <option value="">Selecciona un producto</option>
              {productos.map((producto) => (
                <option key={producto.id} value={producto.id}>
                  {producto.name}
                </option>
              ))}
            </select>

            <select
              value={estilo}
              onChange={(e) => setEstilo(e.target.value as EstiloPublicacion)}
              className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-500"
            >
              <option value="venta">Estilo venta directa</option>
              <option value="elegante">Estilo elegante</option>
              <option value="cercano">Estilo cercano</option>
            </select>
          </div>

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              onClick={generarTexto}
              className="rounded-xl bg-slate-900 px-6 py-3 font-medium text-white hover:bg-slate-800"
            >
              Generar texto
            </button>

            <button
              onClick={copiarTexto}
              className="rounded-xl border border-slate-300 bg-white px-6 py-3 font-medium text-slate-700 hover:bg-slate-100"
            >
              Copiar texto
            </button>

            <button
              onClick={guardarPublicacion}
              disabled={guardando}
              className="rounded-xl border border-blue-300 bg-blue-50 px-6 py-3 font-medium text-blue-700 hover:bg-blue-100 disabled:opacity-50"
            >
              {guardando ? "Guardando..." : "Guardar publicación"}
            </button>
          </div>

          {mensajeCopiado && (
            <p className="mt-4 text-sm font-medium text-green-600">
              {mensajeCopiado}
            </p>
          )}
        </div>

        <div className="mt-8 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h2 className="text-xl font-semibold text-slate-900">
            Texto generado
          </h2>

          <div className="mt-4 whitespace-pre-line rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-700">
            {textoGenerado || "Aquí aparecerá el texto promocional generado."}
          </div>
        </div>

        <div className="mt-8 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h2 className="text-xl font-semibold text-slate-900">
            Historial de publicaciones
          </h2>

          {historial.length === 0 ? (
            <p className="mt-4 text-slate-500">
              Aún no has guardado publicaciones.
            </p>
          ) : (
            <div className="mt-6 grid gap-4">
              {historial.map((post) => (
                <div
                  key={post.id}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="flex-1">
                      <p className="text-sm text-slate-500">
                        Producto: {obtenerNombreProducto(post.product_id)}
                      </p>
                      <p className="text-sm text-slate-500">
                        Estilo: {post.style}
                      </p>
                      <p className="text-sm text-slate-500">
                        Fecha: {formatearFecha(post.created_at)}
                      </p>
                      <p className="mt-3 whitespace-pre-line text-slate-700">
                        {post.content}
                      </p>
                    </div>

                    <button
                      onClick={() => eliminarPublicacion(post.id)}
                      disabled={eliminandoId === post.id}
                      className="rounded-xl border border-red-300 px-4 py-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      {eliminandoId === post.id ? "Eliminando..." : "Eliminar"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}