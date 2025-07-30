"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Download,
  Calendar,
  Hotel,
  FileSpreadsheet,
  CheckCircle,
  AlertCircle,
  Loader2,
  TrendingUp,
  BarChart3,
} from "lucide-react"

interface Hotel {
  id: number;
  hotel_name: string;
}

interface HotelApiResponse {
  data: Hotel[];
}

export function HotelReports() {
  const [hotelName, setHotelName] = useState("")
  const [hotels, setHotels] = useState<Hotel[]>([])
  const [loadingHotels, setLoadingHotels] = useState(true)
  const [year, setYear] = useState(new Date().getFullYear().toString())
  const [month, setMonth] = useState((new Date().getMonth() + 1).toString())
  const [reportType, setReportType] = useState<"yearly" | "monthly">("yearly")
  const [downloading, setDownloading] = useState(false)
  const [downloadStatus, setDownloadStatus] = useState<"idle" | "success" | "error">("idle")
  const [downloadMessage, setDownloadMessage] = useState("")

  // Fetch hotels from API
  useEffect(() => {
    const fetchHotels = async () => {
      try {
        const environment = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"
        const response = await fetch(`${environment}/api/hotel-details`)
        
        if (!response.ok) {
          throw new Error(`Failed to fetch hotels: ${response.status}`)
        }
        
        const data: HotelApiResponse = await response.json()
        setHotels(data.data)
        
        // Set default hotel if available
        if (data.data.length > 0) {
          setHotelName(data.data[0].hotel_name)
        }
      } catch (error) {
        console.error("Error fetching hotels:", error)
        setDownloadStatus("error")
        setDownloadMessage("Failed to load hotel list. Please try again later.")
      } finally {
        setLoadingHotels(false)
      }
    }

    fetchHotels()
  }, [])

  const handleDownload = async () => {
    if (!hotelName.trim() || !year.trim()) {
      setDownloadStatus("error")
      setDownloadMessage("Please select a hotel and year")
      return
    }

    if (reportType === "monthly" && !month.trim()) {
      setDownloadStatus("error")
      setDownloadMessage("Please select a month")
      return
    }

    // Validate year
    const yearNum = Number.parseInt(year)
    if (isNaN(yearNum) || yearNum < 2000 || yearNum > new Date().getFullYear() + 1) {
      setDownloadStatus("error")
      setDownloadMessage("Please enter a valid year between 2000 and " + (new Date().getFullYear() + 1))
      return
    }

    setDownloading(true)
    setDownloadStatus("idle")
    setDownloadMessage("")

    try {
      const environment = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"
      
      // Construct API URL based on report type
      let apiUrl = `${environment}/api/yearly-report/?hotel_name=${encodeURIComponent(hotelName.trim())}&year=${encodeURIComponent(year.trim())}`
      
      // Add month parameter for monthly reports
      if (reportType === "monthly") {
        apiUrl += `&month=${encodeURIComponent(month.trim())}`
      }

      const response = await fetch(apiUrl, {
        method: "GET",
        headers: {
          Accept: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/json",
        },
      })

      if (response.ok) {
        const contentType = response.headers.get("content-type")

        if (contentType?.includes("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")) {
          const blob = await response.blob()
          const url = window.URL.createObjectURL(blob)
          const link = document.createElement("a")
          link.href = url

          const contentDisposition = response.headers.get("content-disposition")
          let filename = `${hotelName}_${reportType}_report_${year}${reportType === "monthly" ? `_${month}` : ''}.xlsx`

          if (contentDisposition) {
            const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/)
            if (filenameMatch?.[1]) {
              filename = filenameMatch[1].replace(/['"]/g, "")
            }
          }

          link.download = filename
          document.body.appendChild(link)
          link.click()
          document.body.removeChild(link)
          window.URL.revokeObjectURL(url)

          setDownloadStatus("success")
          setDownloadMessage(`${reportType === "monthly" ? 'Monthly' : 'Yearly'} report downloaded successfully!`)
        } else {
          const result = await response.json()
          setDownloadStatus("success")
          setDownloadMessage(result.message || "Report generated successfully!")
        }
      } else {
        let errorMessage = `Download failed with status: ${response.status}`
        try {
          const errorResult = await response.json()
          errorMessage = errorResult.message || errorResult.error || errorMessage
        } catch {
          if (response.status === 404) {
            errorMessage = "No data found for the specified parameters"
          } else if (response.status === 400) {
            errorMessage = "Invalid parameters provided"
          }
        }
        setDownloadStatus("error")
        setDownloadMessage(errorMessage)
      }
    } catch (error) {
      console.error("Download error:", error)
      setDownloadStatus("error")
      setDownloadMessage(error instanceof Error ? error.message : "Network error occurred during download")
    } finally {
      setDownloading(false)
    }
  }

  const resetForm = () => {
    setDownloadStatus("idle")
    setDownloadMessage("")
  }

  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 10 }, (_, i) => currentYear - i)
  const months = [
    { value: "1", label: "January" },
    { value: "2", label: "February" },
    { value: "3", label: "March" },
    { value: "4", label: "April" },
    { value: "5", label: "May" },
    { value: "6", label: "June" },
    { value: "7", label: "July" },
    { value: "8", label: "August" },
    { value: "9", label: "September" },
    { value: "10", label: "October" },
    { value: "11", label: "November" },
    { value: "12", label: "December" },
  ]

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <Card className="border-gray-800 bg-gray-900 shadow-2xl">
        <CardHeader className="text-center pb-6">
          <div className="flex justify-center mb-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-r from-green-600 to-emerald-600 shadow-lg">
              <FileSpreadsheet className="h-8 w-8 text-white" />
            </div>
          </div>
          <CardTitle className="text-2xl text-white flex items-center justify-center gap-2">
            Hotel Reports Generator
            <TrendingUp className="h-6 w-6 text-green-400" />
          </CardTitle>
          <CardDescription className="text-lg text-gray-400">
            Download comprehensive Excel reports for your hotel's performance analysis.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="space-y-4">
            <Label className="text-gray-300 font-medium">Report Type</Label>
            <div className="flex gap-4">
              <Button
                variant={reportType === "yearly" ? "default" : "outline"}
                onClick={() => {
                  setReportType("yearly")
                  resetForm()
                }}
                className={`flex-1 ${reportType === "yearly" ? "bg-green-600 hover:bg-green-700" : "border-gray-700 hover:bg-gray-800"}`}
              >
                Yearly Report
              </Button>
              <Button
                variant={reportType === "monthly" ? "default" : "outline"}
                onClick={() => {
                  setReportType("monthly")
                  resetForm()
                }}
                className={`flex-1 ${reportType === "monthly" ? "bg-blue-600 hover:bg-blue-700" : "border-gray-700 hover:bg-gray-800"}`}
              >
                Monthly Report
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="hotel-name" className="text-gray-300 font-medium">
              Hotel Name
            </Label>
            <div className="relative">
              <Hotel className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              {loadingHotels ? (
                <div className="flex items-center justify-center h-10 w-full rounded-md border border-gray-700 bg-gray-800 pl-10 py-2 text-sm text-gray-400">
                  Loading hotels...
                </div>
              ) : (
                <select
                  id="hotel-name"
                  value={hotelName}
                  onChange={(e) => {
                    setHotelName(e.target.value)
                    resetForm()
                  }}
                  disabled={downloading}
                  className="flex h-10 w-full rounded-md border border-gray-700 bg-gray-800 pl-10 py-2 text-sm text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 focus:ring-offset-gray-900 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {hotels.map((hotel) => (
                    <option key={hotel.id} value={hotel.hotel_name}>
                      {hotel.hotel_name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="year" className="text-gray-300 font-medium">
                Year
              </Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="year"
                  type="number"
                  placeholder="Enter year (e.g., 2024)"
                  value={year}
                  onChange={(e) => {
                    setYear(e.target.value)
                    resetForm()
                  }}
                  min="2000"
                  max={currentYear + 1}
                  className="pl-10 bg-gray-800 border-gray-700 text-white placeholder:text-gray-400"
                  disabled={downloading}
                />
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                {years.slice(0, 5).map((yearOption) => (
                  <Button
                    key={yearOption}
                    variant={year === yearOption.toString() ? "default" : "outline"}
                    size="sm"
                    onClick={() => {
                      setYear(yearOption.toString())
                      resetForm()
                    }}
                    disabled={downloading}
                    className={
                      year === yearOption.toString()
                        ? "bg-green-600 hover:bg-green-700 text-white"
                        : "border-gray-700 text-gray-300 hover:bg-gray-800 hover:text-white"
                    }
                  >
                    {yearOption}
                  </Button>
                ))}
              </div>
            </div>

            {reportType === "monthly" && (
              <div className="space-y-2">
                <Label htmlFor="month" className="text-gray-300 font-medium">
                  Month
                </Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <select
                    id="month"
                    value={month}
                    onChange={(e) => {
                      setMonth(e.target.value)
                      resetForm()
                    }}
                    disabled={downloading}
                    className="flex h-10 w-full rounded-md border border-gray-700 bg-gray-800 px-10 py-2 text-sm text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 focus:ring-offset-gray-900 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {months.map((m) => (
                      <option key={m.value} value={m.value} className="bg-gray-800">
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>

          {downloadStatus === "error" && (
            <Alert className="border-red-900 bg-red-950/30">
              <AlertCircle className="h-4 w-4 text-red-400" />
              <AlertDescription className="text-red-400">{downloadMessage}</AlertDescription>
            </Alert>
          )}

          {downloadStatus === "success" && (
            <Alert className="border-green-800 bg-green-950/30">
              <CheckCircle className="h-5 w-5 text-green-400" />
              <AlertDescription className="text-green-400 font-medium">{downloadMessage}</AlertDescription>
            </Alert>
          )}

          <div className="flex gap-4">
            <Button
              onClick={handleDownload}
              className={`flex-1 bg-gradient-to-r ${reportType === "yearly" ? "from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700" : "from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"} text-white font-bold py-4 text-lg shadow-lg`}
              disabled={downloading || !hotelName.trim() || !year.trim() || (reportType === "monthly" && !month.trim())}
            >
              {downloading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Generating {reportType === "monthly" ? "Monthly" : "Yearly"} Report...
                </>
              ) : (
                <>
                  <Download className="mr-2 h-5 w-5" />
                  Download {reportType === "monthly" ? "Monthly" : "Yearly"} Report
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}