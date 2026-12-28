import os from 'os'
import express from 'express'
import cors from 'cors'
import database  from './database'
import { getLastEmailVerifyOk, isEmailConfigured, verifyEmailTransport } from './utils/mail'
import userRouter from './routes/user.routes'
import dogRouter from "./routes/dog.routes"
import petRouter from "./routes/pet.routes"
import lostFoundRouter from "./routes/lostFound.routes"
import multer from 'multer'
import { isCloudinaryConfigured, uploadImageBuffer } from './utils/cloudinary'
import { authMiddleware } from './middleware/auth.middleware'

const app = express()
const PORT = Number(process.env.PORT) || 5000
const IS_PRODUCTION = process.env.NODE_ENV === 'production'

// Behind Render / Railway / Nginx — use X-Forwarded-Proto for https:// URLs
if (IS_PRODUCTION) {
  app.set('trust proxy', 1)
}

function getPublicBaseUrl(req: express.Request): string {
  const forwardedProto = req.get('x-forwarded-proto')
  const proto = forwardedProto ? forwardedProto.split(',')[0].trim() : req.protocol
  const host = req.get('x-forwarded-host') || req.get('host')
  return `${proto}://${host}`
}

app.use(cors())

/** Health check — hosting platforms use this for uptime probes */
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    secure: IS_PRODUCTION,
    emailConfigured: isEmailConfigured(),
    emailOk: getLastEmailVerifyOk(),
  })
})

/** Public page for Google Play — account deletion instructions */
app.get('/delete-account', (_req, res) => {
  res.type('html').send(`<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>PetUp — מחיקת חשבון</title>
  <style>
    body { font-family: Arial, sans-serif; max-width: 640px; margin: 40px auto; padding: 0 20px; line-height: 1.6; color: #222; }
    h1 { color: #4a2c6e; }
    ol { padding-right: 20px; }
  </style>
</head>
<body>
  <h1>מחיקת חשבון ב-PetUp</h1>
  <p>ניתן למחוק את החשבון ישירות מתוך האפליקציה:</p>
  <ol>
    <li>פתחו את האפליקציה והתחברו לחשבון</li>
    <li>עברו לתפריט → <strong>הגדרות</strong></li>
    <li>גללו ל<strong>מחיקת חשבון</strong> ולחצו על הכפתור</li>
    <li>אשרו את המחיקה</li>
  </ol>
  <p>המחיקה מסירה את פרטי הפרופיל, ההודעות, הדיווחים והמודעות שפורסמו. פעולה זו אינה ניתנת לביטול.</p>
  <p>לעזרה נוספת: צרו קשר דרך <strong>צור קשר</strong> באפליקציה.</p>
</body>
</html>`)
})

app.use(express.json())
app.use(express.urlencoded({extended: true}))
app.use("/api/users", userRouter)
app.use('/api/dog',dogRouter)
app.use('/api/pet', petRouter)
app.use('/api/lost-found', lostFoundRouter)

// Buffered in memory, never written to local disk — Render's filesystem is ephemeral
// and wipes on every deploy, which previously made uploaded photos vanish.
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 15 * 1024 * 1024 } });

app.post('/api/upload', authMiddleware, upload.single('file'), async (req, res) => {
  if (!req.file) {
      res.status(400).send('No file uploaded.');
      return
  }
  if (!isCloudinaryConfigured()) {
    res.status(503).json({
      status: 503,
      data: null,
      error: 'image_storage_not_configured',
    })
    return
  }

  try {
    const fileUrl = await uploadImageBuffer(req.file.buffer, 'petup')
    res.json({
      status: 201,
      message: 'File uploaded successfully!',
      data: fileUrl,
    })
  } catch (err) {
    console.error('[upload] Cloudinary upload failed', err)
    res.status(502).json({
      status: 502,
      data: null,
      error: 'image_upload_failed',
    })
  }
});


function logLanHealthHints() {
    if (IS_PRODUCTION) return
    const nets = os.networkInterfaces()
    const ips: string[] = []
    for (const entries of Object.values(nets)) {
        if (!entries) continue
        for (const n of entries) {
            const fam = n.family as string | number
            const v4 = fam === 'IPv4' || fam === 4
            if (v4 && !n.internal) ips.push(n.address)
        }
    }
    if (ips.length === 0) return
    console.log('PetUp API — dev only (same Wi‑Fi):')
    for (const ip of ips) {
        console.log(`  http://${ip}:${PORT}/api/health`)
    }
    console.log('Production: deploy with HTTPS and set EXPO_PUBLIC_API_BASE_URL=https://...')
}

app.listen(PORT, '0.0.0.0', () => {
    console.log(`server listening on http://0.0.0.0:${PORT}`)
    logLanHealthHints()

    database
        .then(() => {
            console.log("mongodb connected (:")
            void verifyEmailTransport()
        })
        .catch((err) => console.error("mongodb connection failed:", err.message))
})

