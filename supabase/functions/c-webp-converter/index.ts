import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { Image } from "https://deno.land/x/imagescript@1.2.15/mod.ts"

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
        const formData = await req.formData()
        const file = formData.get('file')

        if (!file || !(file instanceof File)) {
            throw new Error('No file uploaded')
        }

        const arrayBuffer = await file.arrayBuffer()
        const uint8Array = new Uint8Array(arrayBuffer)

        // Decode the image
        const image = await Image.decode(uint8Array)

        // Resize if too large (limit width to 1920px)
        if (image.width > 1920) {
            image.resize(1920, Image.RESIZE_AUTO)
        }

        // Encode to JPEG (ImageScript 1.2.15 support for WebP is limited, using optimized JPEG as fallback)
        // 2 = JPEG format, 80% quality
        const buffer = await image.encode(2, 80)

        return new Response(buffer, {
            headers: { ...corsHeaders, 'Content-Type': 'image/jpeg' }
        })
    } catch (error: any) {
        return new Response(JSON.stringify({ error: error.message || 'Unknown error' }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 400
        })
    }
})
