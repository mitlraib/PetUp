import { getApiBaseUrl } from "@/constants/Network"
import axios from "axios"
import React, { useEffect, useState } from "react"
import { useAuth } from "@/src/context/AuthContext"




const DogContext = React.createContext(null)

export const DogContextProvider = ({ children }) => {
    
    const [dogs, setDogs] = useState([])
    const { user } = useAuth()

    useEffect(() => {
        if (!user?._id) {
            setDogs([])
            return
        }

        let cancelled = false
        const fetchDogs = async () => {
          try {
            const response = await axios.get(`${getApiBaseUrl()}/api/dog/dogs`, { timeout: 20000 })
            if (!cancelled) setDogs(Array.isArray(response.data?.data) ? response.data.data : [])
        } catch (error) {
          if (cancelled) return
          const base = getApiBaseUrl()
          console.error(
            '[DogContext] Network Error — הטלפון לא מגיע לשרת.',
            '\n  URL:', `${base}/api/dog/dogs`,
            '\n  1) טרמינל נפרד: npm run server (שרת Express על פורט 5000)',
            '\n  2) Windows: הרצה כמנהל — npm run api:firewall',
            '\n  3) בדיקה בדפדפן בטלפון: ', `${base}/api/health`,
            '\n  4) אמולטור Android: האפליקציה אמורה להשתמש ב-10.0.2.2 אוטומטית',
            '\n  5) iOS: הגדרות › פרטיות › רשת מקומית › Expo Go — לאפשר',
            '\n',
            error?.message
          )
          }
        }
        fetchDogs()
        return () => {
          cancelled = true
        }
      }, [user])

    return <DogContext.Provider value={{ dogs,setDogs }}>
        {children}
    </DogContext.Provider>
}

export const useDogs = () => {
    const context = React.useContext(DogContext)
    if (!context) {
        throw new Error("Dog context not under DogContextProvider")
    }
    return context
}
