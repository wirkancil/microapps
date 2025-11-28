import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import CreatorLandingPage from '@/components/creator/CreatorLandingPage'
import { Settings } from '@/types'

const defaultCreatorSettings: Settings = {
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
        primaryColor: '#8B5CF6',
        backgroundColor: '#111827',
        textColor: '#F9FAFB',
        cardColor: '#1F2937',
    },
    portfolio: {
        showreel: '',
        topContent: [],
        gallery: [],
        assets: [],
    },
    rateCard: {
        title: '',
        subtitle: '',
        fileUrl: '',
        enabled: false,
    },
    enableChatbot: true,
    testDrive: {
        title: '',
        subtitle: '',
        enabled: false,
    },
}

export default async function CreatorPublicPage({
    params,
}: {
    params: Promise<{ username: string }>
}) {
    const { username } = await params
    const supabase = await createClient()

    // 1. Fetch Profile
    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('username', username)
        .eq('role', 'creator')
        .single()

    if (profileError || !profile) {
        console.error('Profile fetch error:', profileError)
        notFound()
    }

    // 2. Fetch Portfolio
    const { data: portfolio, error: portfolioError } = await supabase
        .from('creator_portfolios')
        .select('*')
        .eq('id', profile.id)
        .single()

    if (portfolioError && portfolioError.code !== 'PGRST116') { // Ignore "Row not found" error
        console.error('Portfolio fetch error:', portfolioError)
    }

    // 3. Construct Settings
    const settings: Settings = {
        ...defaultCreatorSettings, // Fallback
        profile: {
            name: profile.name || 'Creator',
            role: 'Content Creator',
            bio: profile.bio || '',
            image: profile.image || '',
            phone: profile.phone || '',
            whatsapp: profile.whatsapp || '',
            rating: Number(profile.rating) || 5.0,
            deliveredCount: profile.delivered_count || 0,
        },
        theme: profile.theme || defaultCreatorSettings.theme,
        socials: profile.socials || defaultCreatorSettings.socials,
        resources: profile.resources || defaultCreatorSettings.resources,
        rateCard: portfolio?.rate_card || defaultCreatorSettings.rateCard,
        portfolio: {
            showreel: portfolio?.showreel || '',
            topContent: [],
            gallery: [],
            assets: [],
        },
        enableChatbot: portfolio?.chatbot_settings?.enabled ?? defaultCreatorSettings.enableChatbot,
        chatbot: portfolio?.chatbot_settings,
    }

    return <CreatorLandingPage settings={settings} />
}
