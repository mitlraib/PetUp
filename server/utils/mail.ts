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

function getConfiguredFromEmail(): string {
    return (
        cleanEnv(process.env.MAIL_FROM) ||
        cleanEnv(process.env.SMTP_USER) ||
        cleanEnv(process.env.CONTACT_EMAIL) ||
        "noreply@petup.app"
    )
}

function hasBrevoConfig(): boolean {
    const key = cleanEnv(process.env.BREVO_API_KEY)
    const from = getConfiguredFromEmail()
    if (!key || looksLikePlaceholder(key)) return false
    if (!from || looksLikePlaceholder(from)) return false
    return true
}

function hasResendConfig(): boolean {
    const key = cleanEnv(process.env.RESEND_API_KEY)
    if (!key || looksLikePlaceholder(key)) return false
    return true
}

function hasSmtpConfig(): boolean {
    const host = cleanEnv(process.env.SMTP_HOST)
    const user = cleanEnv(process.env.SMTP_USER)
    const pass = normalizeSmtpPass(cleanEnv(process.env.SMTP_PASS))
    if (!host || !user || !pass) return false
    if (looksLikePlaceholder(user) || looksLikePlaceholder(pass)) return false
    return true
}

export function isEmailConfigured(): boolean {
    return hasBrevoConfig() || hasResendConfig() || hasSmtpConfig()
}

export function getMailFromAddress(): string {
    const fromEmail = getConfiguredFromEmail()
    return `"PetUp" <${fromEmail}>`
}

function buildTransportOptions(): SMTPTransport.Options {
    const host = cleanEnv(process.env.SMTP_HOST)
    const smtpUser = cleanEnv(process.env.SMTP_USER)
    const smtpPass = normalizeSmtpPass(cleanEnv(process.env.SMTP_PASS))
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

type SendAppEmailOptions = {
    to: string
    subject: string
    text: string
    replyTo?: string
}

function smtpBlockedOnHost(): boolean {
    return Boolean(process.env.RENDER) && !hasBrevoConfig() && !hasResendConfig()
}

async function sendViaBrevo(options: SendAppEmailOptions) {
    const apiKey = cleanEnv(process.env.BREVO_API_KEY)
    const fromEmail = getConfiguredFromEmail()
    const body: Record<string, unknown> = {
        sender: { name: "PetUp", email: fromEmail },
        to: [{ email: options.to }],
        subject: options.subject,
        textContent: options.text,
    }
    if (options.replyTo) {
        body.replyTo = { email: options.replyTo }
    }

    const response = await withTimeout(
        fetch("https://api.brevo.com/v3/smtp/email", {
            method: "POST",
            headers: {
                accept: "application/json",
                "content-type": "application/json",
                "api-key": apiKey,
            },
            body: JSON.stringify(body),
        }),
        25_000,
        "brevo_send"
    )

    if (!response.ok) {
        const detail = await response.text().catch(() => "")
        throw new Error(`brevo_send_failed:${response.status}:${detail}`)
    }
}

async function sendViaResend(options: SendAppEmailOptions) {
    const apiKey = cleanEnv(process.env.RESEND_API_KEY)
    const fromEmail = getConfiguredFromEmail()
    const body: Record<string, unknown> = {
        from: `PetUp <${fromEmail}>`,
        to: [options.to],
        subject: options.subject,
        text: options.text,
    }
    if (options.replyTo) {
        body.reply_to = options.replyTo
    }

    const response = await withTimeout(
        fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${apiKey}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(body),
        }),
        25_000,
        "resend_send"
    )

    if (!response.ok) {
        const detail = await response.text().catch(() => "")
        throw new Error(`resend_send_failed:${response.status}:${detail}`)
    }
}

async function sendViaSmtp(options: SendAppEmailOptions) {
    if (smtpBlockedOnHost()) {
        throw new Error("smtp_blocked_on_render")
    }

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

export async function sendAppEmail(options: SendAppEmailOptions) {
    if (hasBrevoConfig()) {
        await sendViaBrevo(options)
        return
    }
    if (hasResendConfig()) {
        await sendViaResend(options)
        return
    }
    await sendViaSmtp(options)
}

export async function verifyEmailTransport(): Promise<boolean> {
    if (!isEmailConfigured()) {
        lastEmailOk = false
        console.warn("[mail] Email not configured (set BREVO_API_KEY, RESEND_API_KEY, or SMTP_*)")
        return false
    }

    if (hasBrevoConfig()) {
        try {
            const response = await withTimeout(
                fetch("https://api.brevo.com/v3/account", {
                    headers: {
                        accept: "application/json",
                        "api-key": cleanEnv(process.env.BREVO_API_KEY),
                    },
                }),
                12_000,
                "brevo_verify"
            )
            lastEmailOk = response.ok
            if (response.ok) {
                console.log("[mail] Brevo API connection verified")
            } else {
                console.error("[mail] Brevo verify failed:", response.status)
            }
            return response.ok
        } catch (error) {
            lastEmailOk = false
            console.error("[mail] Brevo verify failed:", error)
            return false
        }
    }

    if (hasResendConfig()) {
        lastEmailOk = true
        console.log("[mail] Resend API key present (send-time verification)")
        return true
    }

    if (smtpBlockedOnHost()) {
        lastEmailOk = false
        console.warn(
            "[mail] SMTP is blocked on Render free tier. Add BREVO_API_KEY or RESEND_API_KEY in Render Environment."
        )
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
