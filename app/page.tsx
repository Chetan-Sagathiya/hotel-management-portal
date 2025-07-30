"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Upload,
  BarChart3,
  FileText,
  DollarSign,
  CreditCard,
  Bed,
  Calendar,
  Hotel,
  Bell,
  Settings,
  LogOut,
  User,
  HelpCircle,
  FileSpreadsheet,
} from "lucide-react"
import { RevenueChart } from "@/components/revenue-chart"
import { RoomStatusChart } from "@/components/room-status-chart"
import { PaymentMethodChart } from "@/components/payment-method-chart"
import { MetricsCards } from "@/components/metrics-cards"
import { RecentReports } from "@/components/recent-reports"
import { FileUpload } from "@/components/file-upload"
import { HotelReports } from "@/components/yearly-report"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { useRouter } from "next/navigation"
import { SessionManager } from "@/components/session-manager"

// Mock authentication check - replace with your actual auth logic
const useAuth = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null)
  const [user, setUser] = useState<{ name: string; email: string; initials: string } | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check if user is logged in (check localStorage, cookies, or make API call)
    const checkAuth = async () => {
      try {
        const authData = localStorage.getItem("hotel_auth")
        if (authData) {
          const parsedAuth = JSON.parse(authData)

          // Optional: Verify token with backend
          if (parsedAuth.token) {
            try {
              const environment = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"
              const response = await fetch(`${environment}/api/verify-token/`, {
                method: "POST",
                mode: "cors",
                credentials: "include",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${parsedAuth.token}`,
                },
                body: JSON.stringify({ token: parsedAuth.token }),
              })

              if (response.ok) {
                const userData = await response.json()
                setIsAuthenticated(true)
                setUser({
                  name: userData.user?.name || parsedAuth.name || "User",
                  email: userData.user?.email || parsedAuth.email || "user@hotel.com",
                  initials: userData.user?.initials || parsedAuth.initials || "U",
                })
              } else {
                // Token is invalid, clear auth data
                localStorage.removeItem("hotel_auth")
                setIsAuthenticated(false)
              }
            } catch (error) {
              // If token verification fails, still allow login based on localStorage
              console.warn("Token verification failed, using localStorage auth:", error)
              setIsAuthenticated(true)
              setUser({
                name: parsedAuth.name || "User",
                email: parsedAuth.email || "user@hotel.com",
                initials: parsedAuth.initials || "U",
              })
            }
          } else {
            // No token, but auth data exists (fallback)
            setIsAuthenticated(true)
            setUser({
              name: parsedAuth.name || "User",
              email: parsedAuth.email || "user@hotel.com",
              initials: parsedAuth.initials || "U",
            })
          }
        } else {
          setIsAuthenticated(false)
        }
      } catch (error) {
        console.error("Auth check failed:", error)
        setIsAuthenticated(false)
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [])

  const logout = async () => {
    setIsLoading(true)
    try {
      // Optional: Call logout API
      const authData = localStorage.getItem("hotel_auth")
      if (authData) {
        const parsedAuth = JSON.parse(authData)
        if (parsedAuth.token) {
          const environment = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"
          await fetch(`${environment}/api/logout/`, {
            method: "POST",
            mode: "cors",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${parsedAuth.token}`,
            },
          })
        }
      }
    } catch (error) {
      console.error("Logout API call failed:", error)
    } finally {
      // Always clear local auth data
      localStorage.removeItem("hotel_auth")
      setIsAuthenticated(false)
      setUser(null)
      setIsLoading(false)
    }
  }

  return { isAuthenticated, user, logout, isLoading }
}

export default function HotelPortal() {
  const [activeTab, setActiveTab] = useState("dashboard")
  const [notifications] = useState(3)
  const { isAuthenticated, user, logout, isLoading } = useAuth()
  const router = useRouter()

  // Show loading while checking authentication
  if (isLoading || isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center space-y-6">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 shadow-lg mx-auto animate-pulse">
            <Hotel className="h-10 w-10 text-white" />
          </div>
          <div className="space-y-2">
            <p className="text-white text-xl font-semibold">Loading Hotel Portal...</p>
            <p className="text-gray-400 text-sm">Verifying your authentication</p>
          </div>
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        </div>
      </div>
    )
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    router.push("/login")
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center space-y-6">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 shadow-lg mx-auto">
            <Hotel className="h-10 w-10 text-white" />
          </div>
          <div className="space-y-2">
            <p className="text-white text-xl font-semibold">Redirecting to login...</p>
            <p className="text-gray-400 text-sm">Please wait while we redirect you</p>
          </div>
        </div>
      </div>
    )
  }

  const handleLogout = async () => {
    await logout()
    router.push("/login")
  }

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      {/* Top Header */}
      <header className="border-b border-gray-800 bg-gray-900 px-8 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 shadow-lg">
              <Hotel className="h-7 w-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Hotel Management Portal</h1>
            </div>
          </div>

          <div className="flex items-center gap-6">
            {/* User Status Badge */}
            <div className="hidden md:flex items-center gap-3 text-sm text-gray-400 bg-gray-800 px-4 py-2 rounded-lg border border-gray-700">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-green-400 font-medium">Online</span>
              </div>
              <div className="w-px h-4 bg-gray-600"></div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                {new Date().toLocaleDateString("en-US", {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                })}
              </div>
            </div>

            {/* Notifications */}
            <Button
              variant="ghost"
              size="sm"
              className="relative text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
            >
              <Bell className="h-5 w-5" />
              {notifications > 0 && (
                <Badge className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-600 text-xs p-0 flex items-center justify-center animate-pulse">
                  {notifications}
                </Badge>
              )}
            </Button>

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full hover:bg-gray-800 transition-colors">
                  <Avatar className="h-10 w-10 border-2 border-gray-700">
                    <AvatarImage src="/placeholder.svg?height=40&width=40" alt={user?.name} />
                    <AvatarFallback className="bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold">
                      {user?.initials}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-64 bg-gray-900 border-gray-800 shadow-xl" align="end" forceMount>
                <DropdownMenuLabel className="font-normal p-4">
                  <div className="flex flex-col space-y-2">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src="/placeholder.svg?height=40&width=40" alt={user?.name} />
                        <AvatarFallback className="bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold">
                          {user?.initials}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium leading-none text-white">{user?.name}</p>
                        <p className="text-xs leading-none text-gray-400 mt-1">{user?.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-green-400 bg-green-900/20 px-2 py-1 rounded">
                      <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
                      Active Session
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-gray-800" />
                <DropdownMenuItem className="text-gray-300 hover:text-white hover:bg-gray-800 cursor-pointer p-3">
                  <User className="mr-3 h-4 w-4" />
                  <span>Profile Settings</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="text-gray-300 hover:text-white hover:bg-gray-800 cursor-pointer p-3">
                  <Settings className="mr-3 h-4 w-4" />
                  <span>Account Settings</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="text-gray-300 hover:text-white hover:bg-gray-800 cursor-pointer p-3">
                  <HelpCircle className="mr-3 h-4 w-4" />
                  <span>Help & Support</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-gray-800" />
                <DropdownMenuItem
                  className="text-red-400 hover:text-red-300 hover:bg-red-900/20 cursor-pointer p-3 font-medium"
                  onClick={handleLogout}
                >
                  <LogOut className="mr-3 h-4 w-4" />
                  <span>Sign Out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-8 pt-12">
        <div className="max-w-7xl mx-auto">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-12">
            {/* Navigation Container */}
            <div className="flex justify-center mb-12">
              <div className="w-full max-w-7xl bg-gray-900 p-6 rounded-2xl shadow-2xl border border-gray-700">
                <TabsList className="grid grid-cols-7 bg-transparent gap-3 p-0 w-full h-auto">
                  {/* Dashboard Button */}
                  <TabsTrigger
                    value="dashboard"
                    className="bg-gray-800 hover:bg-gray-700 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-lg rounded-lg transition-all duration-300 text-gray-300 hover:text-white group h-auto p-3"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <div className="p-2 rounded-md bg-gray-700/50 group-data-[state=active]:bg-white/20 transition-colors">
                        <BarChart3 className="h-4 w-4" />
                      </div>
                      <span className="text-xs font-medium">Dashboard</span>
                    </div>
                  </TabsTrigger>

                  {/* Upload Button */}
                  <TabsTrigger
                    value="upload"
                    className="bg-gray-800 hover:bg-gray-700 data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-600 data-[state=active]:to-emerald-600 data-[state=active]:text-white data-[state=active]:shadow-lg rounded-lg transition-all duration-300 text-gray-300 hover:text-white group h-auto p-3"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <div className="p-2 rounded-md bg-gray-700/50 group-data-[state=active]:bg-white/20 transition-colors">
                        <Upload className="h-4 w-4" />
                      </div>
                      <span className="text-xs font-medium">Upload</span>
                    </div>
                  </TabsTrigger>

                  {/* Yearly Report Button */}
                  <TabsTrigger
                    value="yearly-report"
                    className="bg-gray-800 hover:bg-gray-700 data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-600 data-[state=active]:to-teal-600 data-[state=active]:text-white data-[state=active]:shadow-lg rounded-lg transition-all duration-300 text-gray-300 hover:text-white group h-auto p-3"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <div className="p-2 rounded-md bg-gray-700/50 group-data-[state=active]:bg-white/20 transition-colors">
                        <FileSpreadsheet className="h-4 w-4" />
                      </div>
                      <span className="text-xs font-medium">Download Reports</span>
                    </div>
                  </TabsTrigger>

                  {/* Revenue Button */}
                  <TabsTrigger
                    value="revenue"
                    className="bg-gray-800 hover:bg-gray-700 data-[state=active]:bg-gradient-to-r data-[state=active]:from-yellow-600 data-[state=active]:to-orange-600 data-[state=active]:text-white data-[state=active]:shadow-lg rounded-lg transition-all duration-300 text-gray-300 hover:text-white group h-auto p-3"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <div className="p-2 rounded-md bg-gray-700/50 group-data-[state=active]:bg-white/20 transition-colors">
                        <DollarSign className="h-4 w-4" />
                      </div>
                      <span className="text-xs font-medium">Revenue</span>
                    </div>
                  </TabsTrigger>

                  {/* Rooms Button */}
                  <TabsTrigger
                    value="rooms"
                    className="bg-gray-800 hover:bg-gray-700 data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-600 data-[state=active]:to-blue-600 data-[state=active]:text-white data-[state=active]:shadow-lg rounded-lg transition-all duration-300 text-gray-300 hover:text-white group h-auto p-3"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <div className="p-2 rounded-md bg-gray-700/50 group-data-[state=active]:bg-white/20 transition-colors">
                        <Bed className="h-4 w-4" />
                      </div>
                      <span className="text-xs font-medium">Rooms</span>
                    </div>
                  </TabsTrigger>

                  {/* Payments Button */}
                  <TabsTrigger
                    value="payments"
                    className="bg-gray-800 hover:bg-gray-700 data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-600 data-[state=active]:to-red-600 data-[state=active]:text-white data-[state=active]:shadow-lg rounded-lg transition-all duration-300 text-gray-300 hover:text-white group h-auto p-3"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <div className="p-2 rounded-md bg-gray-700/50 group-data-[state=active]:bg-white/20 transition-colors">
                        <CreditCard className="h-4 w-4" />
                      </div>
                      <span className="text-xs font-medium">Payments</span>
                    </div>
                  </TabsTrigger>

                  {/* Reports Button */}
                  <TabsTrigger
                    value="reports"
                    className="bg-gray-800 hover:bg-gray-700 data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-pink-600 data-[state=active]:text-white data-[state=active]:shadow-lg rounded-lg transition-all duration-300 text-gray-300 hover:text-white group h-auto p-3"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <div className="p-2 rounded-md bg-gray-700/50 group-data-[state=active]:bg-white/20 transition-colors">
                        <FileText className="h-4 w-4" />
                      </div>
                      <span className="text-xs font-medium">Reports</span>
                    </div>
                  </TabsTrigger>
                </TabsList>
              </div>
            </div>

            {/* Tab Content */}
            <div className="pt-8">
              <TabsContent value="dashboard" className="space-y-8 mt-0">
                <MetricsCards />
                <div className="grid gap-8 lg:grid-cols-2">
                  <RevenueChart />
                  <RoomStatusChart />
                </div>
                <div className="space-y-8">
                  <PaymentMethodChart />
                  <RecentReports />
                </div>
              </TabsContent>

              <TabsContent value="upload" className="space-y-8 mt-0">
                <FileUpload />
              </TabsContent>

              <TabsContent value="yearly-report" className="space-y-8 mt-0">
                <HotelReports />
              </TabsContent>

              <TabsContent value="revenue" className="space-y-8 mt-0">
                <div className="grid gap-8">
                  <RevenueChart />
                  <Card className="border-gray-800 bg-gray-900">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <DollarSign className="h-5 w-5 text-green-400" />
                        Revenue Breakdown
                      </CardTitle>
                      <CardDescription>Detailed revenue analysis for the current period</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid gap-8 md:grid-cols-3">
                        <div className="space-y-3 p-6 rounded-xl bg-gradient-to-br from-green-900/20 to-green-800/10 border border-green-800/30">
                          <p className="text-sm font-medium text-green-400">Room Revenue</p>
                          <p className="text-3xl font-bold text-white">$45,230</p>
                          <p className="text-xs text-green-300">+12.5% from last month</p>
                        </div>
                        <div className="space-y-3 p-6 rounded-xl bg-gradient-to-br from-blue-900/20 to-blue-800/10 border border-blue-800/30">
                          <p className="text-sm font-medium text-blue-400">Miscellaneous Revenue</p>
                          <p className="text-3xl font-bold text-white">$8,450</p>
                          <p className="text-xs text-blue-300">+8.2% from last month</p>
                        </div>
                        <div className="space-y-3 p-6 rounded-xl bg-gradient-to-br from-purple-900/20 to-purple-800/10 border border-purple-800/30">
                          <p className="text-sm font-medium text-purple-400">Total Revenue</p>
                          <p className="text-3xl font-bold text-white">$53,680</p>
                          <p className="text-xs text-purple-300">+11.8% from last month</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="rooms" className="space-y-8 mt-0">
                <RoomStatusChart />
                <Card className="border-gray-800 bg-gray-900">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Bed className="h-5 w-5 text-blue-400" />
                      Room Statistics
                    </CardTitle>
                    <CardDescription>Current room status and occupancy details</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-8 md:grid-cols-4">
                      <div className="space-y-3 p-6 rounded-xl bg-gradient-to-br from-gray-800/50 to-gray-700/30 border border-gray-700/50">
                        <p className="text-sm font-medium text-gray-400">Total Rooms</p>
                        <p className="text-3xl font-bold text-white">150</p>
                        <p className="text-xs text-gray-300">Hotel capacity</p>
                      </div>
                      <div className="space-y-3 p-6 rounded-xl bg-gradient-to-br from-green-900/20 to-green-800/10 border border-green-800/30">
                        <p className="text-sm font-medium text-green-400">Occupied</p>
                        <p className="text-3xl font-bold text-white">128</p>
                        <p className="text-xs text-green-300">85.3% occupancy</p>
                      </div>
                      <div className="space-y-3 p-6 rounded-xl bg-gradient-to-br from-red-900/20 to-red-800/10 border border-red-800/30">
                        <p className="text-sm font-medium text-red-400">Out of Order</p>
                        <p className="text-3xl font-bold text-white">3</p>
                        <p className="text-xs text-red-300">Under maintenance</p>
                      </div>
                      <div className="space-y-3 p-6 rounded-xl bg-gradient-to-br from-blue-900/20 to-blue-800/10 border border-blue-800/30">
                        <p className="text-sm font-medium text-blue-400">Available</p>
                        <p className="text-3xl font-bold text-white">19</p>
                        <p className="text-xs text-blue-300">Ready for guests</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="payments" className="space-y-8 mt-0">
                <PaymentMethodChart />
                <Card className="border-gray-800 bg-gray-900">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CreditCard className="h-5 w-5 text-purple-400" />
                      Payment Method Breakdown
                    </CardTitle>
                    <CardDescription>Transaction details by payment method</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-8 md:grid-cols-3">
                      <div className="space-y-3 p-6 rounded-xl bg-gradient-to-br from-blue-900/20 to-blue-800/10 border border-blue-800/30">
                        <p className="text-sm font-medium text-blue-400">Visa Transactions</p>
                        <p className="text-3xl font-bold text-white">$28,450</p>
                        <p className="text-xs text-blue-300">156 transactions</p>
                      </div>
                      <div className="space-y-3 p-6 rounded-xl bg-gradient-to-br from-red-900/20 to-red-800/10 border border-red-800/30">
                        <p className="text-sm font-medium text-red-400">MasterCard Transactions</p>
                        <p className="text-3xl font-bold text-white">$15,230</p>
                        <p className="text-xs text-red-300">89 transactions</p>
                      </div>
                      <div className="space-y-3 p-6 rounded-xl bg-gradient-to-br from-green-900/20 to-green-800/10 border border-green-800/30">
                        <p className="text-sm font-medium text-green-400">American Express</p>
                        <p className="text-3xl font-bold text-white">$7,890</p>
                        <p className="text-xs text-green-300">34 transactions</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="reports" className="space-y-8 mt-0">
                <RecentReports />
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </main>

      <Footer />

      {/* Session Management */}
      <SessionManager onSessionExpired={handleLogout} />
    </div>
  )
}
