import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

export async function uploadImage(
    file: File,
    bucket: string,
    username: string,
    folder: string = '',
    functionName: string = 'webp-converter'
): Promise<string | null> {
    try {
        const supabase = createClient()

        // 1. Convert/Optimize using Edge Function
        const formData = new FormData()
        formData.append('file', file)

        const { data: optimizedBlob, error: functionError } = await supabase.functions.invoke(functionName, {
            body: formData,
        })

        if (functionError) {
            console.error('Edge Function Error:', functionError)
            throw new Error('Failed to process image via Edge Function')
        }

        // 2. Generate Path
        const timestamp = Date.now()
        // Use .jpg extension since our function currently outputs optimized JPEG (or .webp if we fix it later)
        // But let's stick to .webp naming if we want to maintain the illusion or just use .jpg
        // The user asked for webp, but our function returns jpeg. 
        // Let's use .jpg to be honest with the file type returned by the function (image/jpeg).
        const cleanFileName = file.name.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase()
        const path = `${username}/${folder ? folder + '/' : ''}${timestamp}_${cleanFileName}.jpg`

        // 3. Upload to Supabase
        const { data, error } = await supabase.storage
            .from(bucket)
            .upload(path, optimizedBlob, {
                contentType: 'image/jpeg',
                upsert: true,
            })

        if (error) throw error

        // 4. Get Public URL
        const { data: { publicUrl } } = supabase.storage
            .from(bucket)
            .getPublicUrl(path)

        return publicUrl
    } catch (error: any) {
        console.error('Upload Error:', error)
        console.error('Upload Error Details:', JSON.stringify(error, null, 2))
        toast.error(`Failed to upload image: ${error.message || 'Unknown error'}`)
        return null
    }
}
