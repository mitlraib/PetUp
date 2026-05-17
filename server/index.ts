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

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true })
}

app.use(cors())

/** בדיקה מהטלפון: GET http://<IP-המחשב>:5000/api/health */
app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})

app.use(express.json())
app.use(express.urlencoded({extended: true}))
app.use('/uploads', express.static(uploadsDir));
app.use("/api/users", userRouter)
app.use('/api/dog',dogRouter)

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      // הגדרת תיקיית היעד לשמירת הקבצים
      cb(null, uploadsDir);
    },
    filename: function (req, file, cb) {
      // הגדרת שם הקובץ (לדוגמה: שם מקורי עם תאריך)
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});
  
const upload = multer({ storage: storage });

// יצירת route להעלאת קבצים
app.post('/api/upload', upload.single('file'), (req, res) => {
  console.log("api/upload")
  if (!req.file) {
      console.log("api/upload !req.file")
      res.status(400).send('No file uploaded.');
      return
  }

  // יצירת URL לקובץ שהועלה
  const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
  
    res.json({
            status:201,
            message: 'File uploaded successfully!',
            data: fileUrl
  });
});


function logLanHealthHints() {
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
    console.log('PetUp API — test from phone (same Wi‑Fi):')
    for (const ip of ips) {
        console.log(`  http://${ip}:5000/api/health`)
    }
    console.log('If Expo still shows Network Error, set constants/Network.ts ServerIP to your PC IPv4, or EXPO_PUBLIC_API_BASE_URL in .env')
}

app.listen(5000, '0.0.0.0', () => {
    console.log("server listening on http://0.0.0.0:5000 (reachable from LAN)")
    logLanHealthHints()

    database.then(() => {
        console.log("mongodb connected (:")
    })
})


