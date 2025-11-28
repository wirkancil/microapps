'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Mail, Lock } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

interface AuthFormProps {
    role: 'dealer' | 'creator'
    redirectPath: string
    buttonColorClass: string // e.g. 'bg-teal-600 hover:bg-teal-700'
    textColorClass: string // e.g. 'text-teal-600 hover:text-teal-700'
    ringColorClass: string // e.g. 'focus:ring-teal-500'
}

export default function AuthForm({
    role,
    redirectPath,
    buttonColorClass,
    textColorClass,
    ringColorClass
}: AuthFormProps) {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [isRegistering, setIsRegistering] = useState(false)
    const router = useRouter()
    const supabase = createClient()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        try {
            if (isRegistering) {
                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: {
                            role: role,
                        },
                        emailRedirectTo: `${location.origin}/auth/callback`,
                    },
                })
                if (error) throw error
                toast.success('Check your email to confirm account!')
            } else {
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                })
                if (error) throw error
                router.push(redirectPath)
                toast.success('Welcome back!')
            }
        } catch (error: any) {
            console.error('Auth error:', error)
            if (error.message.includes('Email not confirmed')) {
                toast.error('Please verify your email address before logging in.')
            } else if (error.message.includes('User already registered')) {
                toast.error('Account already exists. Please sign in.')
                setIsRegistering(false) // Switch to login mode
            } else {
                toast.error(error.message || 'Authentication failed')
            }
        } finally {
            setLoading(false)
        }
    }

    return (
        <>
            <div className="text-center mb-8">
                {/* Icon and Title passed from parent or handled here? 
                   Actually, to keep this generic, let's just handle the form part.
                   But the parent has the icon. Let's keep the form logic here.
               */}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email
                    </label>
                    <div className="relative">
                        <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className={`w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-xl focus:ring-2 ${ringColorClass} focus:border-transparent outline-none transition-all text-gray-900 placeholder-gray-400`}
                            placeholder={`${role}@example.com`}
                            required
                        />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Password
                    </label>
                    <div className="relative">
                        <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className={`w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-xl focus:ring-2 ${ringColorClass} focus:border-transparent outline-none transition-all text-gray-900 placeholder-gray-400`}
                            placeholder="••••••••"
                            required
                        />
                    </div>
                </div>
                <button
                    type="submit"
                    disabled={loading}
                    className={`w-full ${buttonColorClass} text-white font-bold py-3 rounded-xl transition-all mt-2 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed shadow-sm`}
                >
                    {loading
                        ? 'Processing...'
                        : isRegistering
                            ? 'Create Account'
                            : 'Enter Dashboard'}
                </button>
            </form>
            <div className="mt-6 text-center">
                <button
                    onClick={() => setIsRegistering(!isRegistering)}
                    className={`text-sm ${textColorClass} font-medium transition-colors`}
                >
                    {isRegistering
                        ? 'Already have an account? Sign In'
                        : 'Need an account? Register'}
                </button>
            </div>
        </>
    )
}
