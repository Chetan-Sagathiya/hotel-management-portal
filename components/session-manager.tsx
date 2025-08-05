"use client"

import { useEffect, useState } from "react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { AlertTriangle, RefreshCw } from "lucide-react"

interface SessionManagerProps {
  onSessionExpired: () => void
}

export function SessionManager({ onSessionExpired }: SessionManagerProps) {
  const [sessionWarning, setSessionWarning] = useState(false)
  const [timeLeft, setTimeLeft] = useState(0)

  useEffect(() => {
    // Check session expiry every minute
    const checkSession = () => {
      const authData = localStorage.getItem("hotel_auth")
      if (authData) {
        try {
          const parsedAuth = JSON.parse(authData)
          const loginTime = new Date(parsedAuth.loginTime)
          const now = new Date()
          const sessionDuration = 8 * 60 * 60 * 1000 // 8 hours in milliseconds
          const timeElapsed = now.getTime() - loginTime.getTime()
          const remaining = sessionDuration - timeElapsed

          if (remaining <= 15 * 60 * 1000 && remaining > 0) {
            // Show warning 15 minutes before expiry
            setSessionWarning(true)
            setTimeLeft(Math.floor(remaining / 1000 / 60)) // minutes
          } else if (remaining <= 0) {
            // Session expired
            onSessionExpired()
          }
        } catch (error) {
          console.error("Session check error:", error)
        }
      }
    }

    const interval = setInterval(checkSession, 60000) // Check every minute
    checkSession() // Initial check

    return () => clearInterval(interval)
  }, [onSessionExpired])

  const extendSession = async () => {
    try {
      const authData = localStorage.getItem("hotel_auth")
      if (authData) {
        const parsedAuth = JSON.parse(authData)

        // Update login time to extend session
        const updatedAuth = {
          ...parsedAuth,
          loginTime: new Date().toISOString(),
        }

        localStorage.setItem("hotel_auth", JSON.stringify(updatedAuth))
        setSessionWarning(false)
        setTimeLeft(0)
      }
    } catch (error) {
      console.error("Session extension error:", error)
    }
  }

  if (!sessionWarning) return null

  return (
    <div className="fixed top-4 right-4 z-50 w-96">
      <Alert className="border-amber-800 bg-amber-950/90 backdrop-blur-sm">
        <AlertTriangle className="h-4 w-4 text-amber-400" />
        <AlertDescription className="text-amber-200">
          <div className="space-y-3">
            <p className="font-medium">Session Expiring Soon</p>
            <p className="text-sm">Your session will expire in {timeLeft} minutes. Would you like to extend it?</p>
            <div className="flex gap-2">
              <Button size="sm" onClick={extendSession} className="bg-amber-600 hover:bg-amber-700 text-white">
                <RefreshCw className="h-3 w-3 mr-1" />
                Extend Session
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setSessionWarning(false)}
                className="text-amber-200 hover:text-white hover:bg-amber-800"
              >
                Dismiss
              </Button>
            </div>
          </div>
        </AlertDescription>
      </Alert>
    </div>
  )
}
