import { NextResponse, type NextRequest } from 'next/server'

import { ADMIN_COOKIE, ADMIN_MAX_AGE, adminConfigured, checkPassword, makeToken } from '@/lib/server/admin'

export const runtime = 'nodejs'

export async function POST(req: NextRequest) {
  if (!adminConfigured()) {
    return NextResponse.redirect(new URL('/admin/login?e=unconfigured', req.url), { status: 303 })
  }
  const form = await req.formData()
  const password = String(form.get('password') ?? '')
  if (!checkPassword(password)) {
    return NextResponse.redirect(new URL('/admin/login?e=1', req.url), { status: 303 })
  }
  const token = makeToken()
  const res = NextResponse.redirect(new URL('/admin', req.url), { status: 303 })
  if (token) {
    res.cookies.set(ADMIN_COOKIE, token, {
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      path: '/',
      maxAge: ADMIN_MAX_AGE,
    })
  }
  return res
}
