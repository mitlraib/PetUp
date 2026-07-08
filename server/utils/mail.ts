import nodemailer from "nodemailer"
import type Mail from "nodemailer/lib/mailer"
import type SMTPTransport from "nodemailer/lib/smtp-transport"

function cleanEnv(value?: string | null): string {
    return String(value || "").trim()
}

/** Gmail App Passwords are often pasted with spaces — strip them. */
function normalizeSmtpPass(pass: string): string {
    return pass.replace(/\s+/g, "")
}

function looksLikePlaceholder(value: string): boolean {
    return /your-gmail|app-password|example\.com|changeme|TODO|xxx/i.test(value)
}

export function isEmailConfigured(): boolean {
    const host = cleanEnv(process.env.SMTP_HOST)
    const user = cleanEnv(process.env.SMTP_USER)
    const pass = normalizeSmtpPass(cleanEnv(process.env.SMTP_PASS))
    if (!host || !user || !pass) return false
    if (looksLikePlaceholder(user) || looksLikePlaceholder(pass)) return false
    return true
}

export function getMailFromAddress(): string {
    const smtpUser = cleanEnv(process.env.SMTP_USER) || "noreply@petup.app"
    return `"PetUp" <${smtpUser}>`
}

function buildTransportOptions(): SMTPTransport.Options {
    const host = cleanEnv(process.env.SMTP_HOST)
    const smtpUser = cleanEnv(process.env.SMTP_USER)
    const smtpPass = normalizeSmtpPass(cleanEnv(process.env.SMTP_PASS))
    // Prefer 465 on hosted servers — 587/STARTTLS often hangs on free PaaS egress.
    const port = Number(cleanEnv(process.env.SMTP_PORT) || (host.includes("gmail.com") ? 465 : 587))

    if (!host || !smtpUser || !smtpPass) {
        throw new Error("email_not_configured")
    }
    if (looksLikePlaceholder(smtpUser) || looksLikePlaceholder(smtpPass)) {
        throw new Error("email_not_configured")
    }

    const common: SMTPTransport.Options = {
        auth: {
            user: smtpUser,
            pass: smtpPass,
        },
        connectionTimeout: 12_000,
        greetingTimeout: 12_000,
        socketTimeout: 20_000,
        tls: {
            minVersion: "TLSv1.2",
        },
    }

    if (host.includes("gmail.com")) {
        return {
            ...common,
            host: "smtp.gmail.com",
            port,
            secure: port === 465,
            requireTLS: port === 587,
        }
    }

    return {
        ...common,
        host,
        port,
        secure: port === 465,
        requireTLS: port === 587,
    }
}

export function getMailTransporter() {
    return nodemailer.createTransport(buildTransportOptions())
}

let lastEmailOk: boolean | null = null

export function getLastEmailVerifyOk(): boolean | null {
    return lastEmailOk
}

export async function verifyEmailTransport(): Promise<boolean> {
    if (!isEmailConfigured()) {
        lastEmailOk = false
        console.warn("[mail] SMTP not configured (SMTP_HOST, SMTP_USER, SMTP_PASS)")
        return false
    }

    try {
        await getMailTransporter().verify()
        lastEmailOk = true
        console.log("[mail] SMTP connection verified")
        return true
    } catch (error) {
        lastEmailOk = false
        console.error("[mail] SMTP verify failed:", error)
        return false
    }
}

type SendAppEmailOptions = {
    to: string
    subject: string
    text: string
    replyTo?: string
}

async function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
    let timer: ReturnType<typeof setTimeout> | undefined
    try {
        return await Promise.race([
            promise,
            new Promise<T>((_, reject) => {
                timer = setTimeout(() => reject(new Error(`${label}_timeout`)), ms)
            }),
        ])
    } finally {
        if (timer) clearTimeout(timer)
    }
}

export async function sendAppEmail(options: SendAppEmailOptions) {
    const transporter = getMailTransporter()
    const mail: Mail.Options = {
        from: getMailFromAddress(),
        to: options.to,
        subject: options.subject,
        text: options.text,
    }
    if (options.replyTo) {
        mail.replyTo = options.replyTo
    }

    try {
        await withTimeout(transporter.sendMail(mail), 25_000, "smtp_send")
        return
    } catch (firstError) {
        const host = cleanEnv(process.env.SMTP_HOST)
        const explicitPort = cleanEnv(process.env.SMTP_PORT)
        // If Gmail 465 hung/failed and port wasn't forced, retry once on 587.
        if (host.includes("gmail.com") && (!explicitPort || explicitPort === "465")) {
            console.warn("[mail] primary SMTP failed, retrying smtp.gmail.com:587", firstError)
            const retry = nodemailer.createTransport({
                host: "smtp.gmail.com",
                port: 587,
                secure: false,
                requireTLS: true,
                auth: {
                    user: cleanEnv(process.env.SMTP_USER),
                    pass: normalizeSmtpPass(cleanEnv(process.env.SMTP_PASS)),
                },
                connectionTimeout: 12_000,
                greetingTimeout: 12_000,
                socketTimeout: 20_000,
            })
            await withTimeout(retry.sendMail(mail), 25_000, "smtp_send_retry")
            return
        }
        throw firstError
    }
}
