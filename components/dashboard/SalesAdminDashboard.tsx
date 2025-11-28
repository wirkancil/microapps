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
    Package,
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
} from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import { Car, Settings, Resource, Social } from '@/types'
import SettingsModal from './SettingsModal'
import CarFormModal from '../sales/CarFormModal'
import ResourceFormModal, {
    ResourceFormData,
} from '../shared/ResourceFormModal'

// Define initial empty state
const initialSettings: Settings = {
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

export default function SalesAdminDashboard() {
    const [activeTab, setActiveTab] = useState('home')
    const [cars, setCars] = useState<Car[]>([])
    const [settings, setSettings] = useState<Settings>(initialSettings)
    const [loading, setLoading] = useState(false)
    const [uploading, setUploading] = useState(false)

    // Modals
    const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false)
    const [isCarModalOpen, setIsCarModalOpen] = useState(false)
    const [editingCar, setEditingCar] = useState<Car | undefined>(undefined)
    const [isResourceModalOpen, setIsResourceModalOpen] = useState(false)
    const [editingResource, setEditingResource] = useState<Resource | null>(null)
    const [editingResourceIndex, setEditingResourceIndex] = useState<
        number | null
    >(null)

    const [isAccountDropdownOpen, setIsAccountDropdownOpen] = useState(false)
    const [appointments, setAppointments] = useState<any[]>([])

    const supabase = createClient()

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

                if (profile) {
                    setSettings({
                        profile: {
                            name: profile.name || '',
                            role: profile.role || '',
                            bio: profile.bio || '',
                            // Filter out blob URLs that might have been accidentally saved
                            image: (profile.image && profile.image.startsWith('blob:')) ? '' : (profile.image || ''),
                            username: profile.username || '',
                            phone: profile.phone || '',
                            whatsapp: profile.whatsapp || '',
                        },
                        resources: profile.resources || [],
                        socials: profile.socials || [],
                        theme: profile.theme || initialSettings.theme,
                        testDrive: initialSettings.testDrive,
                        enableChatbot: initialSettings.enableChatbot,
                    })
                }

                // Fetch Cars
                const { data: carsData, error: carsError } = await supabase
                    .from('cars')
                    .select('*')
                    .eq('user_id', user.id)
                    .order('created_at', { ascending: false })

                if (carsData) {
                    setCars(carsData)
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
        window.location.href = '/loginsales'
    }

    // --- Settings Logic ---
    const handleSaveSettings = async (e?: React.FormEvent) => {
        if (e) e.preventDefault()
        setUploading(true)
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error('No user found')

            console.log('Attempting to update profile for user:', user.id)
            console.log('Settings to save:', settings)

            const { error } = await supabase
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

            if (error) throw error
            toast.success('Settings saved successfully!')
        } catch (error: any) {
            console.error('Error saving settings:', error)
            console.error('Error details:', JSON.stringify(error, null, 2))
            toast.error(`Error saving settings: ${error.message || 'Unknown error'}`)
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
                const publicUrl = await uploadImage(file, 'user-assets', settings.profile.username || user.id, 'profile', 's-webp-converter')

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

    // --- Car Logic ---
    const handleSaveCar = async (carData: Partial<Car>) => {
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error('No user found')

            if (editingCar) {
                // Update
                const { error } = await supabase
                    .from('cars')
                    .update({
                        ...carData,
                        updated_at: new Date().toISOString(),
                    })
                    .eq('id', editingCar.id)

                if (error) throw error

                setCars((prev) =>
                    prev.map((c) => (c.id === editingCar.id ? ({ ...c, ...carData } as Car) : c))
                )
                toast.success('Car updated successfully')
            } else {
                // Insert
                const { data, error } = await supabase
                    .from('cars')
                    .insert({
                        user_id: user.id,
                        ...carData,
                        specs: carData.specs || {},
                        images: carData.images || [],
                    })
                    .select()
                    .single()

                if (error) throw error

                if (data) {
                    setCars((prev) => [data as Car, ...prev])
                }
                toast.success('Car added successfully')
            }
            setIsCarModalOpen(false)
        } catch (error) {
            console.error('Error saving car:', error)
            toast.error('Failed to save car')
        }
    }

    const handleDeleteCar = async (id: string) => {
        if (confirm('Are you sure you want to delete this car?')) {
            try {
                const { error } = await supabase
                    .from('cars')
                    .delete()
                    .eq('id', id)

                if (error) throw error

                setCars((prev) => prev.filter((c) => c.id !== id))
                toast.success('Car deleted successfully')
            } catch (error) {
                console.error('Error deleting car:', error)
                toast.error('Failed to delete car')
            }
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-900">
            {/* Header */}
            <header className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-teal-700 rounded-xl flex items-center justify-center text-white shadow-lg shadow-teal-200">
                            <LayoutDashboard className="w-6 h-6" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600">
                                Dashboard
                            </h1>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <Link
                            href={`/sales/${settings.profile.username || 'demo'}`}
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
                                className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full border border-gray-200 hover:bg-gray-50 transition-all"
                            >
                                <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 overflow-hidden relative">
                                    {settings.profile.image && !settings.profile.image.startsWith('blob:') ? (
                                        <Image
                                            src={settings.profile.image}
                                            alt="Profile"
                                            fill
                                            className="object-cover"
                                            unoptimized
                                            onError={() => {
                                                setSettings(prev => ({
                                                    ...prev,
                                                    profile: { ...prev.profile, image: '' }
                                                }))
                                                toast.error('Failed to load profile image')
                                            }}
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
                                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 z-50 py-1 animate-in fade-in slide-in-from-top-2 duration-200">
                                        <div className="px-4 py-3 border-b border-gray-50">
                                            <p className="text-sm font-bold text-gray-900">
                                                {settings.profile.name}
                                            </p>
                                            <p className="text-xs text-gray-500 truncate">
                                                {settings.profile.role}
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => {
                                                setIsSettingsModalOpen(true)
                                                setIsAccountDropdownOpen(false)
                                            }}
                                            className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 transition-colors"
                                        >
                                            <SettingsIcon className="w-4 h-4 text-gray-400" />{' '}
                                            Settings
                                        </button>
                                        <div className="h-px bg-gray-50 my-1"></div>
                                        <button
                                            onClick={handleLogout}
                                            className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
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
                <div className="flex space-x-1 bg-gray-100/80 p-1 rounded-xl mb-8 w-full sm:w-auto inline-flex overflow-x-auto">
                    <button
                        onClick={() => setActiveTab('home')}
                        className={`flex-1 sm:flex-none px-6 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${activeTab === 'home'
                            ? 'bg-white text-teal-700 shadow-sm ring-1 ring-black/5'
                            : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200/50'
                            }`}
                    >
                        <Layout className="w-4 h-4" /> Home
                    </button>
                    <button
                        onClick={() => setActiveTab('inventory')}
                        className={`flex-1 sm:flex-none px-6 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${activeTab === 'inventory'
                            ? 'bg-white text-teal-700 shadow-sm ring-1 ring-black/5'
                            : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200/50'
                            }`}
                    >
                        <Package className="w-4 h-4" /> Inventory
                    </button>
                    <button
                        onClick={() => setActiveTab('appointments')}
                        className={`flex-1 sm:flex-none px-6 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${activeTab === 'appointments'
                            ? 'bg-white text-teal-700 shadow-sm ring-1 ring-black/5'
                            : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200/50'
                            }`}
                    >
                        <Calendar className="w-4 h-4" /> Inbox
                    </button>
                </div>

                {activeTab === 'home' && (
                    <div className="space-y-6">
                        {/* Profile Section */}
                        <div className="bg-white rounded-2xl p-6 shadow-[0_1px_3px_rgba(0,0,0,0.1)]">
                            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                                <User className="w-5 h-5 text-teal-600" />
                                Public Profile
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="text-xs font-bold text-gray-500 uppercase">
                                        Display Name
                                    </label>
                                    <input
                                        type="text"
                                        className="w-full p-3 mt-1 border border-gray-200 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-all"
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
                                        Job Title
                                    </label>
                                    <input
                                        type="text"
                                        className="w-full p-3 mt-1 border border-gray-200 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-all"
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
                                        Bio / Tagline
                                    </label>
                                    <input
                                        type="text"
                                        className="w-full p-3 mt-1 border border-gray-200 rounded-xl focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-all"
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
                                            <div className="relative w-20 h-20 rounded-full overflow-hidden border-4 border-gray-50 shadow-sm">
                                                <Image
                                                    src={settings.profile.image}
                                                    alt="Profile Preview"
                                                    fill
                                                    className="object-cover"
                                                />
                                            </div>
                                        )}
                                        <div className="flex-1">
                                            <label className="cursor-pointer bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 inline-flex items-center gap-2 hover:bg-gray-100 transition-colors">
                                                <Upload className="w-4 h-4 text-gray-500" />
                                                <span className="text-sm text-gray-600">
                                                    Upload New Photo
                                                </span>
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    className="hidden"
                                                    onChange={handleProfileImageChange}
                                                />
                                            </label>
                                            <p className="text-[10px] text-gray-400 mt-2">
                                                Upload JPG/JPEG. Automatically converts to WebP.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Links Section */}
                        <div className="bg-white rounded-2xl p-6 shadow-[0_1px_3px_rgba(0,0,0,0.1)]">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                    <LinkIcon className="w-5 h-5 text-teal-600" />
                                    Links
                                </h3>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setEditingResource(null)
                                        setEditingResourceIndex(null)
                                        setIsResourceModalOpen(true)
                                    }}
                                    className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors text-sm font-medium flex items-center gap-2"
                                >
                                    <Plus className="w-4 h-4" /> Add Resource
                                </button>
                            </div>
                            <div className="space-y-3">
                                {settings.resources?.map((res, idx) => (
                                    <div
                                        key={idx}
                                        className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100 gap-3"
                                    >
                                        <div className="flex items-center gap-3 min-w-0 flex-1">
                                            <div className="w-10 h-10 rounded-lg bg-teal-50 flex items-center justify-center text-teal-600 flex-shrink-0">
                                                {res.type === 'link' && <LinkIcon className="w-5 h-5" />}
                                                {res.type === 'pdf' && <FileText className="w-5 h-5" />}
                                                {res.type === 'location' && (
                                                    <MapPin className="w-5 h-5" />
                                                )}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <div className="font-bold text-gray-900 text-sm">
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
                                                className="p-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                                            >
                                                <Edit2 className="w-4 h-4" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => removeResource(idx)}
                                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Social Media Section */}
                        <div className="bg-white rounded-2xl p-6 shadow-[0_1px_3px_rgba(0,0,0,0.1)]">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                    <MessageSquare className="w-5 h-5 text-teal-600" />
                                    Social Media
                                </h3>
                                <div className="flex items-center gap-2">
                                    <select
                                        id="socialTypeSelect"
                                        className="text-sm p-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                                    >
                                        <option value="instagram">Instagram</option>
                                        <option value="facebook">Facebook</option>
                                        <option value="tiktok">TikTok</option>
                                        <option value="linkedin">LinkedIn</option>
                                        <option value="twitter">Twitter</option>
                                        <option value="youtube">YouTube</option>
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
                                        className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors text-sm font-medium flex items-center gap-2 whitespace-nowrap"
                                    >
                                        <Plus className="w-4 h-4" /> Add
                                    </button>
                                </div>
                            </div>
                            <div className="space-y-3">
                                {settings.socials?.map((social, idx) => (
                                    <div
                                        key={idx}
                                        className="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100"
                                    >
                                        <div className="flex items-center gap-3 flex-1 w-full sm:w-auto">
                                            <input
                                                type="checkbox"
                                                checked={social.enabled}
                                                onChange={(e) =>
                                                    updateSocial(idx, 'enabled', e.target.checked)
                                                }
                                                className="w-4 h-4 text-teal-600 rounded focus:ring-2 focus:ring-teal-500 flex-shrink-0"
                                            />
                                            <span className="font-medium text-gray-700 capitalize w-20 sm:w-24 flex-shrink-0">
                                                {social.type}
                                            </span>
                                            <input
                                                type="text"
                                                placeholder={`${social.type} URL`}
                                                value={social.url}
                                                onChange={(e) =>
                                                    updateSocial(idx, 'url', e.target.value)
                                                }
                                                className="flex-1 p-2 border border-gray-200 rounded-lg focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 text-sm min-w-0"
                                            />
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => removeSocial(idx)}
                                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors self-end sm:self-center flex-shrink-0"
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
                                className="px-6 py-3 bg-teal-600 text-white rounded-xl hover:bg-teal-700 transition-all font-bold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                            >
                                <Save className="w-4 h-4" />
                                {uploading ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </div>
                )}

                {activeTab === 'inventory' && (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center">
                            <h2 className="text-xl font-bold text-gray-800">Inventory</h2>
                            <button
                                onClick={() => {
                                    setEditingCar(undefined)
                                    setIsCarModalOpen(true)
                                }}
                                className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors text-sm font-medium flex items-center gap-2"
                            >
                                <Plus className="w-4 h-4" /> Add Car
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {cars.map((car) => (
                                <div
                                    key={car.id}
                                    className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden group"
                                >
                                    <div className="relative aspect-video bg-gray-100">
                                        <Image
                                            src={
                                                car.images?.[0] || car.image || '/placeholder.png'
                                            }
                                            alt={car.name}
                                            fill
                                            className="object-cover"
                                        />
                                    </div>
                                    <div className="p-4">
                                        <h3 className="font-bold text-gray-900">{car.name}</h3>
                                        <p className="text-sm text-gray-500">{car.tagline}</p>
                                        <div className="flex justify-between items-center mt-4">
                                            <span className="font-bold text-teal-600">
                                                {car.price}
                                            </span>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => {
                                                        setEditingCar(car)
                                                        setIsCarModalOpen(true)
                                                    }}
                                                    className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteCar(car.id)}
                                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'appointments' && (
                    <div className="space-y-4">
                        <div className="bg-white rounded-2xl p-6 shadow-[0_1px_3px_rgba(0,0,0,0.1)]">
                            <div className="flex items-center gap-2 mb-6">
                                <Calendar className="w-6 h-6 text-[#0095A8]" />
                                <h2 className="text-xl font-bold text-gray-800">Inbox</h2>
                            </div>
                            <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                                <p>No appointment requests yet.</p>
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

            <CarFormModal
                isOpen={isCarModalOpen}
                onClose={() => setIsCarModalOpen(false)}
                onSave={handleSaveCar}
                initialData={editingCar}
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
