"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Hotel, Eye, EyeOff, User, Lock, AlertCircle, Loader2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ClientOnly } from "@/components/client-only"

// Loading skeleton for the login form
function LoginFormSkeleton() {
  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        {/* Header Skeleton */}
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 shadow-lg animate-pulse">
              <Hotel className="h-8 w-8 text-white" />
            </div>
          </div>
          <div className="h-8 bg-gray-800 rounded animate-pulse mb-2"></div>
          <div className="h-4 bg-gray-800 rounded animate-pulse w-3/4 mx-auto"></div>
        </div>

        {/* Form Skeleton */}
        <Card className="border-gray-800 bg-gray-900 shadow-2xl">
          <CardHeader className="space-y-1 pb-6">
            <div className="h-6 bg-gray-800 rounded animate-pulse mb-2"></div>
            <div className="h-4 bg-gray-800 rounded animate-pulse w-2/3 mx-auto"></div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Username Field Skeleton */}
            <div className="space-y-2">
              <div className="h-4 bg-gray-800 rounded animate-pulse w-20"></div>
              <div className="h-10 bg-gray-800 rounded animate-pulse"></div>
            </div>

            {/* Password Field Skeleton */}
            <div className="space-y-2">
              <div className="h-4 bg-gray-800 rounded animate-pulse w-20"></div>
              <div className="h-10 bg-gray-800 rounded animate-pulse"></div>
            </div>

            {/* Remember Me Skeleton */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="h-4 w-4 bg-gray-800 rounded animate-pulse"></div>
                <div className="h-4 bg-gray-800 rounded animate-pulse w-20"></div>
              </div>
              <div className="h-4 bg-gray-800 rounded animate-pulse w-24"></div>
            </div>

            {/* Submit Button Skeleton */}
            <div className="h-12 bg-gray-800 rounded animate-pulse"></div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function LoginForm() {
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  })
  const [rememberMe, setRememberMe] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
    // Clear error when user starts typing
    if (error) setError("")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    // Basic validation
    if (!formData.username.trim()) {
      setError("Please enter your username")
      setIsLoading(false)
      return
    }

    if (!formData.password) {
      setError("Please enter your password")
      setIsLoading(false)
      return
    }

    try {
      // Get environment variable or use default
      const environment = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"
      const apiUrl = `${environment}/api/login/`

      // Make API call to your login endpoint
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          // Note: CSRF token will be handled automatically with credentials: "include"
        },
        body: JSON.stringify({
          username: formData.username.trim(),
          password: formData.password,
        }),
      })

      if (response.ok) {
        const result = await response.json()

        // Set authentication data in localStorage
        const authData = {
          name: result.user?.name || result.user?.first_name + " " + result.user?.last_name || formData.username,
          email: result.user?.email || `${formData.username}@hotel.com`,
          initials: result.user?.initials || formData.username.substring(0, 2).toUpperCase(),
          username: formData.username,
          userId: result.user?.id,
          token: result.token, // If your API returns a token
          loginTime: new Date().toISOString(),
          rememberMe: rememberMe,
        }

        localStorage.setItem("hotel_auth", JSON.stringify(authData))

        // Show success message briefly before redirect
        setError("")

        // Successful login - redirect to dashboard
        router.push("/")
      } else {
        // Handle error response
        let errorMessage = "Login failed. Please check your credentials."

        try {
          const errorResult = await response.json()
          errorMessage = errorResult.message || errorResult.error || errorResult.detail || errorMessage

          // Handle specific error cases
          if (response.status === 401) {
            errorMessage = "Invalid username or password"
          } else if (response.status === 403) {
            errorMessage = "Access denied. Please contact administrator."
          } else if (response.status === 429) {
            errorMessage = "Too many login attempts. Please try again later."
          }
        } catch {
          // If response is not JSON, use status-based message
          if (response.status === 401) {
            errorMessage = "Invalid username or password"
          } else if (response.status >= 500) {
            errorMessage = "Server error. Please try again later."
          }
        }

        setError(errorMessage)
      }
    } catch (error) {
      console.error("Login error:", error)

      // Handle network errors
      if (error instanceof TypeError && error.message.includes("fetch")) {
        setError(
          "Unable to connect to the server. Please check if the backend is running and CORS is properly configured.",
        )
      } else {
        setError("Network error occurred during login. Please try again.")
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 shadow-lg">
              <Hotel className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white">Welcome Back</h1>
          <p className="text-gray-400 mt-2">Sign in to your Hotel Management Portal</p>
        </div>

        {/* Login Form */}
        <Card className="border-gray-800 bg-gray-900 shadow-2xl">
          <CardHeader className="space-y-1 pb-6">
            <CardTitle className="text-2xl text-white text-center">Sign In</CardTitle>
            <CardDescription className="text-center">Enter your credentials to access the dashboard</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6" suppressHydrationWarning>
              {/* Error Alert */}
              {error && (
                <Alert className="border-red-900 bg-red-950/30">
                  <AlertCircle className="h-4 w-4 text-red-400" />
                  <AlertDescription className="text-red-400">{error}</AlertDescription>
                </Alert>
              )}

              {/* Username Field */}
              <div className="space-y-2">
                <Label htmlFor="username" className="text-gray-300 font-medium">
                  Username
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="username"
                    name="username"
                    type="text"
                    placeholder="Enter your username"
                    value={formData.username}
                    onChange={handleInputChange}
                    className="pl-10 bg-gray-800 border-gray-700 text-white placeholder:text-gray-400 focus:border-blue-500 focus:ring-blue-500"
                    required
                    disabled={isLoading}
                    suppressHydrationWarning
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="space-y-2">
                <Label htmlFor="password" className="text-gray-300 font-medium">
                  Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleInputChange}
                    className="pl-10 pr-10 bg-gray-800 border-gray-700 text-white placeholder:text-gray-400 focus:border-blue-500 focus:ring-blue-500"
                    required
                    disabled={isLoading}
                    suppressHydrationWarning
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 text-gray-400 hover:text-white"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={isLoading}
                    suppressHydrationWarning
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="remember"
                    checked={rememberMe}
                    onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                    className="border-gray-600 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
                    disabled={isLoading}
                    suppressHydrationWarning
                  />
                  <Label htmlFor="remember" className="text-sm text-gray-300 cursor-pointer">
                    Remember me
                  </Label>
                </div>
                <Link href="/" className="text-sm text-blue-400 hover:text-blue-300 transition-colors">
                  Forgot password?
                </Link>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold py-3 text-lg shadow-lg transition-all duration-200"
                disabled={isLoading}
                suppressHydrationWarning
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Sign In"
                )}
              </Button>
            </form>

            {/* Sign Up Link */}
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-400">
                Don't have an account?{" "}
                <Link href="/" className="text-blue-400 hover:text-blue-300 font-medium transition-colors">
                  Create one here
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>

      
        {/* Footer */}
        <div className="text-center space-y-4">
          <p className="text-xs text-gray-500">
            By signing in, you agree to our{" "}
            <Link href="/terms" className="text-blue-400 hover:text-blue-300 transition-colors">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="text-blue-400 hover:text-blue-300 transition-colors">
              Privacy Policy
            </Link>
          </p>

          {/* Additional Features */}
          <div className="flex justify-center space-x-6 text-xs text-gray-500">
            <Link href="/help" className="hover:text-gray-300 transition-colors">
              Help Center
            </Link>
            <Link href="/contact" className="hover:text-gray-300 transition-colors">
              Contact Support
            </Link>
            <Link href="/status" className="hover:text-gray-300 transition-colors">
              System Status
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <ClientOnly fallback={<LoginFormSkeleton />}>
      <LoginForm />
    </ClientOnly>
  )
}
