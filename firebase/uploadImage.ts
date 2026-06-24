import { getDownloadURL, ref, uploadBytes } from "firebase/storage";

import { storage } from "./index";

export async function uploadImage(bytes: Blob, path: string) {
    const imageRef = ref(storage, `images/${path}`)
    await uploadBytes(imageRef, bytes)
    return getDownloadURL(imageRef)
}
