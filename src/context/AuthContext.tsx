import React, { useEffect, useState } from "react"
import { getStoredString, removeStoredData, storeString } from '../utils/storage';
import axios from "axios"
import { getApiBaseUrl } from "@/constants/Network"

/** מקסימום זמן המתנה לתשובת השרת — בלי זה הבקשה יכולה להיתקע ללא סוף */
const HTTP_TIMEOUT_MS = 20000

export interface User {
    _id: string
    firstName: string
    lastName: string
    email: string
    password: string
    tel: number
    experience: string
    aboutYou: string
    likes?: any[]
    dislikes?: any[]
    blockedUsers?: any[]
    isAdmin?: boolean
}

export interface RegisterForm {
    firstName:string
    lastName:string
    password:string
    email:string
    tel:string
    experience?: string
    aboutYou?: string
}

/** תוצאת login/register — בלי throw כדי שלא יופיע שגיאת מסך אדום ב-LogBox */
export type AuthActionResult = { ok: true } | { ok: false; error: unknown }

export interface IAuthContext {
    loading: boolean
    setUser: (user: User | undefined | null) => void
    error: unknown
    token: string | undefined
    user: User | undefined | null,
    setLoading: (loading: boolean) => void
    login: (email: string, password: string) => Promise<AuthActionResult>
    register: (registerForm: RegisterForm) => Promise<AuthActionResult>
    logout: () => Promise<void>
}

const AuthContext = React.createContext<IAuthContext | null>(null)

export function AuthContextProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | undefined | null>(undefined)
    const [error, setError] = useState<unknown>(undefined)
    const [token, setToken] = useState<string | undefined>()
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchToken = async () => {
            try {
                const token = await getStoredString("token")
                if (token) {
                    setToken(token)
                } else {
                    setLoading(false)
                    setUser(null)
                }
            } catch (e: any) {
                setError(e)
            }
        }
        fetchToken()
    }, [])

    useEffect(() => {
        const fetchUser = async () => {
            try {
                if (token) {
                    console.log("fetching..")
                    const response = await axios.get(`${getApiBaseUrl()}/api/users/me`, {
                        timeout: HTTP_TIMEOUT_MS,
                        headers: {
                            'Content-Type': "application/json",
                            'Authorization': `Bearer ${token}`,
                        },
                    })

                    // בדוק ש-response.data ו-response.data.data קיימים לפני הגישה אליהם
                    if (response.data && response.data.data && response.data.data._id) {
                        setUser(response.data.data)
                    } else {
                        console.error("Unexpected response structure", response.data)
                        setError("Failed to fetch user data")
                    }
                }
            } catch (e: any) {
                console.log(e.response?.data || e.message)
                setError(e)
                if (e?.response?.status === 401) {
                    // Stored token is invalid/expired (e.g. server rotated its signing secret) — drop it
                    // so the app treats this as logged-out instead of hanging with user left undefined.
                    await removeStoredData("token")
                    setToken(undefined)
                    setUser(null)
                }
            } finally {
                setLoading(false)
            }
        }
        if (token) {
            fetchUser()
        }
    }, [token])

    const login = async (email: string, password: string): Promise<AuthActionResult> => {
        try {
            setLoading(true)
            setError(undefined)
            const response = await axios.post(`${getApiBaseUrl()}/api/users/login`, {
                email,
                password,
            }, { timeout: HTTP_TIMEOUT_MS })
            const idToken = response.data.data.access_token
            await storeString("token", idToken)
            setToken(idToken)
            return { ok: true }
        } catch (e: unknown) {
            setError(e)
            return { ok: false, error: e }
        } finally {
            setLoading(false)
        }
    }

    const register = async (registerForm: RegisterForm): Promise<AuthActionResult> => {
        try {
            setLoading(true)
            setError(undefined)
            await axios.post(`${getApiBaseUrl()}/api/users/register`, registerForm, { timeout: HTTP_TIMEOUT_MS })
            return { ok: true }
        } catch (e: unknown) {
            setError(e)
            return { ok: false, error: e }
        } finally {
            setLoading(false)
        }
    }

    const logout = async () => {
        await removeStoredData("token")
        setToken(undefined)
        setUser(null)
        setLoading(false)
        setError(undefined)
    }

    return (
        <AuthContext.Provider value={{
            setUser,
            login,
            register,
            loading,
            setLoading,
            user,
            token,
            logout,
            error
        }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => {
    const context = React.useContext(AuthContext)
    if (!context) {
        throw new Error("Auth context not provided in AuthContextProvider")
    }
    return context
}
