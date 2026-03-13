import OpenAI from "openai";
import { NextResponse } from "next/server";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { nombre, precio, categoria, descripcion, estilo } = body;

    if (!nombre || !precio) {
      return NextResponse.json(
        { error: "Faltan datos del producto." },
        { status: 400 }
      );
    }

    const prompt = `
Eres un experto en marketing para pequeños emprendimientos en Chile.
Genera un texto promocional breve, útil y convincente para redes sociales.

Datos del producto:
- Nombre: ${nombre}
- Precio: ${precio}
- Categoría: ${categoria || "Sin categoría"}
- Descripción: ${descripcion || "Sin descripción"}

Estilo solicitado: ${estilo}

Reglas:
- Escribe en español de Chile neutro y natural.
- No inventes características que no fueron dadas.
- El texto debe ser claro, corto y vender.
- Agrega un cierre con llamado a la acción.
- No uses hashtags.
`;

    const response = await client.responses.create({
      model: "gpt-5-mini",
      input: prompt,
    });

    const texto = response.output_text;

    return NextResponse.json({ texto });
  } catch (error) {
    console.error("Error generando publicación:", error);
    return NextResponse.json(
      { error: "No se pudo generar la publicación." },
      { status: 500 }
    );
  }
}