import express from "express"
import LostFoundModel from "../models/lostFound.model"
import { authMiddleware } from "../middleware/auth.middleware"
import { assertValidPhoneNumber } from "../utils/phoneValidation"

const router = express.Router()

router.get("/", async (req, res) => {
    try {
        const { type, size, minAge, maxAge, status } = req.query
        const filter: Record<string, unknown> = {}

        if (type === "lost" || type === "found") filter.type = type
        if (size === "small" || size === "medium" || size === "large") filter.size = size
        if (status === "active" || status === "resolved") filter.status = status
        else filter.status = "active"

        if (minAge != null && minAge !== "") {
            filter.age = { ...(filter.age as object), $gte: Number(minAge) }
        }
        if (maxAge != null && maxAge !== "") {
            filter.age = { ...(filter.age as object), $lte: Number(maxAge) }
        }

        const posts = await LostFoundModel.find(filter)
            .populate("reporter", "firstName lastName")
            .sort({ createdAt: -1 })

        res.status(200).json({ data: posts, error: null, status: 200 })
    } catch (e: any) {
        res.status(400).json({ data: null, error: e.message, status: 400 })
    }
})

router.get("/mine", authMiddleware, async (req, res) => {
    try {
        const reporterId = (req as any).user._id
        const posts = await LostFoundModel.find({ reporter: reporterId }).sort({ createdAt: -1 })
        res.status(200).json({ data: posts, error: null, status: 200 })
    } catch (e: any) {
        res.status(400).json({ data: null, error: e.message, status: 400 })
    }
})

router.post("/", authMiddleware, async (req, res) => {
    try {
        const reporterId = (req as any).user._id
        assertValidPhoneNumber(req.body?.contactTel)
        const post = await LostFoundModel.create({ ...req.body, reporter: reporterId })
        res.status(201).json({ data: post, error: null, status: 201 })
    } catch (e: any) {
        res.status(400).json({ data: null, error: e.message, status: 400 })
    }
})

router.get("/:postId", async (req, res) => {
    try {
        const post = await LostFoundModel.findById(req.params.postId).populate(
            "reporter",
            "firstName lastName"
        )
        if (!post) throw new Error("Post not found")
        res.status(200).json({ data: post, error: null, status: 200 })
    } catch (e: any) {
        res.status(404).json({ data: null, error: e.message, status: 404 })
    }
})

router.patch("/:postId/resolve", authMiddleware, async (req, res) => {
    try {
        const reporterId = (req as any).user._id
        const post = await LostFoundModel.findOneAndUpdate(
            { _id: req.params.postId, reporter: reporterId },
            { status: "resolved" },
            { new: true }
        )
        if (!post) throw new Error("Post not found")
        res.status(200).json({ data: post, error: null, status: 200 })
    } catch (e: any) {
        res.status(400).json({ data: null, error: e.message, status: 400 })
    }
})

router.delete("/:postId", authMiddleware, async (req, res) => {
    try {
        const reporterId = (req as any).user._id
        const post = await LostFoundModel.findOneAndDelete({
            _id: req.params.postId,
            reporter: reporterId,
        })
        if (!post) throw new Error("Post not found")
        res.status(200).json({ data: { deleted: true }, error: null, status: 200 })
    } catch (e: any) {
        res.status(400).json({ data: null, error: e.message, status: 400 })
    }
})

export default router
