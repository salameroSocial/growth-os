import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    const { topic } = await request.json();
    const apiKey = process.env.OPENROUTER_API_KEY;

    if (!apiKey) {
        return NextResponse.json({ error: 'API Key not configured' }, { status: 500 });
    }

    try {
        console.log('[LEARNING_API] Fetching content for topic:', topic);
        console.log('[LEARNING_API] API Key Present:', !!apiKey, apiKey?.substring(0, 10) + '...');

        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${apiKey}`,
                "HTTP-Referer": "https://growth-os.local",
                "X-Title": "Growth OS Learning Module",
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                "model": "meta-llama/llama-3.1-8b-instruct", // Model suggested by user
                "messages": [
                    {
                        "role": "system",
                        "content": "Eres un tutor experto en tecnología y liderazgo. Responde ÚNICAMENTE en ESPAÑOL. Responde ÚNICAMENTE con un objeto JSON válido. NO incluyas explicaciones fuera del JSON. Formato: { \"topic\": \"...\", \"content\": \"...\", \"quiz\": [{ \"question\": \"...\", \"options\": [\"...\", \"...\"], \"answer\": 0 }] }"
                    },
                    {
                        "role": "user",
                        "content": `Enséñame algo nuevo hoy sobre: ${topic || 'Liderazgo Técnico / Pensamiento Estratégico / Arquitectura de Software'}. Recuerda responder en Español.`
                    }
                ],
                "response_format": { "type": "json_object" }
            })
        });

        if (!response.ok) {
            const errorData = await response.text();
            console.error('[LEARNING_API] OpenRouter Error:', response.status, errorData);
            return NextResponse.json({ error: `API Error ${response.status}`, details: errorData }, { status: response.status });
        }

        const data = await response.json();
        const content = data.choices?.[0]?.message?.content;

        if (!content) {
            console.error('[LEARNING_API] No content in response:', data);
            return NextResponse.json({ error: 'Empty response from AI' }, { status: 500 });
        }

        console.log('[LEARNING_API] Success');
        return NextResponse.json(content);
    } catch (error: any) {
        console.error('[LEARNING_API] Error:', error.message);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
