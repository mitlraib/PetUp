import crypto from "crypto"

const RESET_CODE_TTL_MS = 15 * 60 * 1000

export function generateResetCode(): string {
    return String(Math.floor(100000 + Math.random() * 900000))
}

export function hashResetCode(code: string): string {
    return crypto.createHash("sha256").update(code.trim()).digest("hex")
}

export function getResetCodeExpiry(): Date {
    return new Date(Date.now() + RESET_CODE_TTL_MS)
}

export function isValidResetCodeFormat(code: unknown): code is string {
    return typeof code === "string" && /^\d{6}$/.test(code.trim())
}

export function isValidNewPassword(password: unknown): password is string {
    return typeof password === "string" && password.length >= 7 && password.length <= 30
}
