import express from "express"
import OwnedDogModel from "../models/ownedDog.model"
import { authMiddleware } from "../middleware/auth.middleware"

const router = express.Router()

router.get("/my-dogs", authMiddleware, async (req, res) => {
    try {
        const ownerId = (req as any).user._id
        const dogs = await OwnedDogModel.find({ owner: ownerId }).sort({ updatedAt: -1 })
        res.status(200).json({ data: dogs, error: null, status: 200 })
    } catch (e: any) {
        res.status(400).json({ data: null, error: e.message, status: 400 })
    }
})

router.post("/dog", authMiddleware, async (req, res) => {
    try {
        const ownerId = (req as any).user._id
        const dog = await OwnedDogModel.create({ ...req.body, owner: ownerId })
        res.status(201).json({ data: dog, error: null, status: 201 })
    } catch (e: any) {
        res.status(400).json({ data: null, error: e.message, status: 400 })
    }
})

router.put("/dog/:dogId", authMiddleware, async (req, res) => {
    try {
        const ownerId = (req as any).user._id
        const dog = await OwnedDogModel.findOneAndUpdate(
            { _id: req.params.dogId, owner: ownerId },
            { ...req.body, updatedAt: new Date() },
            { new: true }
        )
        if (!dog) throw new Error("Dog not found")
        res.status(200).json({ data: dog, error: null, status: 200 })
    } catch (e: any) {
        res.status(400).json({ data: null, error: e.message, status: 400 })
    }
})

router.delete("/dog/:dogId", authMiddleware, async (req, res) => {
    try {
        const ownerId = (req as any).user._id
        const dog = await OwnedDogModel.findOneAndDelete({ _id: req.params.dogId, owner: ownerId })
        if (!dog) throw new Error("Dog not found")
        res.status(200).json({ data: { deleted: true }, error: null, status: 200 })
    } catch (e: any) {
        res.status(400).json({ data: null, error: e.message, status: 400 })
    }
})

router.post("/dog/:dogId/vaccination", authMiddleware, async (req, res) => {
    try {
        const ownerId = (req as any).user._id
        const { name, date, notes } = req.body
        const parsedDate = date ? new Date(date) : null
        if (!parsedDate || Number.isNaN(parsedDate.getTime())) {
            throw new Error("Invalid vaccination date")
        }
        const dog = await OwnedDogModel.findOneAndUpdate(
            { _id: req.params.dogId, owner: ownerId },
            { $push: { vaccinations: { name, date: parsedDate, notes: notes || "" } }, updatedAt: new Date() },
            { new: true }
        )
        if (!dog) throw new Error("Dog not found")
        res.status(200).json({ data: dog, error: null, status: 200 })
    } catch (e: any) {
        res.status(400).json({ data: null, error: e.message, status: 400 })
    }
})

router.delete("/dog/:dogId/vaccination/:vaccinationId", authMiddleware, async (req, res) => {
    try {
        const ownerId = (req as any).user._id
        const dog = await OwnedDogModel.findOneAndUpdate(
            { _id: req.params.dogId, owner: ownerId },
            { $pull: { vaccinations: { _id: req.params.vaccinationId } }, updatedAt: new Date() },
            { new: true }
        )
        if (!dog) throw new Error("Dog not found")
        res.status(200).json({ data: dog, error: null, status: 200 })
    } catch (e: any) {
        res.status(400).json({ data: null, error: e.message, status: 400 })
    }
})

router.post("/dog/:dogId/document", authMiddleware, async (req, res) => {
    try {
        const ownerId = (req as any).user._id
        const { title, fileUrl, category } = req.body
        const dog = await OwnedDogModel.findOneAndUpdate(
            { _id: req.params.dogId, owner: ownerId },
            {
                $push: {
                    documents: {
                        title,
                        fileUrl,
                        category: category || "other",
                    },
                },
                updatedAt: new Date(),
            },
            { new: true }
        )
        if (!dog) throw new Error("Dog not found")
        res.status(200).json({ data: dog, error: null, status: 200 })
    } catch (e: any) {
        res.status(400).json({ data: null, error: e.message, status: 400 })
    }
})

router.delete("/dog/:dogId/document/:documentId", authMiddleware, async (req, res) => {
    try {
        const ownerId = (req as any).user._id
        const dog = await OwnedDogModel.findOneAndUpdate(
            { _id: req.params.dogId, owner: ownerId },
            { $pull: { documents: { _id: req.params.documentId } }, updatedAt: new Date() },
            { new: true }
        )
        if (!dog) throw new Error("Dog not found")
        res.status(200).json({ data: dog, error: null, status: 200 })
    } catch (e: any) {
        res.status(400).json({ data: null, error: e.message, status: 400 })
    }
})

export default router
