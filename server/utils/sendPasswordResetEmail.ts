import { sendAppEmail } from "./mail"

type PasswordResetEmailPayload = {
    toEmail: string
    code: string
    firstName?: string
}

export async function sendPasswordResetEmail(payload: PasswordResetEmailPayload) {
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

    await sendAppEmail({
        to: payload.toEmail,
        subject: "PetUp — איפוס סיסמה",
        text,
    })
}
