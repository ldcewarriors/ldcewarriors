import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { requireAdmin } from '@/lib/adminAuth'
import { parseDailyQuestion } from './shared'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(req) {
  if (!requireAdmin(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const questions = await prisma.dailyQuestion.findMany({
    orderBy: { date: 'desc' },
  })
  return NextResponse.json({ success: true, questions })
}

export async function POST(req) {
  if (!requireAdmin(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  try {
    const data = await parseDailyQuestion(await req.json())

    const existing = await prisma.dailyQuestion.findFirst({ where: { date: data.date } })
    if (existing) {
      return NextResponse.json(
        { error: 'A question already exists for this date. Edit that one instead.' },
        { status: 409 }
      )
    }

    const question = await prisma.dailyQuestion.create({ data })
    return NextResponse.json({ success: true, question })
  } catch (error) {
    return NextResponse.json(
      { error: error.message || 'Unable to save question' },
      { status: 400 }
    )
  }
}
