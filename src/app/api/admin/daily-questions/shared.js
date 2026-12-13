import { validDate } from '@/lib/dailyQuestion'
import { verifyQuizMedia, validQuizMediaKey } from '@/lib/quizMedia'

// Validates the admin form and returns data ready to save
export async function parseDailyQuestion(body) {
  const date = String(body.date || '').trim()
  const question = String(body.question || '').trim()
  const options = Array.isArray(body.options)
    ? body.options.map(o => String(o || '').trim())
    : []
  const correctIndex = Number(body.correctIndex)
  const explanation = String(body.explanation || '').trim().slice(0, 3000)
  const videoKey = String(body.explanationVideoKey || '').trim()
  const videoName = String(body.explanationVideoName || '').trim().slice(0, 200)

  if (!validDate(date)) throw new Error('Pick a valid date')
  if (!question || question.length > 2500) throw new Error('Enter the question')
  if (options.length !== 4 || options.some(o => !o || o.length > 500)) {
    throw new Error('Fill in all four options')
  }
  if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex > 3) {
    throw new Error('Choose the correct option')
  }

  if (videoKey) {
    if (!validQuizMediaKey(videoKey, 'video')) throw new Error('Invalid explanation video')
    await verifyQuizMedia(videoKey, 'video')
  }

  return {
    date,
    question,
    options,
    correctIndex,
    explanation: explanation || null,
    explanationVideoKey: videoKey || null,
    explanationVideoName: videoKey ? videoName || null : null,
    isPublished: body.isPublished !== false,
  }
}
