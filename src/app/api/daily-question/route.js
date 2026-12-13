import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import {
  todayIST,
  dailyQuestionViewer,
  publicDailyQuestion,
} from '@/lib/dailyQuestion'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Today's question (free) plus the list of earlier days (family only)
export async function GET(req) {
  try {
    const today = todayIST()
    const { isFamily } = await dailyQuestionViewer(req)

    const questions = await prisma.dailyQuestion.findMany({
      where: { isPublished: true, date: { lte: today } },
      orderBy: { date: 'desc' },
      take: 60,
    })

    const todays = questions.find(q => q.date === today)

    return NextResponse.json(
      {
        success: true,
        today,
        isFamily,
        question: todays ? publicDailyQuestion(todays) : null,
        previous: questions
          .filter(q => q.date < today)
          .map(q => ({ id: q.id, date: q.date, locked: !isFamily })),
      },
      { headers: { 'Cache-Control': 'private, no-store' } }
    )
  } catch (error) {
    console.error('Daily question error:', error)
    return NextResponse.json({ error: 'Unable to load question' }, { status: 500 })
  }
}
