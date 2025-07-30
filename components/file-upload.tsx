"use client"

import type React from "react"
import { useState, useCallback, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Upload, FileText, CheckCircle, X, Sparkles, Zap, AlertCircle, Hotel } from "lucide-react"

interface UploadResponse {
  message: string
  report_ids?: number[]
}

interface Hotel {
  id: number;
  hotel_name: string;
}

interface HotelApiResponse {
  data: Hotel[];
}

export function FileUpload() {
  const [files, setFiles] = useState<File[]>([])
  const [hotelName, setHotelName] = useState("")
  const [hotels, setHotels] = useState<Hotel[]>([])
  const [loadingHotels, setLoadingHotels] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadStatus, setUploadStatus] = useState<"idle" | "success" | "error">("idle")
  const [uploadMessage, setUploadMessage] = useState("")
  const [dragActive, setDragActive] = useState(false)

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
        setUploadStatus("error")
        setUploadMessage("Failed to load hotel list. Please try again later.")
      } finally {
        setLoadingHotels(false)
      }
    }

    fetchHotels()
  }, [])

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    const droppedFiles = Array.from(e.dataTransfer.files)
    addValidFiles(droppedFiles)
  }, [])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files)
      addValidFiles(selectedFiles)
    }
  }

  const addValidFiles = (newFiles: File[]) => {
    const validFiles: File[] = []
    const invalidFiles: string[] = []

    newFiles.forEach(file => {
      if ((file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) && 
          file.size <= 10 * 1024 * 1024) {
        validFiles.push(file)
      } else {
        invalidFiles.push(file.name)
      }
    })

    if (validFiles.length > 0) {
      setFiles(prev => [...prev, ...validFiles])
      setUploadStatus("idle")
      setUploadMessage("")
    }

    if (invalidFiles.length > 0) {
      setUploadStatus("error")
      setUploadMessage(
        `Some files were rejected: ${invalidFiles.join(', ')}. 
        Only PDF files under 10MB are accepted.`
      )
    }
  }

  const handleUpload = async () => {
    if (files.length === 0 || !hotelName.trim()) {
      setUploadStatus("error")
      setUploadMessage("Please select at least one file and enter hotel name")
      return
    }

    setUploading(true)
    setUploadProgress(0)
    setUploadStatus("idle")
    setUploadMessage("")

    try {
      const formData = new FormData()
      formData.append("hotel_name", hotelName.trim())
      
      // Append all files to the form data with SAME KEY
      files.forEach(file => {
        formData.append("report_files", file)  // Use same key for all files
      })

      const environment = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"
      const apiUrl = `${environment}/api/upload-report/`

      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return prev + 10
        })
      }, 200)

      const response = await fetch(apiUrl, {
        method: "POST",
        body: formData,
        // Don't set Content-Type header, let browser set it
      })

      clearInterval(progressInterval)
      setUploadProgress(100)

      if (response.ok) {
        const result: UploadResponse = await response.json()
        setUploadStatus("success")
        setUploadMessage(result.message || `Successfully uploaded ${files.length} files. Processing started.`)
      } else {
        let errorMessage = `Upload failed with status: ${response.status}`
        try {
          const errorResult = await response.json()
          errorMessage = errorResult.error || errorResult.message || errorMessage
        } catch {}
        throw new Error(errorMessage)
      }
    } catch (error) {
      console.error("Upload error:", error)
      setUploadStatus("error")
      setUploadMessage(
        error instanceof Error 
          ? error.message
          : "Network error occurred during upload"
      )
    } finally {
      setUploading(false)
    }
  }


  const removeFile = (index: number) => {
    const newFiles = [...files]
    newFiles.splice(index, 1)
    setFiles(newFiles)
    setUploadStatus("idle")
    setUploadMessage("")
  }

  const clearAllFiles = () => {
    setFiles([])
    setUploadStatus("idle")
    setUploadMessage("")
    setUploading(false)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <Card className="border-gray-800 bg-gray-900 shadow-2xl">
        <CardHeader className="text-center pb-6">
          <div className="flex justify-center mb-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 shadow-lg">
              <Upload className="h-8 w-8 text-white" />
            </div>
          </div>
          <CardTitle className="text-2xl text-white flex items-center justify-center gap-2">
            Upload Daily Reports
            <Sparkles className="h-6 w-6 text-yellow-400" />
          </CardTitle>
          <CardDescription className="text-lg text-gray-400">
            Upload multiple daily hotel report PDF files. Our system will automatically extract and process the data.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          {/* Hotel Name Dropdown */}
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
                  onChange={(e) => setHotelName(e.target.value)}
                  disabled={uploading}
                  className="flex h-10 w-full rounded-md border border-gray-700 bg-gray-800 pl-10 py-2 text-sm text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900 disabled:cursor-not-allowed disabled:opacity-50"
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

          {/* Error Alert */}
          {uploadStatus === "error" && (
            <Alert className="border-red-900 bg-red-950/30">
              <AlertCircle className="h-4 w-4 text-red-400" />
              <AlertDescription className="text-red-400">{uploadMessage}</AlertDescription>
            </Alert>
          )}

          {/* File List */}
          {files.length > 0 && (
            <div className="space-y-4">
              <div className="max-h-60 overflow-y-auto space-y-3 pr-2">
                {files.map((file, index) => (
                  <div 
                    key={index}
                    className="flex items-center justify-between p-4 bg-gray-800/50 rounded-xl"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="p-3 bg-gradient-to-r from-red-600 to-red-500 rounded-xl shadow-lg flex-shrink-0">
                        <FileText className="h-6 w-6 text-white" />
                      </div>
                      <div className="text-left min-w-0">
                        <p className="text-lg font-bold text-white truncate">{file.name}</p>
                        <p className="text-red-400 text-sm">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                    </div>
                    {!uploading && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFile(index)}
                        className="text-gray-400 hover:text-red-400 hover:bg-red-950/30 flex-shrink-0"
                      >
                        <X className="h-5 w-5" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>

              {uploading && (
                <div className="space-y-4 pt-2">
                  <div className="flex justify-between text-sm text-gray-400">
                    <span>
                      Uploading {files.length} files...
                    </span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <Progress value={uploadProgress} className="w-full h-3 bg-gray-800" />
                  <p className="text-lg font-medium text-blue-400">
                    {uploadProgress < 90 
                      ? `Uploading... ${uploadProgress}%` 
                      : "Processing PDF data..."}
                  </p>
                </div>
              )}

              {uploadStatus === "success" && (
                <Alert className="border-green-800 bg-green-950/30">
                  <CheckCircle className="h-5 w-5 text-green-400" />
                  <AlertDescription className="text-green-400 font-medium">
                    {uploadMessage}
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}

          {/* Upload Area (Always visible unless success) */}
          {uploadStatus !== "success" && (
            <div
              className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-300 ${
                dragActive
                  ? "border-blue-500 bg-blue-950/30 scale-105"
                  : files.length > 0
                    ? "border-gray-700 bg-gray-800/20"
                    : "border-gray-700 hover:border-gray-600 hover:bg-gray-800/30"
              } ${uploading ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => !uploading && document.getElementById("file-upload")?.click()}
            >
              <div className="space-y-4">
                <Upload className="mx-auto h-10 w-10 text-gray-500" />
                <div>
                  <p className="text-xl font-bold text-white">
                    {files.length > 0 ? "Add more files" : "Drop your PDF files here, or click to browse"}
                  </p>
                  <p className="text-gray-400 mt-2">
                    Only PDF files are supported (Max 10MB per file)
                  </p>
                </div>
              </div>
              <Input
                id="file-upload"
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleFileChange}
                className="hidden"
                multiple
                disabled={uploading}
              />
            </div>
          )}

          {/* Action Buttons */}
          {files.length > 0 && !uploading && uploadStatus !== "success" && (
            <div className="flex gap-4">
              <Button
                onClick={handleUpload}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold py-4 text-lg shadow-lg"
                disabled={!hotelName.trim()}
              >
                <Zap className="mr-2 h-5 w-5" />
                Upload All Files ({files.length})
              </Button>
              <Button 
                variant="outline" 
                onClick={clearAllFiles} 
                className="border-gray-700 hover:bg-gray-800 py-4"
              >
                Clear All
              </Button>
            </div>
          )}

          {uploadStatus === "success" && (
            <div className="flex gap-4">
              <Button
                onClick={clearAllFiles}
                className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold py-4 text-lg shadow-lg"
              >
                Upload More Files
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}