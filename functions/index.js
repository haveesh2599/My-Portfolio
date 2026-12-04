import { onCall, HttpsError } from 'firebase-functions/v2/https'
import { defineSecret } from 'firebase-functions/params'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'

initializeApp()
const db = getFirestore()
const geminiKey = defineSecret('GEMINI_API_KEY')

export const askRiderAI = onCall({ secrets: [geminiKey], maxInstances: 5 }, async (request) => {
  const question = String(request.data?.question || '').trim()
  if (!question || question.length > 1000) {
    throw new HttpsError('invalid-argument', 'Please provide a question under 1000 characters.')
  }

  const profileSnap = await db.collection('portfolio').get()
  const portfolioContent = profileSnap.docs.map(d => d.data())
  const context = JSON.stringify(portfolioContent).slice(0, 12000)

  const genAI = new GoogleGenerativeAI(geminiKey.value())
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })
  const prompt = `You are Rider AI, the portfolio assistant for Haveesh B A.
Answer only using the portfolio information below. Do not invent qualifications, project details, awards, contact information or experience.
If the information is missing, say you do not have that information and suggest contacting Haveesh.
Keep answers concise and professional.
PORTFOLIO DATA: ${context}
VISITOR QUESTION: ${question}`
  const result = await model.generateContent(prompt)
  return { answer: result.response.text() }
})
