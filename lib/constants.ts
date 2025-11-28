import { Theme } from '@/types'

export const themeTemplates: Record<string, Theme & { name: string }> = {
    modern: {
        name: 'Modern Teal',
        primaryColor: '#0D9488',
        backgroundColor: '#F9FAFB',
        textColor: '#111827',
        cardColor: '#FFFFFF',
    },
    dark: {
        name: 'Midnight Dark',
        primaryColor: '#6366F1',
        backgroundColor: '#111827',
        textColor: '#F9FAFB',
        cardColor: '#1F2937',
    },
    luxury: {
        name: 'Luxury Gold',
        primaryColor: '#D97706',
        backgroundColor: '#1C1917',
        textColor: '#FAFAF9',
        cardColor: '#292524',
    },
    clean: {
        name: 'Clean White',
        primaryColor: '#2563EB',
        backgroundColor: '#FFFFFF',
        textColor: '#0F172A',
        cardColor: '#F8FAFC',
    },
}
