import 'dotenv/config'
import mongoose from 'mongoose'

const uri = process.env.MONGODB_URI
if (!uri) {
    throw new Error('MONGODB_URI is not set. Copy server/.env.example to server/.env and add your Atlas connection string.')
}

export default mongoose.connect(uri)
