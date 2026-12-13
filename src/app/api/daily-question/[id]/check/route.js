import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { validObjectId } from '@/lib/quizAuth'
import { dailyQuestionViewer, questionAccess } from '@/lib/dailyQuestion'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Checks the student's choice and reveals the answer and explanation
export async function POST(req, { params }) {
  const { id } = await params
  if (!validObjectId(id)) {
    return NextResponse.json({ error: 'Question not found' }, { status: 404 })
  }

  const body = await req.json().catch(() => ({}))
  const answer = body.answer === null || body.answer === undefined
    ? null
    : Number(body.answer)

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
    {
      success: true,
      correct: answer === question.correctIndex,
      correctIndex: question.correctIndex,
      explanation: question.explanation || '',
      hasVideo: Boolean(question.explanationVideoKey),
    },
    { headers: { 'Cache-Control': 'no-store' } }
  )
}
