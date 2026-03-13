"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Producto = {
  id: number;
  name: string;
  price: string;
  description: string | null;
  category: string | null;
  image_url: string | null;
  user_id: string | null;
};

export default function CatalogoPage() {
  const [nombre, setNombre] = useState("");
  const [precio, setPrecio] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [categoria, setCategoria] = useState("");
  const [imagen, setImagen] = useState<File | null>(null);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(false);
  const [subiendoImagen, setSubiendoImagen] = useState(false);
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

  const subirImagen = async () => {
    if (!imagen) return null;

    setSubiendoImagen(true);

    const extension = imagen.name.split(".").pop();
    const nombreArchivo = `${Date.now()}.${extension}`;

    const { error } = await supabase.storage
      .from("products")
      .upload(nombreArchivo, imagen);

    if (error) {
      console.error("Error al subir imagen:", error);
      setSubiendoImagen(false);
      return null;
    }

    const { data } = supabase.storage.from("products").getPublicUrl(nombreArchivo);

    setSubiendoImagen(false);
    return data.publicUrl;
  };

  const agregarProducto = async () => {
    if (!nombre.trim() || !precio.trim()) return;

    const userId = await obtenerUsuarioId();
    if (!userId) {
      alert("Debes iniciar sesión.");
      return;
    }

    setCargando(true);

    let imageUrl: string | null = null;

    if (imagen) {
      imageUrl = await subirImagen();
    }

    const { error } = await supabase.from("products").insert([
      {
        name: nombre,
        price: precio,
        description: descripcion,
        category: categoria,
        image_url: imageUrl,
        user_id: userId,
      },
    ]);

    if (error) {
      console.error("Error al guardar producto:", error);
      setCargando(false);
      return;
    }

    setNombre("");
    setPrecio("");
    setDescripcion("");
    setCategoria("");
    setImagen(null);

    await obtenerProductos();
    setCargando(false);
  };

  const eliminarProducto = async (id: number) => {
    const userId = await obtenerUsuarioId();
    if (!userId) return;

    setEliminandoId(id);

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (error) {
      console.error("Error al eliminar producto:", error);
      setEliminandoId(null);
      return;
    }

    await obtenerProductos();
    setEliminandoId(null);
  };

  useEffect(() => {
    obtenerProductos();
  }, []);

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-bold text-slate-900">Catálogo</h1>
        <p className="mt-2 text-slate-600">
          Aquí podrás registrar y administrar tus productos.
        </p>

        <div className="mt-8 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h2 className="text-xl font-semibold text-slate-900">
            Agregar producto
          </h2>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <input
              type="text"
              placeholder="Nombre del producto"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-500"
            />

            <input
              type="text"
              placeholder="Precio"
              value={precio}
              onChange={(e) => setPrecio(e.target.value)}
              className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-500"
            />

            <input
              type="text"
              placeholder="Categoría"
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-500"
            />

            <input
              type="text"
              placeholder="Descripción"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-500"
            />

            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImagen(e.target.files?.[0] || null)}
              className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-500"
            />
          </div>

          <div className="mt-4">
            <button
              onClick={agregarProducto}
              disabled={cargando || subiendoImagen}
              className="rounded-xl bg-slate-900 px-6 py-3 font-medium text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {subiendoImagen
                ? "Subiendo imagen..."
                : cargando
                ? "Guardando..."
                : "Agregar producto"}
            </button>
          </div>
        </div>

        <div className="mt-8 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h2 className="text-xl font-semibold text-slate-900">
            Lista de productos
          </h2>

          {productos.length === 0 ? (
            <p className="mt-4 text-slate-500">
              Aún no has agregado productos.
            </p>
          ) : (
            <div className="mt-6 grid gap-4">
              {productos.map((producto) => (
                <div
                  key={producto.id}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="flex-1">
                      {producto.image_url && (
                        <img
                          src={producto.image_url}
                          alt={producto.name}
                          className="mb-4 h-48 w-full rounded-xl border border-slate-200 object-cover md:max-w-sm"
                        />
                      )}

                      <h3 className="text-lg font-semibold text-slate-900">
                        {producto.name}
                      </h3>
                      <p className="mt-1 text-slate-600">
                        Precio: ${producto.price}
                      </p>
                      <p className="mt-1 text-slate-600">
                        Categoría: {producto.category || "Sin categoría"}
                      </p>
                      <p className="mt-1 text-slate-600">
                        Descripción: {producto.description || "Sin descripción"}
                      </p>
                    </div>

                    <button
                      onClick={() => eliminarProducto(producto.id)}
                      disabled={eliminandoId === producto.id}
                      className="rounded-xl border border-red-300 px-4 py-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      {eliminandoId === producto.id ? "Eliminando..." : "Eliminar"}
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