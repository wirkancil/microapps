import { NextResponse } from 'next/server'

export async function POST(req: Request) {
    try {
        const body = await req.json()
        const { message } = body

        // Mock AI response for now
        // In a real app, you would call OpenAI or Anthropic here
        const response = `This is a simulated AI response to: "${message}". The chatbot backend is not yet fully connected to an LLM.`

        return NextResponse.json({ response })
    } catch (error) {
        console.error('Chat API Error:', error)
        return NextResponse.json(
            { error: 'Internal Server Error' },
            { status: 500 }
        )
    }
}
