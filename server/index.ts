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
import path from 'path'
import fs from 'fs'
import { optimizeUploadedImage } from './utils/optimizeImage'

const app = express()
const uploadsDir = path.join(__dirname, 'uploads')
const PORT = Number(process.env.PORT) || 5000
const IS_PRODUCTION = process.env.NODE_ENV === 'production'

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true })
}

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
app.use('/uploads', express.static(uploadsDir));
app.use("/api/users", userRouter)
app.use('/api/dog',dogRouter)
app.use('/api/pet', petRouter)
app.use('/api/lost-found', lostFoundRouter)

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      cb(null, uploadsDir);
    },
    filename: function (req, file, cb) {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});
  
const upload = multer({ storage: storage });

app.post('/api/upload', upload.single('file'), async (req, res) => {
  if (!req.file) {
      res.status(400).send('No file uploaded.');
      return
  }

  try {
    const optimizedPath = await optimizeUploadedImage(req.file.path)
    const fileUrl = `/uploads/${path.basename(optimizedPath)}`
    res.json({
      status: 201,
      message: 'File uploaded successfully!',
      data: fileUrl,
    })
  } catch (err) {
    console.error('[upload] optimize failed', err)
    const fileUrl = `/uploads/${req.file.filename}`
    res.json({
      status: 201,
      message: 'File uploaded successfully!',
      data: fileUrl,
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

