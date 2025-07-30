"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { FileText, Download, Eye, CheckCircle, Clock, RefreshCw, Hotel, AlertCircle, Loader2 } from "lucide-react"

interface Report {
  id: number
  date: string
  filename: string
  status: "processed" | "processing"
  revenue: number
  rooms: number
  occupancy: string
  adr: string
  revpar: string
  report_file: string
}

interface Hotel {
  id: number;
  hotel_name: string;
}

interface HotelApiResponse {
  data: Hotel[];
}

export function RecentReports() {
  const [reports, setReports] = useState<Report[]>([])
  const [hotelName, setHotelName] = useState("")
  const [hotels, setHotels] = useState<Hotel[]>([])
  const [loadingHotels, setLoadingHotels] = useState(true)
  const [loadingReports, setLoadingReports] = useState(false)
  const [error, setError] = useState("")
  const [lastFetched, setLastFetched] = useState<Date | null>(null)
  const [pdfUrl, setPdfUrl] = useState<string | null>(null)
  const popupRef = useRef<Window | null>(null)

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
        setError("Failed to load hotel list. Please try again later.")
      } finally {
        setLoadingHotels(false)
      }
    }

    fetchHotels()
  }, [])

  const fetchReports = async (hotel: string = hotelName) => {
    if (!hotel.trim()) {
      setError("Please select a hotel")
      return
    }

    setLoadingReports(true)
    setError("")

    try {
      const environment = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"
      const apiUrl = `${environment}/api/fetch-latest-reports/?hotel_name=${encodeURIComponent(hotel.trim())}`

      const response = await fetch(apiUrl, {
        method: "GET",
        mode: "cors",
        credentials: "omit",
        headers: {
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        const data = await response.json()

        const transformedReports: Report[] =
          data.data?.map((report: any) => ({
            id: report.id,
            date: report.report_date || report.created_at?.split("T")[0] || new Date().toISOString().split("T")[0],
            filename: `daily-report-${report.report_date || report.id}.pdf`,
            status:
              report.processing_status === "completed" || report.processing_status === "processed"
                ? "processed"
                : "processing",
            revenue: Number.parseFloat(report.total_revenue || "0"),
            rooms: report.rooms_sold || report.total_rooms || 0,
            occupancy: report.occ_percent || "0",
            adr: report.adr || "0",
            revpar: report.rev_par || "0",
            report_file: report.report_file || ""
          })) || []

        setReports(transformedReports)
        setLastFetched(new Date())

        if (transformedReports.length === 0) {
          setError("No reports found for this hotel")
        }
      } else {
        let errorMessage = `Failed to fetch reports (Status: ${response.status})`
        try {
          const errorResult = await response.json()
          errorMessage = errorResult.message || errorResult.error || errorMessage
        } catch {
          if (response.status === 404) {
            errorMessage = "No reports found for the specified hotel"
          } else if (response.status === 400) {
            errorMessage = "Invalid hotel name provided"
          }
        }
        setError(errorMessage)
        setReports([])
      }
    } catch (error) {
      console.error("Fetch error:", error)
      if (error instanceof TypeError && error.message.includes("fetch")) {
        setError(
          "CORS error: Unable to connect to the API. Please check if the backend server is running and CORS is properly configured.",
        )
      } else {
        setError(error instanceof Error ? error.message : "Network error occurred while fetching reports")
      }
      setReports([])
    } finally {
      setLoadingReports(false)
    }
  }

  useEffect(() => {
    if (hotelName) {
      fetchReports()
    }
    
    // Cleanup: Close popup when component unmounts
    return () => {
      if (popupRef.current && !popupRef.current.closed) {
        popupRef.current.close()
      }
    }
  }, [hotelName])

  // Function to construct the correct PDF URL
  const getPdfUrl = (reportFile: string) => {
    if (!reportFile) return "";
    
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"
    
    if (reportFile.startsWith('http')) {
      return reportFile;
    }
    
    // Add '/media/' prefix to the report file path
    const normalizedPath = reportFile.startsWith('/') 
      ? reportFile.substring(1) 
      : reportFile;
      
    return `${baseUrl}/media/${normalizedPath}`;
  }

  const handleViewPdf = (reportFile: string) => {
    if (!reportFile) {
      setError("PDF file is not available for this report")
      return
    }
    
    const pdfUrl = getPdfUrl(reportFile);
    setPdfUrl(pdfUrl)
    
    // Close existing popup if open
    if (popupRef.current && !popupRef.current.closed) {
      popupRef.current.close()
    }
    
    // Open new popup window
    const width = 800;
    const height = 600;
    const left = (window.innerWidth - width) / 2;
    const top = (window.innerHeight - height) / 2;
    
    const features = `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes,toolbar=no,location=no,status=no`;
    
    popupRef.current = window.open(pdfUrl, 'reportPreview', features);
    
    // Focus the popup if it exists
    if (popupRef.current) {
      popupRef.current.focus();
    }
  }

  const handleRefresh = () => {
    fetchReports()
  }

  const handleHotelChange = (newHotelName: string) => {
    setHotelName(newHotelName)
    setError("")
  }

  const handleFetchForHotel = () => {
    fetchReports(hotelName)
  }

  const handleDownloadPdf = (reportFile: string) => {
    if (!reportFile) {
      setError("PDF file is not available for download")
      return
    }
    
    const pdfUrl = getPdfUrl(reportFile);
    
    // Create a temporary link to trigger download
    const link = document.createElement('a')
    link.href = pdfUrl
    link.target = '_blank'
    link.download = `report-${Date.now()}.pdf`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="space-y-6">
      {/* Hotel Selection and Controls */}
      <Card className="border-gray-800 bg-gray-900">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-400" />
              Recent Reports
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRefresh}
              disabled={loadingHotels || loadingReports}
              className="text-gray-400 hover:text-white hover:bg-gray-800"
            >
              {loadingReports ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <div className="flex-1">
              <Label htmlFor="hotel-search" className="text-gray-300 font-medium">
                Hotel Name
              </Label>
              <div className="relative mt-2">
                <Hotel className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                {loadingHotels ? (
                  <div className="flex items-center justify-center h-10 w-full rounded-md border border-gray-700 bg-gray-800 pl-10 py-2 text-sm text-gray-400">
                    Loading hotels...
                  </div>
                ) : (
                  <select
                    id="hotel-search"
                    value={hotelName}
                    onChange={(e) => handleHotelChange(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-gray-700 bg-gray-800 pl-10 py-2 text-sm text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900 disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={loadingReports}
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
            <div className="flex items-end">
              <Button
                onClick={handleFetchForHotel}
                disabled={loadingHotels || loadingReports || !hotelName.trim()}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {loadingReports ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Fetching...
                  </>
                ) : (
                  "Fetch Reports"
                )}
              </Button>
            </div>
          </div>

          {/* Last Fetched Info */}
          {lastFetched && !loadingReports && (
            <div className="mb-4 text-xs text-gray-400">
              Last updated: {lastFetched.toLocaleString()} • Found {reports.length} reports
            </div>
          )}

          {/* Error Alert */}
          {error && (
            <Alert className="border-red-900 bg-red-950/30 mb-6">
              <AlertCircle className="h-4 w-4 text-red-400" />
              <AlertDescription className="text-red-400">{error}</AlertDescription>
            </Alert>
          )}

          {/* Reports List */}
          {loadingReports ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <Loader2 className="h-8 w-8 animate-spin text-blue-400 mx-auto mb-4" />
                <p className="text-gray-400">Fetching latest reports...</p>
              </div>
            </div>
          ) : reports.length > 0 ? (
            <div className="space-y-4">
              {reports.map((report) => (
                <div
                  key={report.id}
                  className="flex items-center justify-between p-4 border border-gray-800 rounded-lg hover:bg-gray-800/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-gray-800 rounded-lg">
                      <FileText className="h-4 w-4 text-blue-400" />
                    </div>
                    <div>
                      <p className="font-medium text-white">{report.filename}</p>
                      <p className="text-sm text-gray-400">{report.date}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    {/* Revenue and Rooms */}
                    <div className="text-right">
                      <p className="text-sm font-medium text-white">${report.revenue.toLocaleString()}</p>
                      <p className="text-xs text-gray-400">{report.rooms} rooms sold</p>
                    </div>

                    {/* Hotel Metrics */}
                    <div className="text-right">
                      <p className="text-sm font-medium text-green-400">{report.occupancy}% occ</p>
                      <p className="text-xs text-gray-400">ADR: ${report.adr}</p>
                    </div>

                    {/* RevPAR */}
                    <div className="text-right">
                      <p className="text-sm font-medium text-blue-400">RevPAR</p>
                      <p className="text-xs text-gray-400">${report.revpar}</p>
                    </div>

                    {/* Status Badge */}
                    <Badge
                      variant={report.status === "processed" ? "default" : "secondary"}
                      className={
                        report.status === "processed"
                          ? "bg-green-900/30 text-green-400 hover:bg-green-900/40"
                          : "bg-amber-900/30 text-amber-400 hover:bg-amber-900/40"
                      }
                    >
                      {report.status === "processed" ? (
                        <CheckCircle className="h-3 w-3 mr-1" />
                      ) : (
                        <Clock className="h-3 w-3 mr-1" />
                      )}
                      {report.status}
                    </Badge>
                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className={`${
                          report.status === "processed" && report.report_file
                            ? "text-blue-400 hover:text-white hover:bg-blue-900/30"
                            : "text-gray-600 cursor-not-allowed"
                        }`}
                        onClick={() => report.status === "processed" && report.report_file && handleViewPdf(report.report_file)}
                        title={
                          report.status !== "processed" 
                            ? "Report not ready" 
                            : !report.report_file 
                              ? "PDF unavailable" 
                              : "View PDF"
                        }
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      {/* <Button 
                        variant="ghost" 
                        size="sm" 
                        className={`${
                          report.status === "processed" && report.report_file
                            ? "text-green-400 hover:text-white hover:bg-green-900/30"
                            : "text-gray-600 cursor-not-allowed"
                        }`}
                        onClick={() => report.status === "processed" && report.report_file && handleDownloadPdf(report.report_file)}
                        title={
                          report.status !== "processed" 
                            ? "Report not ready" 
                            : !report.report_file 
                              ? "PDF unavailable" 
                              : "Download PDF"
                        }
                      >
                        <Download className="h-4 w-4" />
                      </Button> */}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : !loadingReports && !error ? (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">No reports found</p>
              <p className="text-sm text-gray-500 mt-2">Try fetching reports for a different hotel</p>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  )
}