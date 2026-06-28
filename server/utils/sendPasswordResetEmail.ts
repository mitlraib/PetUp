import nodemailer from "nodemailer"

type PasswordResetEmailPayload = {
    toEmail: string
    code: string
    firstName?: string
}

export async function sendPasswordResetEmail(payload: PasswordResetEmailPayload) {
    const host = process.env.SMTP_HOST
    const smtpUser = process.env.SMTP_USER
    const smtpPass = process.env.SMTP_PASS
    const port = Number(process.env.SMTP_PORT || 587)

    if (!host || !smtpUser || !smtpPass) {
        throw new Error("email_not_configured")
    }

    const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: {
            user: smtpUser,
            pass: smtpPass,
        },
    })

    const greeting = payload.firstName ? `שלום ${payload.firstName},` : "שלום,"
    const text = [
        greeting,
        "",
        "קיבלנו בקשה לאיפוס סיסמה באפליקציית PetUp.",
        "",
        `קוד האימות שלך: ${payload.code}`,
        "",
        "הקוד תקף ל-15 דקות.",
        "אם לא ביקשת לאפס את הסיסמה — אפשר להתעלם מהודעה זו.",
        "",
        "בברכה,",
        "צוות PetUp",
    ].join("\n")

    await transporter.sendMail({
        from: smtpUser,
        to: payload.toEmail,
        subject: "PetUp — איפוס סיסמה",
        text,
    })
}
