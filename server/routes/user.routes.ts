
import express from 'express'
import UserModel from '../models/user.model'
import DogModel from '../models/dog.model'
import {MessageModel} from '../models/message.model'
import ReportModel from '../models/report.model'
import OwnedDogModel from '../models/ownedDog.model'
import LostFoundModel from '../models/lostFound.model'
import ContactMessageModel from '../models/contactMessage.model'

import { encryptJWT } from '../utils'
import { authMiddleware } from '../middleware/auth.middleware'
import { sendContactEmail } from '../utils/sendContactEmail'
import { sendPasswordResetEmail } from '../utils/sendPasswordResetEmail'
import PasswordResetModel from '../models/passwordReset.model'
import {
    generateResetCode,
    getResetCodeExpiry,
    hashResetCode,
    isValidNewPassword,
    isValidResetCodeFormat,
} from '../utils/passwordReset'

//  Defining the router for the API routes:
const router = express.Router()
const ALLOWED_REPORT_STATUSES = new Set(["open", "reviewed", "resolved"])

function isValidReportReason(reason: unknown): reason is string {
    return typeof reason === "string" && reason.trim().length >= 3
}

async function getCurrentUser(req: express.Request) {
    const currentUserId = (req as any).user?._id
    if (!currentUserId) {
        throw new Error("Unauthorized")
    }

    const currentUser = await UserModel.findById(currentUserId)
    if (!currentUser) {
        throw new Error("User not found")
    }

    return currentUser
}

function isAdminEmail(email: string): boolean {
    const allowedEmails = (process.env.ADMIN_EMAILS || "")
        .split(",")
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean)

    return allowedEmails.length > 0 && allowedEmails.includes(email.toLowerCase())
}

function escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

/** Case-insensitive exact match on email (no regex injection). */
function emailExactMatch(email: string) {
    return { $regex: new RegExp(`^${escapeRegex(email)}$`, "i") }
}

/** Fields a user may change on their own profile via /updateDetails. */
const UPDATABLE_PROFILE_FIELDS = ["firstName", "lastName", "email", "aboutYou", "experience", "image", "tel"] as const

/** Fields of another user that are safe to show publicly. */
const PUBLIC_PROFILE_FIELDS = "firstName lastName image aboutYou experience dogs"

async function requireModerator(req: express.Request) {
    const currentUser = await getCurrentUser(req)

    if (!isAdminEmail(currentUser.email)) {
        throw new Error("Moderator access required")
    }

    return currentUser
}


//defines a POST route for the /login endpoint. 
//The callback function inside this block is executed asynchronously.
router.post("/login", async (req, res) => {
    try {
        const email = typeof req.body?.email === "string" ? req.body.email.trim() : ""
        const password = typeof req.body?.password === "string" ? req.body.password : ""
        if (!email || !password) {
            throw new Error("email_or_password_incorrect")
        }

        const existingUser = await UserModel.findOne({ email: emailExactMatch(email) })
        if (!existingUser) {
            throw new Error("user_not_found")
        }

        if (!existingUser.comparePassword(password)) {
            throw new Error("email_or_password_incorrect")
        }



// prepares the user's information for encoding into a token 
        //so that when they return to the system later, the system can verify their identity using this JWT.
        const toEncode = { _id: existingUser._id }
    
        const encoded = encryptJWT(toEncode)



    //sends a response indicating that the login was successful, provides the JWT for future authentication.
        res.status(200).json({
            status: 200,
            data: { access_token: encoded ,id:existingUser._id,firstName:existingUser.firstName,lastName:existingUser.lastName},
            error: null
        })
    }
    catch (e: any) {
        console.log(e.message)
        res.status(400).json({
            status: 400,
            data: null,
            error: e.message
        })
    }
})


router.post("/forgot-password", async (req, res) => {
    const genericOk = {
        status: 200,
        data: { message: "reset_code_sent" },
        error: null,
    }

    try {
        const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : ""
        if (!email || !email.includes("@")) {
            return res.status(400).json({
                status: 400,
                data: null,
                error: "invalid_email",
            })
        }

        const user = await UserModel.findOne({ email: { $regex: new RegExp(`^${email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") } })
        if (!user) {
            return res.status(200).json(genericOk)
        }

        const recent = await PasswordResetModel.findOne({
            email,
            createdAt: { $gte: new Date(Date.now() - 60 * 1000) },
        })
        if (recent) {
            return res.status(429).json({
                status: 429,
                data: null,
                error: "reset_code_rate_limited",
            })
        }

        const code = generateResetCode()
        await PasswordResetModel.deleteMany({ email })
        await PasswordResetModel.create({
            email,
            codeHash: hashResetCode(code),
            expiresAt: getResetCodeExpiry(),
        })

        try {
            await sendPasswordResetEmail({
                toEmail: user.email,
                code,
                firstName: user.firstName,
            })
        } catch (emailError: any) {
            await PasswordResetModel.deleteMany({ email })
            const errMsg = String(emailError?.message || "")
            if (
                emailError?.message === "email_not_configured" ||
                errMsg === "smtp_blocked_on_render"
            ) {
                return res.status(503).json({
                    status: 503,
                    data: null,
                    error: "email_not_configured",
                })
            }
            const smtpCode = emailError?.responseCode || emailError?.code
            const smtpMsg = emailError?.response || emailError?.message
            console.error("Failed to send password reset email:", smtpCode, smtpMsg)
            return res.status(503).json({
                status: 503,
                data: null,
                error: "email_send_failed",
            })
        }

        return res.status(200).json(genericOk)
    } catch (e: any) {
        return res.status(500).json({
            status: 500,
            data: null,
            error: e.message,
        })
    }
})

router.post("/reset-password", async (req, res) => {
    try {
        const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : ""
        const code = typeof req.body?.code === "string" ? req.body.code.trim() : ""
        const password = req.body?.password

        if (!email || !email.includes("@")) {
            return res.status(400).json({
                status: 400,
                data: null,
                error: "invalid_email",
            })
        }
        if (!isValidResetCodeFormat(code)) {
            return res.status(400).json({
                status: 400,
                data: null,
                error: "invalid_reset_code",
            })
        }
        if (!isValidNewPassword(password)) {
            return res.status(400).json({
                status: 400,
                data: null,
                error: "invalid_password",
            })
        }

        const user = await UserModel.findOne({ email: { $regex: new RegExp(`^${email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") } })
        if (!user) {
            return res.status(400).json({
                status: 400,
                data: null,
                error: "invalid_reset_code",
            })
        }

        const resetRecord = await PasswordResetModel.findOne({ email }).sort({ createdAt: -1 })
        if (!resetRecord || resetRecord.expiresAt.getTime() < Date.now()) {
            return res.status(400).json({
                status: 400,
                data: null,
                error: "reset_code_expired",
            })
        }

        if (resetRecord.codeHash !== hashResetCode(code)) {
            return res.status(400).json({
                status: 400,
                data: null,
                error: "invalid_reset_code",
            })
        }

        user.password = password
        await user.save()
        await PasswordResetModel.deleteMany({ email })

        return res.status(200).json({
            status: 200,
            data: { message: "password_reset_success" },
            error: null,
        })
    } catch (e: any) {
        return res.status(500).json({
            status: 500,
            data: null,
            error: e.message,
        })
    }
})


router.post("/message", authMiddleware, async (req, res) => {
    try {
        const sender = (req as any).user._id
        const recepient = req.body.recepient as string | undefined

        if (!recepient) {
            throw new Error("Recipient is required")
        }

        const [senderUser, recipientUser] = await Promise.all([
            UserModel.findById(sender),
            UserModel.findById(recepient),
        ])

        if (!senderUser || !recipientUser) {
            throw new Error("User not found")
        }

        const senderBlocked = recipientUser.blockedUsers?.some((blockedId) => String(blockedId) === String(sender))
        const recipientBlocked = senderUser.blockedUsers?.some((blockedId) => String(blockedId) === String(recepient))

        if (senderBlocked || recipientBlocked) {
            res.status(403).json({
                data: null,
                error: "Messaging is unavailable between these users",
                status: 403
            })
            return
        }

        const content = typeof req.body?.content === "string" ? req.body.content : ""
        if (!content.trim()) {
            throw new Error("Message content is required")
        }

        const newMessage = await MessageModel.create({
            recepient,
            content,
            sender,
            date: new Date().getTime()
        })
         res.status(201).json({
            data: newMessage,
            error: null,
            status: 201
        })
    } 
    catch (e: any) {
         res.status(400).json({
            data: null,
            error: e.message,
            status: 400
        })
    }

})


router.put("/updateDetails", authMiddleware, async (req, res) => {
    try {
        const userId = (req as any).user._id

        // Whitelist: password, likes, dogs, blockedUsers etc. can't be changed here.
        const updates: Record<string, unknown> = {}
        for (const field of UPDATABLE_PROFILE_FIELDS) {
            if (req.body?.[field] !== undefined) {
                updates[field] = req.body[field]
            }
        }

        if (updates.email !== undefined) {
            const email = typeof updates.email === "string" ? updates.email.trim() : ""
            if (!email || !email.includes("@")) {
                res.status(400).json({ data: null, error: "invalid_email", status: 400 })
                return
            }
            const taken = await UserModel.findOne({ email: emailExactMatch(email), _id: { $ne: userId } })
            if (taken) {
                res.status(409).json({ data: null, error: "email_already_exists", status: 409 })
                return
            }
            updates.email = email
        }

        const userAfterUpdate = await UserModel
                                        .findByIdAndUpdate(userId, updates, { new: true, runValidators: true })
                                        .populate("likes")
                                        .populate("dogs")
                                        .populate("dislikes")
         res.status(201).json({
            data: userAfterUpdate,
            error: null,
            status: 201
        })
    } 
    catch (e: any) {
         res.status(201).json({
            data: null,
            error: e.message,
            status: 400
        })
    }
})

router.get("/user/:uid", async (req, res) => {
    try {
        const uid = req.params.uid
        // Public profile: no email, phone, password, likes/dislikes or blocked list.
        const user = await UserModel.findById(uid).select(PUBLIC_PROFILE_FIELDS).populate("dogs")
        res.status(200).json({
          data: user,
          error: null,
          status: 200,
        });
      } catch (e:any) {
        res.status(500).json({
          data: null,
          error: e.message,
          status: 500,
        });
      }
})


router.get("/messages",authMiddleware, async (req, res) => {
    try {
      const userId = (req as any).user._id
      const currentUser = await UserModel.findById(userId)

      if (!currentUser) {
        throw new Error("User not found")
      }

      const blockedUsers = new Set((currentUser.blockedUsers || []).map((blockedId) => String(blockedId)))
      const messages = await MessageModel.find({$or: [{ recepient: userId}, {sender: userId}]})
        .populate("sender", "firstName lastName image")
        .populate("recepient", "firstName lastName image");
      const filteredMessages = messages.filter((message: any) => {
        const senderId = String(message.sender?._id || message.sender)
        const recipientId = String(message.recepient?._id || message.recepient)
        return !blockedUsers.has(senderId) && !blockedUsers.has(recipientId)
      })
      res.status(200).json({
        data: filteredMessages,
        error: null,
        status: 200,
      });
    } catch (e:any) {
      res.status(500).json({
        data: null,
        error: e.message,
        status: 500,
      });
    }
  });

router.get("/blocked-users", authMiddleware, async (req, res) => {
    try {
        const currentUser = await UserModel.findById((req as any).user._id)
            .populate("blockedUsers", "firstName lastName image")

        if (!currentUser) {
            throw new Error("User not found")
        }

        res.status(200).json({
            data: currentUser.blockedUsers || [],
            error: null,
            status: 200
        })
    } catch (e: any) {
        res.status(400).json({
            data: null,
            error: e.message,
            status: 400
        })
    }
})

router.post("/report-user", authMiddleware, async (req, res) => {
    try {
        const reporter = (req as any).user._id
        const { targetUser, reason, details = "" } = req.body

        if (!targetUser) {
            throw new Error("Target user is required")
        }

        if (!isValidReportReason(reason)) {
            throw new Error("Reason is required")
        }

        const report = await ReportModel.create({
            reporter,
            targetUser,
            reason: reason.trim(),
            details: typeof details === "string" ? details.trim() : "",
            createdAt: Date.now()
        })

        res.status(201).json({
            data: report,
            error: null,
            status: 201
        })
    } catch (e: any) {
        res.status(400).json({
            data: null,
            error: e.message,
            status: 400
        })
    }
})

router.post("/report-message", authMiddleware, async (req, res) => {
    try {
        const reporter = (req as any).user._id
        const { messageId, reason, details = "" } = req.body

        if (!messageId) {
            throw new Error("Message is required")
        }

        if (!isValidReportReason(reason)) {
            throw new Error("Reason is required")
        }

        const message = await MessageModel.findById(messageId)

        if (!message) {
            throw new Error("Message not found")
        }

        const report = await ReportModel.create({
            reporter,
            targetUser: message.sender,
            message: message._id,
            reason: reason.trim(),
            details: typeof details === "string" ? details.trim() : "",
            createdAt: Date.now()
        })

        res.status(201).json({
            data: report,
            error: null,
            status: 201
        })
    } catch (e: any) {
        res.status(400).json({
            data: null,
            error: e.message,
            status: 400
        })
    }
})

router.post("/block/:userId", authMiddleware, async (req, res) => {
    try {
        const currentUserId = (req as any).user._id
        const targetUserId = req.params.userId

        if (String(currentUserId) === String(targetUserId)) {
            throw new Error("You cannot block yourself")
        }

        const updatedUser = await UserModel.findByIdAndUpdate(
            currentUserId,
            { $addToSet: { blockedUsers: targetUserId } },
            { new: true }
        )
            .populate("dogs")
            .populate("likes")
            .populate("dislikes")
            .populate("blockedUsers", "firstName lastName image")

        res.status(200).json({
            data: updatedUser,
            error: null,
            status: 200
        })
    } catch (e: any) {
        res.status(400).json({
            data: null,
            error: e.message,
            status: 400
        })
    }
})

router.delete("/block/:userId", authMiddleware, async (req, res) => {
    try {
        const currentUserId = (req as any).user._id
        const targetUserId = req.params.userId

        const updatedUser = await UserModel.findByIdAndUpdate(
            currentUserId,
            { $pull: { blockedUsers: targetUserId } },
            { new: true }
        )
            .populate("dogs")
            .populate("likes")
            .populate("dislikes")
            .populate("blockedUsers", "firstName lastName image")

        res.status(200).json({
            data: updatedUser,
            error: null,
            status: 200
        })
    } catch (e: any) {
        res.status(400).json({
            data: null,
            error: e.message,
            status: 400
        })
    }
})

router.get("/reports", authMiddleware, async (req, res) => {
    try {
        await requireModerator(req)

        const reports = await ReportModel.find()
            .sort({ createdAt: -1 })
            .populate("reporter", "firstName lastName email")
            .populate("targetUser", "firstName lastName email")
            .populate("reviewedBy", "firstName lastName email")
            .populate({
                path: "message",
                populate: {
                    path: "sender",
                    select: "firstName lastName email"
                }
            })

        res.status(200).json({
            data: reports,
            error: null,
            status: 200
        })
    } catch (e: any) {
        const statusCode = e.message === "Moderator access required" ? 403 : 400
        res.status(statusCode).json({
            data: null,
            error: e.message,
            status: statusCode
        })
    }
})

router.patch("/reports/:reportId", authMiddleware, async (req, res) => {
    try {
        const moderator = await requireModerator(req)
        const { status, adminNotes = "" } = req.body

        if (status && !ALLOWED_REPORT_STATUSES.has(String(status))) {
            throw new Error("Invalid report status")
        }

        const updatedReport = await ReportModel.findByIdAndUpdate(
            req.params.reportId,
            {
                ...(status ? { status: String(status) } : {}),
                adminNotes: typeof adminNotes === "string" ? adminNotes.trim() : "",
                reviewedAt: Date.now(),
                reviewedBy: moderator._id,
            },
            { new: true }
        )
            .populate("reporter", "firstName lastName email")
            .populate("targetUser", "firstName lastName email")
            .populate("reviewedBy", "firstName lastName email")
            .populate({
                path: "message",
                populate: {
                    path: "sender",
                    select: "firstName lastName email"
                }
            })

        if (!updatedReport) {
            throw new Error("Report not found")
        }

        res.status(200).json({
            data: updatedReport,
            error: null,
            status: 200
        })
    } catch (e: any) {
        const statusCode = e.message === "Moderator access required" ? 403 : 400
        res.status(statusCode).json({
            data: null,
            error: e.message,
            status: statusCode
        })
    }
})
  

router.post("/register", async (req, res) => {
    try {
        const email = typeof req.body?.email === "string" ? req.body.email.trim() : ""
        if (email) {
            const existing = await UserModel.findOne({ email: emailExactMatch(email) })
            if (existing) {
                return res.status(409).json({
                    data: null,
                    error: "email_already_exists",
                    status: 409
                })
            }
        }

        // Only registration fields — likes, dogs, blockedUsers etc. can't be injected.
        const newUser = await UserModel.create({
            firstName: req.body?.firstName,
            lastName: req.body?.lastName,
            email,
            password: req.body?.password,
            tel: req.body?.tel,
            image: typeof req.body?.image === "string" ? req.body.image : "",
            experience: typeof req.body?.experience === "string" ? req.body.experience.trim() : "",
            aboutYou: typeof req.body?.aboutYou === "string" ? req.body.aboutYou.trim() : "",
        })
         res.status(201).json({
            data: newUser,
            error: null,
            status: 201
        })
    } 
    catch (e: any) {
        if (e?.code === 11000 && /email/i.test(String(e?.message || ""))) {
            return res.status(409).json({
                data: null,
                error: "email_already_exists",
                status: 409
            })
        }
         res.status(400).json({
            data: null,
            error: e.message,
            status: 400
        })
    }
})

router.get("/me", authMiddleware, async (req, res) => {
    
    try {
        
        const userId = (req as any).user._id
        const user = await UserModel.findById(userId)
            .populate("dogs")
            .populate("likes")
            .populate("dislikes")
            .populate("blockedUsers", "firstName lastName image")
        const data = user ? { ...user.toObject(), isAdmin: isAdminEmail(user.email) } : null
        res.status(200).json({
            data,
            status: 200,
            error: null
        })
    }
    catch (e: any) {
        res.status(500).json({
            error: e.message,
            status: 500,
            data: null
        })
    }
})

router.post("/contact", authMiddleware, async (req, res) => {
    try {
        const currentUser = await getCurrentUser(req)
        const message = typeof req.body?.message === "string" ? req.body.message.trim() : ""

        if (message.length < 3) {
            throw new Error("Message is too short")
        }

        const contactRecord = await ContactMessageModel.create({
            user: currentUser._id,
            userEmail: currentUser.email,
            userName: `${currentUser.firstName} ${currentUser.lastName}`.trim(),
            message,
        })

        const hasSmtp =
            process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS

        if (hasSmtp) {
            try {
                await sendContactEmail({
                    userId: String(currentUser._id),
                    userEmail: currentUser.email,
                    userName: `${currentUser.firstName} ${currentUser.lastName}`.trim(),
                    message,
                })
                contactRecord.emailSent = true
                await contactRecord.save()
            } catch (emailError) {
                console.error("Failed to send contact email:", emailError)
            }
        }

        res.status(200).json({
            data: { sent: true, emailSent: contactRecord.emailSent },
            error: null,
            status: 200,
        })
    } catch (e: any) {
        res.status(400).json({
            data: null,
            error: e.message,
            status: 400,
        })
    }
})

router.delete("/me", authMiddleware, async (req, res) => {
    try {
        const userId = (req as any).user._id
        const user = await UserModel.findById(userId)

        if (!user) {
            throw new Error("User not found")
        }

        const dogIds = user.dogs || []

        await DogModel.deleteMany({ owner: userId })
        await OwnedDogModel.deleteMany({ owner: userId })
        await LostFoundModel.deleteMany({ reporter: userId })
        await MessageModel.deleteMany({
            $or: [{ sender: userId }, { recepient: userId }],
        })
        await ReportModel.deleteMany({
            $or: [{ reporter: userId }, { targetUser: userId }],
        })
        await UserModel.updateMany(
            { blockedUsers: userId },
            { $pull: { blockedUsers: userId } }
        )

        if (dogIds.length > 0) {
            await UserModel.updateMany(
                {},
                { $pull: { likes: { $in: dogIds }, dislikes: { $in: dogIds } } }
            )
        }

        await UserModel.findByIdAndDelete(userId)

        res.status(200).json({
            data: { deleted: true },
            error: null,
            status: 200,
        })
    } catch (e: any) {
        res.status(400).json({
            data: null,
            error: e.message,
            status: 400,
        })
    }
})

export default router