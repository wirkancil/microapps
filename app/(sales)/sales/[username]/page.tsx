import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import SalesLandingPage from '@/components/sales/SalesLandingPage'
import { Car, Settings } from '@/types'

const defaultSettings: Settings = {
    profile: {
        name: '',
        role: '',
        bio: '',
        image: '',
        phone: '',
        whatsapp: '',
    },
    socials: [],
    resources: [],
    theme: {
        primaryColor: '#0D9488',
        backgroundColor: '#f3f4f6',
        textColor: '#111827',
        cardColor: '#ffffff',
    },
    testDrive: {
        title: 'Book a Test Drive',
        subtitle: 'Schedule an appointment',
        enabled: true,
    },
    enableChatbot: true,
}

export default async function SalesPublicPage({
    params,
}: {
    params: Promise<{ username: string }>
}) {
    const { username } = await params
    const supabase = await createClient()

    console.log('Fetching profile for username:', username)

    // 1. Fetch Profile
    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('username', username)
        .eq('role', 'dealer')
        .single()

    console.log('Profile result:', { profile, profileError })

    if (profileError || !profile) {
        console.error('Profile fetch error details:', JSON.stringify(profileError, null, 2))
        notFound()
    }

    // 2. Fetch Cars
    const { data: carsData, error: carsError } = await supabase
        .from('cars')
        .select('*')
        .eq('user_id', profile.id)

    if (carsError) {
        console.error('Cars fetch error:', carsError)
    }

    // 3. Construct Settings & Cars
    const cars: Car[] = (carsData || []).map((c: any) => ({
        id: c.id,
        name: c.name,
        price: c.price,
        tagline: c.tagline || '',
        description: c.description,
        image: c.image,
        images: c.gallery || [],
        specs: c.specs || [],
    }))

    const settings: Settings = {
        ...defaultSettings,
        profile: {
            name: profile.name || 'Dealer',
            role: profile.role || 'Dealer',
            bio: profile.bio || '',
            image: profile.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name || 'Dealer')}&background=0D8ABC&color=fff&size=128`,
            phone: profile.phone || '',
            whatsapp: profile.whatsapp || '',
            rating: Number(profile.rating) || 5.0,
            deliveredCount: profile.delivered_count || 0,
        },
        resources: profile.resources || defaultSettings.resources,
        socials: profile.socials || defaultSettings.socials,
        theme: profile.theme || defaultSettings.theme,
    }

    return <SalesLandingPage settings={settings} cars={cars} />
}
