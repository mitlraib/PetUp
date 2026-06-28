import express from 'express'
import DogModel from '../models/dog.model'
import { encryptJWT } from '../utils'
import { authMiddleware } from '../middleware/auth.middleware'
import UserModel from '../models/user.model'

import { normalizeAssetUrl, toStoredAssetPath } from '../utils/assetUrl'

const router = express.Router()

function getApiPublicBaseUrl(req: express.Request): string {
    const forwardedProto = req.get('x-forwarded-proto')
    const proto = forwardedProto ? forwardedProto.split(',')[0].trim() : req.protocol
    const host = req.get('x-forwarded-host') || req.get('host')
    return `${proto}://${host}`
}

function withPublicImage<T extends { image?: string }>(item: T, baseUrl: string): T {
    if (!item?.image) return item
    return { ...item, image: normalizeAssetUrl(item.image, baseUrl) }
}


//defines a POST route for the /dog endpoint. 
//The callback function inside this block is executed asynchronously.
router.post('/dog',authMiddleware, async (req, res) => {
    try {
        console.log("Reached")
        const uid = (req as any).user._id
        const imagePath = toStoredAssetPath(req.body?.image)
        const newDog = await DogModel.create({
            ...req.body,
            image: imagePath || req.body.image,
            owner: uid
        })
        console.log(newDog)
        const user = await UserModel.findByIdAndUpdate(uid, { $push: { "dogs": newDog._id } })
        .populate("dogs").populate("likes")
        const baseUrl = getApiPublicBaseUrl(req)
        const publicDog = withPublicImage(
            typeof newDog.toObject === 'function' ? newDog.toObject() : newDog,
            baseUrl
        )
        res.status(201).json({
            data: { newDog: publicDog, newUser: user},
            error: null,
            status: 201
        })
        
    } catch (e: any) {
        console.log(e)
        res.status(400).json({
            data: null,
            error: e.message,
            status: 400
        })
    }
})

router.post("/like/:dogId", authMiddleware, async (req, res) => {
    try {
        console.log("Reached")
        const uid = (req as any).user._id
        const dogId = req.params.dogId
        const user = await UserModel.findByIdAndUpdate(
            uid,
            { $addToSet: { likes: dogId }, $pull: { dislikes: dogId } },
            { new: true }
        )
            .populate("dogs")
            .populate("likes")
            .populate("dislikes")
        res.status(201).json({
            data: {newUser: user},
            error: null,
            status: 201
        })
        
    } catch (e: any) {
        console.log(e)
        res.status(400).json({
            data: null,
            error: e.message,
            status: 400
        })
    }
})

router.post("/dislike/:dogId", authMiddleware, async (req, res) => {
    try {
        const uid = (req as any).user._id
        const dogId = req.params.dogId
        const user = await UserModel.findByIdAndUpdate(
            uid,
            { $addToSet: { "dislikes": dogId }, $pull: { "likes": dogId } },
            { new: true }
        )
            .populate("dogs")
            .populate("likes")
            .populate("dislikes")
        res.status(201).json({
            data: { newUser: user },
            error: null,
            status: 201
        })
    } catch (e: any) {
        console.log(e)
        res.status(400).json({
            data: null,
            error: e.message,
            status: 400
        })
    }
})
router.post("/unlike/:dogId", authMiddleware, async (req, res) => {
    try {
        const uid = (req as any).user._id
        const dogId = req.params.dogId
        const user = await UserModel.findByIdAndUpdate(
            uid,
            { $pull: { likes: dogId } },
            { new: true }
        )
            .populate("dogs")
            .populate("likes")
            .populate("dislikes")
        res.status(200).json({
            data: { newUser: user },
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

router.post("/undislike/:dogId", authMiddleware, async (req, res) => {
    try {
        const uid = (req as any).user._id
        const dogId = req.params.dogId
        const user = await UserModel.findByIdAndUpdate(
            uid,
            { $pull: { dislikes: dogId } },
            { new: true }
        )
            .populate("dogs")
            .populate("likes")
            .populate("dislikes")
        res.status(200).json({
            data: { newUser: user },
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

router.get("/dogs", async (req, res) => {
    
    try {
        const dogs = await DogModel.find()
        const baseUrl = getApiPublicBaseUrl(req)
        const data = dogs.map((dog) =>
            withPublicImage(
                typeof dog.toObject === 'function' ? dog.toObject() : dog,
                baseUrl
            )
        )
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

export default router