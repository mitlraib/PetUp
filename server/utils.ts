import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
// hash password
export function hashPassword(password: string): string {

    const hashed = bcrypt.hashSync(password, 10)
    return hashed
}

// check password
export function checkPw(hashed: string, password: string): boolean {
    return bcrypt.compareSync(password, hashed)
}

function getJwtSecret(): string {
    const secret = process.env.JWT_SECRET
    if (!secret) {
        throw new Error('JWT_SECRET is not set. Copy server/.env.example to server/.env and add a secret.')
    }
    return secret
}

// encrypt data into jwt
export function encryptJWT(data: any): string {
    return jwt.sign(data, getJwtSecret())
}

// decrypt data from jwt (verifies the signature)
export function decryptJWT<T>(token: string) {
    return jwt.verify(token, getJwtSecret()) as T
}