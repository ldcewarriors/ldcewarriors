import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { validObjectId } from '@/lib/quizAuth'
import {
  dailyQuestionViewer,
  questionAccess,
  publicDailyQuestion,
} from '@/lib/dailyQuestion'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(req, { params }) {
  const { id } = await params
  if (!validObjectId(id)) {
    return NextResponse.json({ error: 'Question not found' }, { status: 404 })
  }

  const [question, { isFamily }] = await Promise.all([
    prisma.dailyQuestion.findUnique({ where: { id } }),
    dailyQuestionViewer(req),
  ])

  const access = questionAccess(question, isFamily)
  if (access === 'not_found') {
    return NextResponse.json({ error: 'Question not found' }, { status: 404 })
  }
  if (access === 'family') {
    return NextResponse.json(
      { error: 'Join our family to open previous questions', reason: 'family' },
      { status: 403 }
    )
  }

  return NextResponse.json(
    { success: true, question: publicDailyQuestion(question) },
    { headers: { 'Cache-Control': 'private, no-store' } }
  )
}
