"use client"

import { Session } from "next-auth"
import { Logout } from "@/lib/actions/authgoogle"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import Image from "next/image"
import { LogOut, Settings, TruckIcon } from "lucide-react"
import { useRouter } from "next/navigation"

export const UserButton = ({
  user,
  onAction,
}: Session & { onAction?: () => void }) => {
  const router = useRouter()

  if (!user) return null

  const go = (path: string) => {
    router.push(path)
    onAction?.()
  }

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button
          aria-label="Account menu"
          className="group relative w-10 h-10 bg-black border-2 border-black overflow-hidden flex items-center justify-center transition-transform duration-200 hover:-translate-y-0.5 data-[state=open]:bg-white"
        >
          {user.image ? (
            <Image src={user.image} alt={user.name ?? "User"} fill className="object-cover" />
          ) : (
            <span className="font-black text-sm text-white group-data-[state=open]:text-black">
              {user.name?.charAt(0).toUpperCase()}
            </span>
          )}
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        className="w-72 p-0 bg-white rounded-none border-2 border-black shadow-[6px_6px_0_0_rgba(0,0,0,1)]"
        align="end"
        sideOffset={10}
      >
        {/* Profile header — black block */}
        <div className="flex items-center gap-4 bg-black p-5">
          <div className="relative w-14 h-14 shrink-0 border-2 border-white overflow-hidden">
            {user.image ? (
              <Image src={user.image} alt={user.name ?? "User"} fill className="object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-white/10">
                <span className="font-black text-xl text-white">
                  {user.name?.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-white/40 font-bold uppercase tracking-[0.3em] text-[0.55rem] mb-1">
              Signed In As
            </p>
            <p className="text-white font-black uppercase tracking-tight text-sm truncate">
              {user.name}
            </p>
            <p className="text-white/50 font-medium text-xs truncate">
              {user.email}
            </p>
          </div>
        </div>

        {/* Menu items */}
        <div className="p-2">
          <DropdownMenuItem
            onClick={() => go("/dashboard/orders")}
            className="group flex items-center gap-3 px-3 py-3 font-bold uppercase tracking-[0.15em] cursor-pointer text-black rounded-none hover:bg-black hover:text-white transition-colors duration-200"
            style={{ fontSize: "0.65rem" }}
          >
            <TruckIcon
              size={14}
              className="group-hover:translate-x-1 transition-transform duration-300"
            />
            My Orders
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={() => go("/dashboard/settings")}
            className="group flex items-center gap-3 px-3 py-3 font-bold uppercase tracking-[0.15em] cursor-pointer text-black rounded-none hover:bg-black hover:text-white transition-colors duration-200"
            style={{ fontSize: "0.65rem" }}
          >
            <Settings
              size={14}
              className="group-hover:rotate-180 transition-transform duration-300"
            />
            Settings
          </DropdownMenuItem>

          <DropdownMenuSeparator className="bg-black/10 my-1" />

          <DropdownMenuItem
            onClick={() => {
              Logout()
              onAction?.()
            }}
            className="group flex items-center gap-3 px-3 py-3 font-bold uppercase tracking-[0.15em] cursor-pointer text-black rounded-none hover:bg-black hover:text-white transition-colors duration-200"
            style={{ fontSize: "0.65rem" }}
          >
            <LogOut
              size={14}
              className="group-hover:scale-75 transition-transform duration-300"
            />
            Sign Out
          </DropdownMenuItem>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}