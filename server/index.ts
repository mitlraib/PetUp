import os from 'os'
import express from 'express'
import cors from 'cors'
import database  from './database'
import userRouter from './routes/user.routes'
import dogRouter from "./routes/dog.routes"
import multer from 'multer'
import path from 'path'
import fs from 'fs'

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
  res.json({ ok: true, secure: IS_PRODUCTION })
})

app.use(express.json())
app.use(express.urlencoded({extended: true}))
app.use('/uploads', express.static(uploadsDir));
app.use("/api/users", userRouter)
app.use('/api/dog',dogRouter)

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

app.post('/api/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
      res.status(400).send('No file uploaded.');
      return
  }

  const fileUrl = `${getPublicBaseUrl(req)}/uploads/${req.file.filename}`;
  
    res.json({
            status:201,
            message: 'File uploaded successfully!',
            data: fileUrl
  });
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
        .then(() => console.log("mongodb connected (:"))
        .catch((err) => console.error("mongodb connection failed:", err.message))
})
