import React from 'react'
import { ChevronRight } from 'lucide-react'
import { Car, Theme } from '@/types'
import Image from 'next/image'

interface CarCardProps {
    car: Car
    onClick: () => void
    theme?: Partial<Theme>
}

export default function CarCard({ car, onClick, theme }: CarCardProps) {
    return (
        <button
            onClick={onClick}
            className="w-full p-4 rounded-xl flex items-center justify-between group text-left transition-all hover:shadow-md"
            style={{ backgroundColor: theme?.cardColor || '#FFFFFF' }}
        >
            <div className="flex items-center gap-4">
                <div className="relative w-16 h-10 rounded-md overflow-hidden shadow-sm bg-gray-200">
                    <Image
                        src={car.images?.[0] || car.image || '/placeholder.png'}
                        alt={car.name}
                        fill
                        className="object-cover"
                        unoptimized
                    />
                </div>
                <div>
                    <h3
                        className="font-bold"
                        style={{ color: theme?.textColor || '#111827' }}
                    >
                        {car.name}
                    </h3>
                    <p
                        className="text-xs opacity-60"
                        style={{ color: theme?.textColor || '#111827' }}
                    >
                        {car.tagline}
                    </p>
                </div>
            </div>
            <ChevronRight
                className="w-5 h-5 opacity-30 group-hover:opacity-100 transition-opacity"
                style={{ color: theme?.primaryColor }}
            />
        </button>
    )
}
