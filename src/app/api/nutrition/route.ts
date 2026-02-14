import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: Request) {
    console.log("[NUTRITION_API] POST request received.");
    const apiKey = process.env.OPENROUTER_API_KEY;

    if (!apiKey) {
        console.error("[NUTRITION_API] OpenRouter API Key missing.");
        return NextResponse.json({ error: 'API Key not configured' }, { status: 500 });
    }

    try {
        const { mode, preferences } = await request.json();
        const isWeekly = mode === 'WEEKLY';

        console.log(`[NUTRITION_API] Mode: ${mode}, Preferences: ${preferences}`);

        const systemPrompt = `Eres un nutricionista experto en alto rendimiento. Genera un plan nutricional equilibrado. Responde ÚNICAMENTE en ESPAÑOL.
        
        CONTEXTO DEL USUARIO: ${preferences || 'Sin preferencias especiales.'}
        ALCANCE: ${isWeekly ? 'Genera una semana completa (7 días).' : 'Genera solo el día de HOY.'}
        
        REQUISITOS POR DÍA:
        - Desayuno: 1 opción.
        - Comida: 2 opciones (A y B).
        - Cena: 2 opciones (A y B).
        - 1 Receta: Título, lista de ingredientes y pasos cortos.
        
        RESPUESTA: ÚNICAMENTE JSON plano en ESPAÑOL.
        ESQUEMA: { "week": [ { "day": "string", "breakfast": "string", "lunch": { "optionA": "string", "optionB": "string" }, "dinner": { "optionA": "string", "optionB": "string" }, "recipe": { "title": "string", "ingredients": ["string"], "steps": ["string"] } } ] }`;

        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${apiKey}`,
                "HTTP-Referer": "https://growth-os.local",
                "X-Title": "Growth OS Nutrition Module",
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                "model": "meta-llama/llama-3.1-70b-instruct",
                "messages": [
                    { "role": "system", "content": systemPrompt },
                    { "role": "user", "content": isWeekly ? "Genera mi plan semanal." : "Genera mi plan para hoy." }
                ],
                "response_format": { "type": "json_object" }
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error("[NUTRITION_API] OpenRouter Error:", response.status, errorText);
            return NextResponse.json({ error: `AI Provider Error: ${response.status}` }, { status: response.status });
        }

        const data = await response.json();
        const content = data.choices?.[0]?.message?.content;

        if (!content) {
            return NextResponse.json({ error: 'AI returned empty content' }, { status: 500 });
        }

        // Save to DB
        const id = uuidv4();
        const user_id = 'admin-id';
        const week_start = new Date().toISOString().split('T')[0];

        const insert = db.prepare(`
            INSERT INTO meal_menus (id, user_id, week_start, menu_json)
            VALUES (?, ?, ?, ?)
        `);
        insert.run(id, user_id, week_start, content);

        return NextResponse.json(JSON.parse(content));
    } catch (error: any) {
        console.error("[NUTRITION_API] Global Error:", error.message);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const history = searchParams.get('history');

    try {
        if (history === 'true') {
            const menus = db.prepare('SELECT id, week_start FROM meal_menus ORDER BY created_at DESC').all();
            return NextResponse.json(menus);
        }

        if (id) {
            const menu = db.prepare('SELECT * FROM meal_menus WHERE id = ?').get(id) as any;
            return NextResponse.json(menu ? JSON.parse(menu.menu_json) : null);
        }

        const menu = db.prepare('SELECT * FROM meal_menus ORDER BY created_at DESC LIMIT 1').get() as any;
        return NextResponse.json(menu ? JSON.parse(menu.menu_json) : null);
    } catch (error: any) {
        return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 });
    }
}
