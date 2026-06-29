import { sendAppEmail } from "./mail"

type ContactEmailPayload = {
    userId: string
    userEmail: string
    userName: string
    message: string
}

export async function sendContactEmail(payload: ContactEmailPayload) {
    const to = process.env.CONTACT_EMAIL || "meitalerner@gmail.com"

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

    await sendAppEmail({
        to,
        replyTo: payload.userEmail,
        subject: `PetUp — פנייה מ-${payload.userName}`,
        text,
    })
}
