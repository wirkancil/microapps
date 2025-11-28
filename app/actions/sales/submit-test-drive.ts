'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function submitTestDrive(formData: FormData) {
    const supabase = await createClient()

    const model = formData.get('model') as string
    const name = formData.get('name') as string
    const phone = formData.get('phone') as string

    if (!model || !name || !phone) {
        return { error: 'All fields are required' }
    }

    try {
        const { error } = await supabase.from('appointments').insert({
            model,
            name,
            phone,
            status: 'new',
            form_name: 'Test Drive Request',
        })

        if (error) throw error

        revalidatePath('/salesadmin') // Optional: revalidate admin dashboard
        return { success: true }
    } catch (error) {
        console.error('Error submitting test drive:', error)
        return { error: 'Failed to submit request' }
    }
}
