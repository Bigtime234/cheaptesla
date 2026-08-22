"use server"
import { signIn,signOut } from '@/server/auth'


export const Login = async (callbackUrl?: string) => {
    await signIn("google",{redirectTo: callbackUrl || "/"})

}
export const Logout = async () => {
    await signOut({ redirectTo: "/" })

}