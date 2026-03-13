import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <section className="mx-auto flex min-h-screen max-w-6xl flex-col items-center justify-center px-6 py-16 text-center">
        <span className="mb-4 rounded-full bg-blue-100 px-4 py-1 text-sm font-medium text-blue-700">
          MVP en construcción
        </span>

        <h1 className="max-w-4xl text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl">
          TiendaIA Pyme
        </h1>

        <p className="mt-6 max-w-2xl text-lg text-slate-600 sm:text-xl">
          Tu asistente para crear publicaciones, organizar tu catálogo y vender
          mejor por redes sociales y WhatsApp.
        </p>

        <div className="mt-10 flex flex-col gap-4 sm:flex-row">
          <Link
            href="/dashboard"
            className="rounded-2xl bg-slate-900 px-6 py-3 text-white shadow hover:bg-slate-800"
          >
            Comenzar
          </Link>

          <Link
            href="/publicaciones"
            className="rounded-2xl border border-slate-300 bg-white px-6 py-3 text-slate-700 hover:bg-slate-100"
          >
            Ver demo
          </Link>
        </div>

        <div className="mt-16 grid w-full max-w-5xl gap-6 md:grid-cols-3">
          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h2 className="text-xl font-semibold">Catálogo simple</h2>
            <p className="mt-3 text-slate-600">
              Sube tus productos, precios y descripciones para tener tu negocio
              ordenado en un solo lugar.
            </p>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h2 className="text-xl font-semibold">Publicaciones con IA</h2>
            <p className="mt-3 text-slate-600">
              Genera ideas, textos promocionales y contenido listo para publicar
              en minutos.
            </p>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h2 className="text-xl font-semibold">Respuestas rápidas</h2>
            <p className="mt-3 text-slate-600">
              Ten mensajes listos para responder dudas frecuentes y ahorrar
              tiempo al atender clientes.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
