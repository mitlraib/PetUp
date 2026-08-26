import { v2 as cloudinary } from 'cloudinary'

let configured = false

export function isCloudinaryConfigured(): boolean {
    return Boolean(process.env.CLOUDINARY_URL || process.env.CLOUDINARY_CLOUD_NAME)
}

function ensureConfigured() {
    if (configured) return
    // cloudinary.config() auto-reads CLOUDINARY_URL if set; otherwise fall back to
    // the three discrete vars so either form works in Render's env settings.
    if (!process.env.CLOUDINARY_URL) {
        cloudinary.config({
            cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
            api_key: process.env.CLOUDINARY_API_KEY,
            api_secret: process.env.CLOUDINARY_API_SECRET,
        })
    }
    configured = true
}

/** Upload an in-memory image buffer to Cloudinary — no local disk involved. */
export function uploadImageBuffer(buffer: Buffer, folder: string): Promise<string> {
    ensureConfigured()
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder,
                resource_type: 'image',
                // Convert HEIC/etc. to a broadly-compatible format and let Cloudinary
                // pick the best format/quality per requesting client.
                format: 'jpg',
                quality: 'auto:good',
                transformation: [{ width: 1600, height: 1600, crop: 'limit' }],
            },
            (error, result) => {
                if (error || !result) {
                    reject(error || new Error('Cloudinary upload returned no result'))
                    return
                }
                resolve(result.secure_url)
            }
        )
        stream.end(buffer)
    })
}
