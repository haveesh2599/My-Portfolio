import { initializeApp, cert, getApps } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { createClient } from '@supabase/supabase-js'
import { randomUUID } from 'node:crypto'

const allowedTypes = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'application/pdf': 'pdf',
}

const MAX_FILE_SIZE = 10 * 1024 * 1024

function getFirebaseAdmin() {
    if (!getApps().length) {
        initializeApp({
            credential: cert({
                projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
                clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
                privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n'),
            }),
        })
    }

    return getAuth()
}

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST')
        return res.status(405).json({ error: 'Method not allowed' })
    }

    try {
        const requiredEnv = [
            'FIREBASE_ADMIN_PROJECT_ID',
            'FIREBASE_ADMIN_CLIENT_EMAIL',
            'FIREBASE_ADMIN_PRIVATE_KEY',
            'FIREBASE_ADMIN_EMAIL',
            'SUPABASE_URL',
            'SUPABASE_SECRET_KEY',
        ]

        if (requiredEnv.some(key => !process.env[key])) {
            console.error('Server environment configuration is incomplete')
            return res.status(500).json({
                error: 'Server environment configuration is incomplete',
            })
        }

        // Verify the Firebase admin session.
        const authHeader = req.headers.authorization || ''

        if (!authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'Authentication required' })
        }

        const idToken = authHeader.slice(7)
        const decodedToken = await getFirebaseAdmin().verifyIdToken(idToken)

        const adminEmail = process.env.FIREBASE_ADMIN_EMAIL.trim().toLowerCase()

        if (
            !decodedToken.email ||
            decodedToken.email.toLowerCase() !== adminEmail
        ) {
            return res.status(403).json({ error: 'Admin access required' })
        }

        // Read file metadata from the JSON request.
        const body = typeof req.body === 'string'
            ? JSON.parse(req.body)
            : req.body

        const mimeType = body?.mimeType
        const fileSize = Number(body?.fileSize)

        if (!allowedTypes[mimeType]) {
            return res.status(400).json({ error: 'File type is not allowed' })
        }

        if (
            !Number.isFinite(fileSize) ||
            fileSize <= 0 ||
            fileSize > MAX_FILE_SIZE
        ) {
            return res.status(400).json({
                error: 'File must be smaller than 10 MB',
            })
        }

        // Create a temporary signed upload permission.
        const supabase = createClient(
            process.env.SUPABASE_URL,
            process.env.SUPABASE_SECRET_KEY,
            {
                auth: {
                    persistSession: false,
                    autoRefreshToken: false,
                },
            }
        )

        const filePath = `${randomUUID()}.${allowedTypes[mimeType]}`

        const { data, error } = await supabase.storage
            .from('portfolio-assets')
            .createSignedUploadUrl(filePath)

        if (error || !data?.token) {
            console.error('Could not create signed upload URL:', error?.message)
            return res.status(500).json({
                error: 'Could not prepare file upload',
            })
        }

        const { data: publicData } = supabase.storage
            .from('portfolio-assets')
            .getPublicUrl(filePath)

        return res.status(200).json({
            success: true,
            path: filePath,
            token: data.token,
            publicUrl: publicData.publicUrl,
        })
    } catch (error) {
        console.error('Upload preparation error:', error.message)

        return res.status(500).json({
            error: 'Unable to prepare file upload',
        })
    }
}