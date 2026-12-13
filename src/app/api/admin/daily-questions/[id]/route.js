import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { requireAdmin } from '@/lib/adminAuth'
import { validObjectId } from '@/lib/quizAuth'
import { parseDailyQuestion } from '../shared'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function PUT(req, { params }) {
  if (!requireAdmin(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const { id } = await params
  if (!validObjectId(id)) {
    return NextResponse.json({ error: 'Invalid question' }, { status: 400 })
  }
  try {
    const data = await parseDailyQuestion(await req.json())

    const clash = await prisma.dailyQuestion.findFirst({
      where: { date: data.date, NOT: { id } },
    })
    if (clash) {
      return NextResponse.json(
        { error: 'Another question already uses this date.' },
        { status: 409 }
      )
    }

    const question = await prisma.dailyQuestion.update({ where: { id }, data })
    return NextResponse.json({ success: true, question })
  } catch (error) {
    return NextResponse.json(
      { error: error.message || 'Unable to save question' },
      { status: 400 }
    )
  }
}

export async function DELETE(req, { params }) {
  if (!requireAdmin(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const { id } = await params
  if (!validObjectId(id)) {
    return NextResponse.json({ error: 'Invalid question' }, { status: 400 })
  }
  try {
    await prisma.dailyQuestion.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Unable to delete question' }, { status: 400 })
  }
}
