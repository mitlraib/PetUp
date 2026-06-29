import nodemailer from "nodemailer"
import type Mail from "nodemailer/lib/mailer"

export function isEmailConfigured(): boolean {
    return !!(
        process.env.SMTP_HOST &&
        process.env.SMTP_USER &&
        process.env.SMTP_PASS
    )
}

export function getMailFromAddress(): string {
    const smtpUser = process.env.SMTP_USER || "noreply@petup.app"
    return `"PetUp" <${smtpUser}>`
}

export function getMailTransporter() {
    const host = process.env.SMTP_HOST
    const smtpUser = process.env.SMTP_USER
    const smtpPass = process.env.SMTP_PASS
    const port = Number(process.env.SMTP_PORT || 587)

    if (!host || !smtpUser || !smtpPass) {
        throw new Error("email_not_configured")
    }

    if (host.includes("gmail.com")) {
        return nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: smtpUser,
                pass: smtpPass,
            },
        })
    }

    return nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: {
            user: smtpUser,
            pass: smtpPass,
        },
        requireTLS: port === 587,
    })
}

export async function verifyEmailTransport(): Promise<boolean> {
    if (!isEmailConfigured()) {
        console.warn("[mail] SMTP not configured (SMTP_HOST, SMTP_USER, SMTP_PASS)")
        return false
    }

    try {
        await getMailTransporter().verify()
        console.log("[mail] SMTP connection verified")
        return true
    } catch (error) {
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
    await transporter.sendMail(mail)
}
