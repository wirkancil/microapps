export interface Car {
    id: string
    name: string
    price: string
    tagline: string
    description?: string
    image?: string
    images?: string[]
    specs: { label: string; value: string }[]
}

export interface Social {
    type: string
    url: string
    enabled: boolean
}

export interface Resource {
    type: 'link' | 'pdf' | 'location'
    title: string
    subtitle: string
    url: string
}

export interface Theme {
    primaryColor: string
    backgroundColor: string
    textColor: string
    cardColor: string
}

export interface Profile {
    name: string
    role: string
    bio: string
    image: string
    username?: string
    phone: string
    whatsapp: string
    rating?: number
    deliveredCount?: number
}

export interface Settings {
    profile: Profile
    socials: Social[]
    resources: Resource[]
    testDrive: {
        title: string
        subtitle: string
        enabled: boolean
    }
    theme: Theme
    enableChatbot: boolean
    chatbot?: {
        customInstructions?: string
    }
    brochure?: {
        url: string
    }
    rateCard?: {
        title: string
        subtitle: string
        fileUrl: string
        enabled: boolean
    }
    portfolio?: {
        showreel: string
        topContent: any[]
        gallery: any[]
        assets: any[]
    }
    aiPitch?: {
        enabled: boolean
        customPrompt: string
    }
}
