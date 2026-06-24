import nodemailer from "nodemailer"

type ContactEmailPayload = {
    userId: string
    userEmail: string
    userName: string
    message: string
}

export async function sendContactEmail(payload: ContactEmailPayload) {
    const to = process.env.CONTACT_EMAIL || "meitalerner@gmail.com"
    const host = process.env.SMTP_HOST
    const smtpUser = process.env.SMTP_USER
    const smtpPass = process.env.SMTP_PASS
    const port = Number(process.env.SMTP_PORT || 587)

    if (!host || !smtpUser || !smtpPass) {
        throw new Error("Email service is not configured on the server")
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

    const text = [
        "פנייה חדשה מאפליקציית PetUp",
        "",
        `שם משתמש: ${payload.userName}`,
        `אימייל משתמש: ${payload.userEmail}`,
        `מזהה משתמש: ${payload.userId}`,
        "",
        "תוכן הפנייה:",
        payload.message,
    ].join("\n")

    await transporter.sendMail({
        from: smtpUser,
        to,
        replyTo: payload.userEmail,
        subject: `PetUp — פנייה מ-${payload.userName}`,
        text,
    })
}
