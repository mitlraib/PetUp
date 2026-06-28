const MIN_PHONE_DIGITS = 9
const MAX_PHONE_DIGITS = 13

export function normalizePhoneDigits(phone: unknown): string {
    return String(phone || "").replace(/\D/g, "")
}

export function isValidPhoneNumber(phone: unknown): boolean {
    const digits = normalizePhoneDigits(phone)
    return digits.length >= MIN_PHONE_DIGITS && digits.length <= MAX_PHONE_DIGITS
}

export function assertValidPhoneNumber(phone: unknown): void {
    const trimmed = String(phone || "").trim()
    if (!trimmed) {
        throw new Error("Contact phone is required")
    }

    const digits = normalizePhoneDigits(trimmed)
    if (digits.length < MIN_PHONE_DIGITS) {
        throw new Error(`Phone number is too short (minimum ${MIN_PHONE_DIGITS} digits)`)
    }
    if (digits.length > MAX_PHONE_DIGITS) {
        throw new Error(`Phone number is too long (maximum ${MAX_PHONE_DIGITS} digits)`)
    }
}
