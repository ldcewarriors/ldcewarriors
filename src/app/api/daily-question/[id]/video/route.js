import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { validObjectId } from '@/lib/quizAuth'
import { signedQuizMediaUrl } from '@/lib/quizMedia'
import { dailyQuestionViewer, questionAccess } from '@/lib/dailyQuestion'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// A short-lived link to the explanation video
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
  if (access !== 'ok') {
    return NextResponse.json(
      { error: access === 'family' ? 'Join our family to watch this video' : 'Question not found', reason: access },
      { status: access === 'family' ? 403 : 404 }
    )
  }
  if (!question.explanationVideoKey) {
    return NextResponse.json({ error: 'No explanation video yet' }, { status: 404 })
  }

  try {
    const streamUrl = await signedQuizMediaUrl(question.explanationVideoKey, 'video', 7200)
    return NextResponse.json(
      { success: true, streamUrl },
      { headers: { 'Cache-Control': 'no-store' } }
    )
  } catch (error) {
    console.error('Daily question video error:', error)
    return NextResponse.json({ error: 'Unable to load video' }, { status: 500 })
  }
}
