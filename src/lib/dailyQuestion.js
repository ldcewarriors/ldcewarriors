import prisma from '@/lib/db'
import { verifyToken } from '@/lib/auth'
import { validObjectId } from '@/lib/quizAuth'

// Today's date in India (IST, UTC+5:30) as YYYY-MM-DD
export function todayIST() {
  return new Date(Date.now() + 5.5 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10)
}

export function validDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
}

// Signed-in user and whether they have Join Family access (admins always do)
export async function dailyQuestionViewer(req) {
  try {
    const token = req.cookies.get('token')?.value
    const decoded = token ? verifyToken(token) : null
    const id = decoded?.userId || decoded?.id
    if (!validObjectId(id)) return { user: null, isFamily: false }

    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true, role: true, isActive: true, isPremium: true, premiumExpiresAt: true },
    })
    if (!user?.isActive) return { user: null, isFamily: false }

    const isFamily =
      user.role?.toLowerCase() === 'admin' ||
      (user.isPremium === true &&
        (!user.premiumExpiresAt || new Date(user.premiumExpiresAt) > new Date()))

    return { user, isFamily }
  } catch {
    return { user: null, isFamily: false }
  }
}

/*
  Who may open a question:
  - today's question: everyone
  - an earlier day's question: Join Family members only
  - a future date or an unpublished question: nobody (not found)
*/
export function questionAccess(question, isFamily) {
  const today = todayIST()
  if (!question || !question.isPublished || question.date > today) {
    return 'not_found'
  }
  if (question.date === today || isFamily) return 'ok'
  return 'family'
}

// The question without its answer
export function publicDailyQuestion(q) {
  return {
    id: q.id,
    date: q.date,
    question: q.question,
    options: q.options,
    hasVideo: Boolean(q.explanationVideoKey),
  }
}
