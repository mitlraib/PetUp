import { ServerIP } from "@/constants/Network"
import axios from "axios"
import React, { useEffect, useState } from "react"




const DogContext = React.createContext(null)

export const DogContextProvider = ({ children }) => {
    
    const [dogs, setDogs] = useState([])
    useEffect(() => {
        const fetchDogs = async () => {
          try {
            const response = await axios.get(`http://${ServerIP}:5000/api/dog/dogs`)
            setDogs(response.data.data)
        } catch (error) {
          console.error(error)
          }
        }
        fetchDogs()
      }, [])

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