import Link from 'next/link'
import { Car, Sparkles, ArrowRight } from 'lucide-react'

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans">
      <div className="max-w-4xl w-full text-center relative z-10">
        <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6 tracking-tight">
          Micro<span className="text-teal-600">Apps</span>
        </h1>
        <p className="text-xl text-gray-500 mb-12 max-w-2xl mx-auto">
          The all-in-one platform for modern professionals. Manage your portfolio, inventory, and leads with AI-powered tools.
        </p>

        <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
          {/* Sales Card */}
          <Link
            href="/s-main"
            className="group relative bg-white border border-gray-200 hover:border-teal-500 rounded-2xl p-8 text-left transition-all hover:shadow-lg hover:-translate-y-1"
          >
            <div className="w-14 h-14 bg-teal-50 rounded-xl flex items-center justify-center mb-6 group-hover:bg-teal-100 transition-colors">
              <Car className="w-7 h-7 text-teal-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">For Dealers</h2>
            <p className="text-gray-500 mb-6">
              Manage car inventory, track test drives, and engage customers with AI chat.
            </p>
            <div className="flex items-center text-teal-600 font-bold group-hover:gap-2 transition-all">
              Sales Dashboard <ArrowRight className="w-4 h-4 ml-2" />
            </div>
          </Link>

          {/* Creator Card */}
          <Link
            href="/c-main"
            className="group relative bg-white border border-gray-200 hover:border-teal-500 rounded-2xl p-8 text-left transition-all hover:shadow-lg hover:-translate-y-1"
          >
            <div className="w-14 h-14 bg-teal-50 rounded-xl flex items-center justify-center mb-6 group-hover:bg-teal-100 transition-colors">
              <Sparkles className="w-7 h-7 text-teal-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">For Creators</h2>
            <p className="text-gray-500 mb-6">
              Showcase your portfolio, manage rate cards, and get booked by brands.
            </p>
            <div className="flex items-center text-teal-600 font-bold group-hover:gap-2 transition-all">
              Creator Dashboard <ArrowRight className="w-4 h-4 ml-2" />
            </div>
          </Link>
        </div>
      </div>

      <footer className="absolute bottom-8 text-gray-400 text-sm">
        © 2024 MicroApps Platform. All rights reserved.
      </footer>
    </div>
  )
}
