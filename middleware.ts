import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
    const url = request.nextUrl
    const hostname = request.headers.get('host') || ''

    // Define domains (adjust for localhost or production)
    // In production: sales.clicker.id, creator.clicker.id
    // In localhost: sales.localhost:3000, creator.localhost:3000

    // 1. Handle "sales" subdomains
    if (hostname.includes('sales.')) {
        // Check for main sales domain (sales.clicker.id or sales.localhost)
        if (hostname.startsWith('sales.')) {
            if (url.pathname === '/') {
                url.pathname = '/s-main'
                return NextResponse.rewrite(url)
            }
            if (url.pathname.startsWith('/admin')) {
                url.pathname = url.pathname.replace('/admin', '/s-admin')
                return NextResponse.rewrite(url)
            }
        }
        // Check for user subdomains (e.g. kukuh.sales.clicker.id)
        else if (hostname.endsWith('.sales.clicker.id') || hostname.endsWith('.sales.localhost')) {
            const subdomain = hostname.split('.sales.')[0]

            if (url.pathname === '/') {
                url.pathname = `/sales/${subdomain}`
                return NextResponse.rewrite(url)
            }
            if (url.pathname === '/admin') {
                url.pathname = '/s-admin'
                return NextResponse.rewrite(url)
            }
        }
    }

    // 2. Handle "creator" subdomains
    if (hostname.includes('creator.')) {
        // Check for main creator domain
        if (hostname.startsWith('creator.')) {
            if (url.pathname === '/') {
                url.pathname = '/c-main'
                return NextResponse.rewrite(url)
            }
            if (url.pathname.startsWith('/admin')) {
                url.pathname = url.pathname.replace('/admin', '/c-admin')
                return NextResponse.rewrite(url)
            }
        }
        // Check for user subdomains
        else if (hostname.endsWith('.creator.clicker.id') || hostname.endsWith('.creator.localhost')) {
            const subdomain = hostname.split('.creator.')[0]

            if (url.pathname === '/') {
                url.pathname = `/creator/${subdomain}`
                return NextResponse.rewrite(url)
            }
            if (url.pathname === '/admin') {
                url.pathname = '/c-admin'
                return NextResponse.rewrite(url)
            }
        }
    }

    return NextResponse.next()
}
