'use client'

import React, { useState, useEffect, ChangeEvent } from 'react'
import {
    LayoutDashboard,
    Eye,
    User,
    ChevronDown,
    Settings as SettingsIcon,
    LogOut,
    Layout,
    Briefcase,
    Calendar,
    Plus,
    Edit2,
    Trash2,
    Save,
    MessageSquare,
    Link as LinkIcon,
    FileText,
    MapPin,
    Upload,
    Video,
    Image as ImageIcon,
} from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import { Settings, Resource, Social } from '@/types'
import SettingsModal from './SettingsModal'
import ResourceFormModal, {
    ResourceFormData,
} from '../shared/ResourceFormModal'

// Define initial empty state
const initialCreatorSettings: Settings = {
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

export default function CreatorAdminDashboard() {
    const [activeTab, setActiveTab] = useState('home')
    const [settings, setSettings] = useState<Settings>(initialCreatorSettings)
    const [loading, setLoading] = useState(false)
    const [uploading, setUploading] = useState(false)

    // Modals
    const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false)
    const [isResourceModalOpen, setIsResourceModalOpen] = useState(false)
    const [editingResource, setEditingResource] = useState<Resource | null>(null)
    const [editingResourceIndex, setEditingResourceIndex] = useState<
        number | null
    >(null)

    const [isAccountDropdownOpen, setIsAccountDropdownOpen] = useState(false)
    const [appointments, setAppointments] = useState<any[]>([])

    const supabase = createClient()

    // Fetch Data (Mock for now)
    // Fetch Data
    useEffect(() => {
        const fetchData = async () => {
            setLoading(true)
            try {
                const { data: { user } } = await supabase.auth.getUser()
                if (!user) return

                // Fetch Profile
                const { data: profile, error: profileError } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', user.id)
                    .single()

                // Fetch Portfolio
                const { data: portfolio, error: portfolioError } = await supabase
                    .from('creator_portfolios')
                    .select('*')
                    .eq('user_id', user.id)
                    .single()

                if (profile) {
                    setSettings({
                        profile: {
                            name: profile.name || '',
                            role: profile.role || '',
                            bio: profile.bio || '',
                            image: profile.image || '',
                            username: profile.username || '',
                            phone: profile.phone || '',
                            whatsapp: profile.whatsapp || '',
                        },
                        // Use profile resources/socials as primary, fallback to portfolio if needed (or keep distinct)
                        // For now, we'll store resources/socials in profiles for consistency with Sales dashboard
                        resources: profile.resources || [],
                        socials: profile.socials || [],
                        theme: profile.theme || initialCreatorSettings.theme,
                        portfolio: portfolio ? {
                            showreel: portfolio.showreel || '',
                            gallery: portfolio.gallery || [],
                            topContent: portfolio.top_content || [],
                            assets: portfolio.assets || [],
                        } : initialCreatorSettings.portfolio,
                        rateCard: portfolio?.rate_card || initialCreatorSettings.rateCard,
                        enableChatbot: initialCreatorSettings.enableChatbot,
                        testDrive: initialCreatorSettings.testDrive,
                    })
                }
            } catch (error) {
                console.error('Error fetching data:', error)
                toast.error('Failed to load data')
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [])

    const handleLogout = async () => {
        await supabase.auth.signOut()
        window.location.href = '/logincreator'
    }

    // --- Settings Logic ---
    const handleSaveSettings = async (e?: React.FormEvent) => {
        if (e) e.preventDefault()
        setUploading(true)
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error('No user found')

            // 1. Update Profile
            const { error: profileError } = await supabase
                .from('profiles')
                .update({
                    name: settings.profile.name,
                    role: settings.profile.role,
                    bio: settings.profile.bio,
                    image: settings.profile.image,
                    resources: settings.resources,
                    socials: settings.socials,
                    theme: settings.theme,
                    updated_at: new Date().toISOString(),
                })
                .eq('id', user.id)

            if (profileError) throw profileError

            // 2. Update Portfolio
            const { error: portfolioError } = await supabase
                .from('creator_portfolios')
                .upsert({
                    id: user.id,
                    showreel: settings.portfolio?.showreel,
                    rate_card: settings.rateCard,
                    // gallery: settings.portfolio?.gallery, // Add if gallery is implemented
                }, { onConflict: 'id' })

            if (portfolioError) throw portfolioError

            toast.success('Settings saved successfully!')
        } catch (error) {
            console.error('Error saving settings:', error)
            toast.error('Error saving settings')
        } finally {
            setUploading(false)
            setIsSettingsModalOpen(false)
        }
    }

    const handleProfileImageChange = async (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0]
            setUploading(true)
            try {
                const { data: { user } } = await supabase.auth.getUser()
                if (!user) throw new Error('No user found')

                // Use the new upload utility
                const { uploadImage } = await import('@/lib/utils')
                const publicUrl = await uploadImage(file, 'user-assets', settings.profile.username || user.id, 'profile', 'c-webp-converter')

                if (publicUrl) {
                    setSettings({
                        ...settings,
                        profile: { ...settings.profile, image: publicUrl },
                    })
                    toast.success('Image uploaded successfully')
                }
            } catch (error) {
                console.error('Error uploading image:', error)
                toast.error('Failed to upload image')
            } finally {
                setUploading(false)
            }
        }
    }

    // --- Resource Logic ---
    const handleSaveResource = (data: ResourceFormData) => {
        const newResource: Resource = {
            type: data.type,
            title: data.title,
            subtitle: data.subtitle,
            url: data.url,
        }

        setSettings((prev) => {
            const newResources = [...(prev.resources || [])]
            if (editingResourceIndex !== null) {
                newResources[editingResourceIndex] = newResource
            } else {
                newResources.push(newResource)
            }
            return { ...prev, resources: newResources }
        })
        setEditingResource(null)
        setEditingResourceIndex(null)
    }

    const removeResource = (index: number) => {
        setSettings((prev) => ({
            ...prev,
            resources: prev.resources.filter((_, i) => i !== index),
        }))
    }

    // --- Social Logic ---
    const addSocial = (type: string) => {
        setSettings((prev) => ({
            ...prev,
            socials: [...prev.socials, { type, url: '', enabled: true }],
        }))
    }

    const removeSocial = (index: number) => {
        setSettings((prev) => ({
            ...prev,
            socials: prev.socials.filter((_, i) => i !== index),
        }))
    }

    const updateSocial = (index: number, field: keyof Social, value: any) => {
        const newSocials = [...settings.socials]
        newSocials[index] = { ...newSocials[index], [field]: value }
        setSettings((prev) => ({ ...prev, socials: newSocials }))
    }

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col font-sans text-gray-100">
            {/* Header */}
            <header className="bg-gray-800 border-b border-gray-700 sticky top-0 z-30 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-purple-900/20">
                            <LayoutDashboard className="w-6 h-6" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
                                Creator Dashboard
                            </h1>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <Link
                            href={`/creator/${settings.profile.username || 'demo'}`}
                            target="_blank"
                            className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-gray-50 text-gray-600 rounded-lg hover:bg-gray-100 transition-colors text-sm font-medium border border-gray-200"
                        >
                            <Eye className="w-4 h-4" />{' '}
                            <span className="hidden sm:inline">View Site</span>
                        </Link>

                        {/* Account Dropdown */}
                        <div className="relative">
                            <button
                                onClick={() => setIsAccountDropdownOpen(!isAccountDropdownOpen)}
                                className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full border border-gray-700 hover:bg-gray-700 transition-all"
                            >
                                <div className="w-8 h-8 rounded-full bg-purple-900/50 flex items-center justify-center text-purple-400 overflow-hidden relative">
                                    {settings.profile.image ? (
                                        <Image
                                            src={settings.profile.image}
                                            alt="Profile"
                                            fill
                                            className="object-cover"
                                            unoptimized
                                        />
                                    ) : (
                                        <User className="w-4 h-4" />
                                    )}
                                </div>
                                <ChevronDown className="w-3 h-3 text-gray-400" />
                            </button>

                            {isAccountDropdownOpen && (
                                <>
                                    <div
                                        className="fixed inset-0 z-40"
                                        onClick={() => setIsAccountDropdownOpen(false)}
                                    ></div>
                                    <div className="absolute right-0 mt-2 w-48 bg-gray-800 rounded-xl shadow-xl border border-gray-700 z-50 py-1 animate-in fade-in slide-in-from-top-2 duration-200">
                                        <div className="px-4 py-3 border-b border-gray-700">
                                            <p className="text-sm font-bold text-white">
                                                {settings.profile.name}
                                            </p>
                                            <p className="text-xs text-gray-400 truncate">
                                                {settings.profile.role}
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => {
                                                setIsSettingsModalOpen(true)
                                                setIsAccountDropdownOpen(false)
                                            }}
                                            className="w-full text-left px-4 py-2.5 text-sm text-gray-300 hover:bg-gray-700 flex items-center gap-2 transition-colors"
                                        >
                                            <SettingsIcon className="w-4 h-4 text-gray-400" />{' '}
                                            Settings
                                        </button>
                                        <div className="h-px bg-gray-700 my-1"></div>
                                        <button
                                            onClick={handleLogout}
                                            className="w-full text-left px-4 py-2.5 text-sm text-red-400 hover:bg-red-900/20 flex items-center gap-2 transition-colors"
                                        >
                                            <LogOut className="w-4 h-4" /> Logout
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Tabs */}
                <div className="flex space-x-1 bg-gray-800 p-1 rounded-xl mb-8 w-full sm:w-auto inline-flex overflow-x-auto border border-gray-700">
                    <button
                        onClick={() => setActiveTab('home')}
                        className={`flex-1 sm:flex-none px-6 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${activeTab === 'home'
                            ? 'bg-gray-700 text-white shadow-sm'
                            : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                            }`}
                    >
                        <Layout className="w-4 h-4" /> Home
                    </button>
                    <button
                        onClick={() => setActiveTab('portfolio')}
                        className={`flex-1 sm:flex-none px-6 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${activeTab === 'portfolio'
                            ? 'bg-gray-700 text-white shadow-sm'
                            : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                            }`}
                    >
                        <Briefcase className="w-4 h-4" /> Portfolio
                    </button>
                    <button
                        onClick={() => setActiveTab('appointments')}
                        className={`flex-1 sm:flex-none px-6 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${activeTab === 'appointments'
                            ? 'bg-gray-700 text-white shadow-sm'
                            : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                            }`}
                    >
                        <Calendar className="w-4 h-4" /> Inbox
                    </button>
                </div>

                {activeTab === 'home' && (
                    <div className="space-y-6">
                        {/* Profile Section */}
                        <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
                            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                                <User className="w-5 h-5 text-purple-500" />
                                Public Profile
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="text-xs font-bold text-gray-500 uppercase">
                                        Display Name
                                    </label>
                                    <input
                                        type="text"
                                        className="w-full p-3 mt-1 bg-gray-900 border border-gray-700 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all text-white"
                                        value={settings.profile.name}
                                        onChange={(e) =>
                                            setSettings({
                                                ...settings,
                                                profile: { ...settings.profile, name: e.target.value },
                                            })
                                        }
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-500 uppercase">
                                        Role / Title
                                    </label>
                                    <input
                                        type="text"
                                        className="w-full p-3 mt-1 bg-gray-900 border border-gray-700 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all text-white"
                                        value={settings.profile.role}
                                        onChange={(e) =>
                                            setSettings({
                                                ...settings,
                                                profile: { ...settings.profile, role: e.target.value },
                                            })
                                        }
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase">
                                        Bio
                                    </label>
                                    <input
                                        type="text"
                                        className="w-full p-3 mt-1 bg-gray-900 border border-gray-700 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all text-white"
                                        value={settings.profile.bio}
                                        onChange={(e) =>
                                            setSettings({
                                                ...settings,
                                                profile: { ...settings.profile, bio: e.target.value },
                                            })
                                        }
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase">
                                        Profile Image
                                    </label>
                                    <div className="flex gap-4 items-center mt-2">
                                        {settings.profile.image && (
                                            <div className="relative w-20 h-20 rounded-full overflow-hidden border-4 border-gray-700 shadow-sm">
                                                <Image
                                                    src={settings.profile.image}
                                                    alt="Profile Preview"
                                                    fill
                                                    className="object-cover"
                                                />
                                            </div>
                                        )}
                                        <div className="flex-1">
                                            <label className="cursor-pointer bg-gray-700 border border-gray-600 rounded-xl px-4 py-2 inline-flex items-center gap-2 hover:bg-gray-600 transition-colors">
                                                <Upload className="w-4 h-4 text-gray-400" />
                                                <span className="text-sm text-gray-300">
                                                    Upload New Photo
                                                </span>
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    className="hidden"
                                                    onChange={handleProfileImageChange}
                                                />
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Links Section */}
                        <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                    <LinkIcon className="w-5 h-5 text-purple-500" />
                                    Links
                                </h3>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setEditingResource(null)
                                        setEditingResourceIndex(null)
                                        setIsResourceModalOpen(true)
                                    }}
                                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium flex items-center gap-2"
                                >
                                    <Plus className="w-4 h-4" /> Add Link
                                </button>
                            </div>
                            <div className="space-y-3">
                                {settings.resources?.map((res, idx) => (
                                    <div
                                        key={idx}
                                        className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-gray-900 rounded-xl border border-gray-700 gap-3"
                                    >
                                        <div className="flex items-center gap-3 min-w-0 flex-1">
                                            <div className="w-10 h-10 rounded-lg bg-gray-800 flex items-center justify-center text-purple-500 flex-shrink-0">
                                                {res.type === 'link' && <LinkIcon className="w-5 h-5" />}
                                                {res.type === 'pdf' && <FileText className="w-5 h-5" />}
                                                {res.type === 'location' && (
                                                    <MapPin className="w-5 h-5" />
                                                )}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <div className="font-bold text-white text-sm">
                                                    {res.title}
                                                </div>
                                                <div className="text-xs text-gray-500">
                                                    {res.subtitle}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex gap-2 flex-shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setEditingResource(res)
                                                    setEditingResourceIndex(idx)
                                                    setIsResourceModalOpen(true)
                                                }}
                                                className="p-2 text-gray-400 hover:bg-gray-800 rounded-lg transition-colors"
                                            >
                                                <Edit2 className="w-4 h-4" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => removeResource(idx)}
                                                className="p-2 text-red-400 hover:bg-red-900/20 rounded-lg transition-colors"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Social Media Section */}
                        <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                    <MessageSquare className="w-5 h-5 text-purple-500" />
                                    Social Media
                                </h3>
                                <div className="flex items-center gap-2">
                                    <select
                                        id="socialTypeSelect"
                                        className="text-sm p-2 bg-gray-900 border border-gray-700 rounded-lg focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 text-white"
                                    >
                                        <option value="instagram">Instagram</option>
                                        <option value="tiktok">TikTok</option>
                                        <option value="youtube">YouTube</option>
                                        <option value="twitter">Twitter</option>
                                        <option value="linkedin">LinkedIn</option>
                                        <option value="website">Website</option>
                                    </select>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const select = document.getElementById(
                                                'socialTypeSelect'
                                            ) as HTMLSelectElement
                                            addSocial(select.value)
                                        }}
                                        className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium flex items-center gap-2 whitespace-nowrap"
                                    >
                                        <Plus className="w-4 h-4" /> Add
                                    </button>
                                </div>
                            </div>
                            <div className="space-y-3">
                                {settings.socials?.map((social, idx) => (
                                    <div
                                        key={idx}
                                        className="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-3 bg-gray-900 rounded-xl border border-gray-700"
                                    >
                                        <div className="flex items-center gap-3 flex-1 w-full sm:w-auto">
                                            <input
                                                type="checkbox"
                                                checked={social.enabled}
                                                onChange={(e) =>
                                                    updateSocial(idx, 'enabled', e.target.checked)
                                                }
                                                className="w-4 h-4 text-purple-600 rounded focus:ring-2 focus:ring-purple-500 flex-shrink-0 bg-gray-800 border-gray-600"
                                            />
                                            <span className="font-medium text-gray-300 capitalize w-20 sm:w-24 flex-shrink-0">
                                                {social.type}
                                            </span>
                                            <input
                                                type="text"
                                                placeholder={`${social.type} URL`}
                                                value={social.url}
                                                onChange={(e) =>
                                                    updateSocial(idx, 'url', e.target.value)
                                                }
                                                className="flex-1 p-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 text-sm min-w-0 text-white"
                                            />
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => removeSocial(idx)}
                                            className="p-2 text-red-400 hover:bg-red-900/20 rounded-lg transition-colors self-end sm:self-center flex-shrink-0"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Save Button */}
                        <div className="flex justify-end">
                            <button
                                onClick={() => handleSaveSettings()}
                                disabled={uploading}
                                className="px-6 py-3 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-all font-bold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                            >
                                <Save className="w-4 h-4" />
                                {uploading ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </div>
                )}

                {activeTab === 'portfolio' && (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center">
                            <h2 className="text-xl font-bold text-white">Portfolio</h2>
                            <button
                                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium flex items-center gap-2"
                                disabled
                            >
                                <Plus className="w-4 h-4" /> Add Item (Coming Soon)
                            </button>
                        </div>

                        <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
                            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                                <Video className="w-5 h-5 text-purple-500" />
                                Showreel
                            </h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-xs font-bold text-gray-500 uppercase">
                                        YouTube/Vimeo URL
                                    </label>
                                    <input
                                        type="text"
                                        className="w-full p-3 mt-1 bg-gray-900 border border-gray-700 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all text-white"
                                        value={settings.portfolio?.showreel || ''}
                                        onChange={(e) =>
                                            setSettings({
                                                ...settings,
                                                portfolio: {
                                                    ...settings.portfolio!,
                                                    showreel: e.target.value,
                                                },
                                            })
                                        }
                                        placeholder="https://youtube.com/..."
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
                            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                                <FileText className="w-5 h-5 text-purple-500" />
                                Rate Card
                            </h3>
                            <div className="space-y-4">
                                <div className="flex items-center gap-3 mb-4">
                                    <input
                                        type="checkbox"
                                        checked={settings.rateCard?.enabled ?? true}
                                        onChange={(e) =>
                                            setSettings({
                                                ...settings,
                                                rateCard: {
                                                    ...settings.rateCard!,
                                                    enabled: e.target.checked,
                                                },
                                            })
                                        }
                                        className="w-5 h-5 text-purple-600 rounded focus:ring-2 focus:ring-purple-500 bg-gray-900 border-gray-700"
                                    />
                                    <span className="text-sm font-medium text-gray-300">
                                        Enable Rate Card Download
                                    </span>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-xs font-bold text-gray-500 uppercase">
                                            Button Title
                                        </label>
                                        <input
                                            type="text"
                                            className="w-full p-3 mt-1 bg-gray-900 border border-gray-700 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all text-white"
                                            value={settings.rateCard?.title || ''}
                                            onChange={(e) =>
                                                setSettings({
                                                    ...settings,
                                                    rateCard: {
                                                        ...settings.rateCard!,
                                                        title: e.target.value,
                                                    },
                                                })
                                            }
                                            placeholder="Download Rate Card"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-gray-500 uppercase">
                                            Subtitle
                                        </label>
                                        <input
                                            type="text"
                                            className="w-full p-3 mt-1 bg-gray-900 border border-gray-700 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all text-white"
                                            value={settings.rateCard?.subtitle || ''}
                                            onChange={(e) =>
                                                setSettings({
                                                    ...settings,
                                                    rateCard: {
                                                        ...settings.rateCard!,
                                                        subtitle: e.target.value,
                                                    },
                                                })
                                            }
                                            placeholder="PDF • Updated Jan 2025"
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="text-xs font-bold text-gray-500 uppercase">
                                            File URL (PDF)
                                        </label>
                                        <input
                                            type="text"
                                            className="w-full p-3 mt-1 bg-gray-900 border border-gray-700 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all text-white"
                                            value={settings.rateCard?.fileUrl || ''}
                                            onChange={(e) =>
                                                setSettings({
                                                    ...settings,
                                                    rateCard: {
                                                        ...settings.rateCard!,
                                                        fileUrl: e.target.value,
                                                    },
                                                })
                                            }
                                            placeholder="https://..."
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="text-center py-12 text-gray-500 bg-gray-800 rounded-xl border-2 border-dashed border-gray-700">
                            <p>Portfolio Gallery management coming soon.</p>
                        </div>
                    </div>
                )}

                {activeTab === 'appointments' && (
                    <div className="space-y-4">
                        <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
                            <div className="flex items-center gap-2 mb-6">
                                <Calendar className="w-6 h-6 text-purple-500" />
                                <h2 className="text-xl font-bold text-white">Inbox</h2>
                            </div>
                            <div className="text-center py-12 text-gray-500 bg-gray-900 rounded-xl border-2 border-dashed border-gray-700">
                                <p>No inquiries yet.</p>
                            </div>
                        </div>
                    </div>
                )}
            </main>

            {/* Modals */}
            <SettingsModal
                isOpen={isSettingsModalOpen}
                onClose={() => setIsSettingsModalOpen(false)}
                settings={settings}
                setSettings={setSettings}
                onSave={handleSaveSettings}
                uploading={uploading}
                isResourceModalOpen={isResourceModalOpen}
                setIsResourceModalOpen={setIsResourceModalOpen}
                editingResource={editingResource}
                setEditingResource={setEditingResource}
                handleSaveResource={handleSaveResource}
            />

            <ResourceFormModal
                isOpen={isResourceModalOpen}
                onClose={() => setIsResourceModalOpen(false)}
                onSave={handleSaveResource}
                initialData={editingResource || undefined}
            />
        </div>
    )
}
