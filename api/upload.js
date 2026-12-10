
import { createClient } from '@supabase/supabase-js'
import { randomUUID } from 'node:crypto'

const allowedTypes = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'application/pdf': 'pdf',
}

const MAX_FILE_SIZE = 10 * 1024 * 1024

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST')
        return res.status(405).json({
            error: 'Method not allowed',
        })
    }

    try {
        const requiredEnv = [
            'VITE_FIREBASE_API_KEY',
            'FIREBASE_ADMIN_EMAIL',
            'FIREBASE_ADMIN_UID',
            'SUPABASE_URL',
            'SUPABASE_SECRET_KEY',
        ]

        if (requiredEnv.some(key => !process.env[key])) {
            console.error('Server environment configuration is incomplete')

            return res.status(500).json({
                error: 'Server environment configuration is incomplete',
            })
        }

        // Verify the Firebase authentication token.
        const authHeader = req.headers.authorization || ''

        if (!authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                error: 'Authentication required',
            })
        }

        const idToken = authHeader.slice(7).trim()

        if (!idToken) {
            return res.status(401).json({
                error: 'Authentication required',
            })
        }

        const apiKey = process.env.VITE_FIREBASE_API_KEY

        const authResponse = await fetch(
            `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ idToken }),
                signal: AbortSignal.timeout(10000),
            }
        )

        if (!authResponse.ok) {
            return res.status(
                authResponse.status >= 500 ? 503 : 401
            ).json({
                error: 'Unable to verify authentication',
            })
        }

        const authData = await authResponse.json()
        const user = authData.users?.[0]

        if (!user || user.disabled) {
            return res.status(401).json({
                error: 'Invalid or expired session',
            })
        }

        // Restrict uploads to the designated administrator.
        const adminEmail = process.env.FIREBASE_ADMIN_EMAIL
            .trim()
            .toLowerCase()

        const adminUid = process.env.FIREBASE_ADMIN_UID.trim()

        if (
            !user.email ||
            user.email.toLowerCase() !== adminEmail ||
            user.localId !== adminUid
        ) {
            return res.status(403).json({
                error: 'Admin access required',
            })
        }

        // Validate file metadata.
        let body

        try {
            body = typeof req.body === 'string'
                ? JSON.parse(req.body)
                : req.body
        } catch {
            return res.status(400).json({
                error: 'Invalid request body',
            })
        }

        const mimeType = body?.mimeType
        const fileSize = Number(body?.fileSize)

        if (!Object.hasOwn(allowedTypes, mimeType)) {
            return res.status(400).json({
                error: 'File type is not allowed',
            })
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
            console.error('Could not create signed upload URL')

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
        console.error('Upload preparation error:', error.name)

        return res.status(500).json({
            error: 'Unable to prepare file upload',
        })
    }
}
