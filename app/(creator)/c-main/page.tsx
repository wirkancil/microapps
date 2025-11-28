import { Sparkles } from 'lucide-react'
import AuthForm from '@/components/auth/AuthForm'

export default function CreatorLoginPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 font-sans">
            <div className="bg-white border border-gray-200 p-8 rounded-2xl shadow-xl w-full max-w-md">
                <div className="text-center mb-8">
                    <div className="w-12 h-12 bg-teal-50 rounded-xl mx-auto flex items-center justify-center mb-4">
                        <Sparkles className="w-6 h-6 text-teal-600" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Creator Login
                    </h1>
                    <p className="text-gray-500 text-sm mt-2">Manage your portfolio and leads</p>
                </div>

                <AuthForm
                    role="creator"
                    redirectPath="/c-admin"
                    buttonColorClass="bg-teal-600 hover:bg-teal-700"
                    textColorClass="text-teal-600 hover:text-teal-700"
                    ringColorClass="focus:ring-teal-500"
                />
            </div>
        </div>
    )
}
