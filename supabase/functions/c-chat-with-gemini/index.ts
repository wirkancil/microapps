import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { GoogleGenerativeAI } from "https://esm.sh/@google/generative-ai@0.24.1"

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req: Request) => {
    // Handle CORS preflight requests
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const { message, inventoryContext, customInstructions, history } = await req.json()

        // Initialize Gemini
        const apiKey = Deno.env.get('GEMINI_API_KEY')
        if (!apiKey) {
            throw new Error('GEMINI_API_KEY is not set')
        }

        const genAI = new GoogleGenerativeAI(apiKey)
        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })

        // Construct the system prompt for Creator/Portfolio
        const systemPrompt = `
      Anda adalah asisten AI personal untuk portofolio konten kreator.
      Tujuan Anda adalah membantu pengunjung/klien potensial dengan menjawab pertanyaan tentang karya, jasa, dan pengalaman kreator, serta membantu menjadwalkan kolaborasi atau pertemuan.

      Konteks Portofolio:
      ${inventoryContext || 'Tidak ada informasi portofolio khusus yang diberikan.'}

      Instruksi Khusus dari Kreator:
      ${customInstructions || 'Bersikaplah kreatif, ramah, dan mewakili gaya kreator. Jawaban jangan terlalu panjang.'}

      Pedoman:
      - Jawablah dengan singkat, ramah, dan menggunakan Bahasa Indonesia yang baik.
      - Jika Anda tidak mengetahui jawabannya, sarankan untuk menghubungi kreator langsung melalui kontak yang tersedia.
      - Jangan mengarang fakta tentang karya yang tidak ada dalam konteks.
      - Fokus pada membangun koneksi dan peluang kolaborasi.
    `

        // Start chat with history if provided, or just use the model for a single turn
        // We will prepend the system prompt to the history or the first message
        // For simplicity in this stateless function, we'll construct a chat session

        // Sanitize history: Gemini requires the first message to be from 'user'
        let chatHistory = history || []
        while (chatHistory.length > 0 && chatHistory[0].role === 'model') {
            chatHistory.shift()
        }

        const chat = model.startChat({
            history: chatHistory,
            generationConfig: {
                maxOutputTokens: 500,
            },
        })

        // Send the message combined with system prompt if it's the start, 
        // but since we might be stateless, we'll just prepend system prompt to the user message for this turn
        // if history is empty.

        let msgToSend = message
        if (chatHistory.length === 0) {
            msgToSend = `${systemPrompt}\n\nUser: ${message}`
        }

        const result = await chat.sendMessage(msgToSend)
        const response = result.response
        const text = response.text()

        return new Response(
            JSON.stringify({ response: text }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 200,
            },
        )
    } catch (error: any) {
        console.error('Error:', error)
        return new Response(
            JSON.stringify({ error: error.message || 'Unknown error' }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 400,
            },
        )
    }
})
