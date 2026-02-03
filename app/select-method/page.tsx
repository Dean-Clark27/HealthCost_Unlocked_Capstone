"use client"

import type React from "react"

import { useState, useRef } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowLeft, FileInput, Upload } from "lucide-react"
import { Logo } from "@/components/logo"
import { ProcessingOverlay } from "@/components/processing-overlay"

export default function SelectMethodPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const abortControllerRef = useRef<AbortController | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleManualInput = () => {
    router.push("/input")
  }

  const handleCancel = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
    }
    setIsLoading(false)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleFileUpload = async (file: File) => {
    if (file.type !== "image/png") {
      alert("Please upload a PNG file")
      return
    }

    setIsLoading(true)

    const controller = new AbortController()
    abortControllerRef.current = controller

    try {
      console.log("[v0] Converting file to base64...")

      if (controller.signal.aborted) return

      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = (e) => resolve(e.target?.result as string)
        reader.onerror = reject
        reader.readAsDataURL(file)
      })

      if (controller.signal.aborted) return

      console.log("[v0] File converted, sending to API...")

      const response = await fetch("/api/extract-eob", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: base64 }),
        signal: controller.signal,
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Unknown error" }))
        throw new Error(errorData?.error || `HTTP ${response.status}`)
      }

      const data = await response.json()
      console.log("[v0] Received extracted data:", data)

      if (controller.signal.aborted) return

      const procedures = Object.entries(data.extractedData).map(([code, values]: [string, any], index) => ({
        id: index + 1,
        procedureCode: code,
        charge: values.charge ?? 0,
        discountAmount: values.discount_amount ?? 0,
        allowedAmount: values.allowed_amount ?? 0,
        copay: values.copay ?? 0,
        deductibleAmount: values.deductible ?? 0,
        balance: values.balance ?? 0,
        paidAt: values.paid_at ?? 80,
      }))

      const eobData = { procedures }
      console.log("[v0] Setting eobData in localStorage:", eobData)
      localStorage.setItem("eobData", JSON.stringify(eobData))

      router.push("/input")
    } catch (error: any) {
      if (error.name === "AbortError") {
        console.log("[v0] Upload cancelled by user")
      } else {
        console.error("[v0] Error with automatic input:", error)
        alert(`Error processing file: ${error}`)
      }
      setIsLoading(false)
    } finally {
      abortControllerRef.current = null
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)

    const file = e.dataTransfer.files[0]
    if (file) {
      handleFileUpload(file)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFileUpload(file)
    }
    e.target.value = ""
  }

  return (
    <div className="container px-4 py-12 mx-auto">
      <ProcessingOverlay isVisible={isLoading} onCancel={handleCancel} />

      <div className="flex flex-col items-center mb-8">
        <div className="w-full flex justify-between items-center mb-4">
          <Link href="/">
            <Button variant="ghost" size="sm" className="text-[#3C493F]">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
            </Button>
          </Link>
          <div className="flex-grow flex justify-center">
            <Logo size="small" />
          </div>
          <div className="invisible">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" /> Placeholder
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto">
        <h1 className="mb-12 text-3xl font-bold text-center text-[#3C493F]">Choose Input Method</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Automatic Input - Drag & Drop */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardContent className="p-8 flex flex-col items-center text-center">
              <div className="flex items-center justify-center w-16 h-16 mb-4 text-white bg-[#3C493F] rounded-full">
                <Upload className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold text-[#3C493F] mb-3">Automatic Input</h2>
              <p className="text-[#3C493F] mb-6">Upload your EOB document and let AI extract the information</p>

              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                className={`w-full border-2 border-dashed rounded-lg p-8 transition-colors ${
                  isDragging ? "border-[#3C493F] bg-[#3C493F]/5" : "border-gray-300"
                } cursor-pointer`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="file-upload"
                  disabled={isLoading}
                />
                <label htmlFor="file-upload" className="cursor-pointer w-full h-full block">
                  <div className="flex flex-col items-center">
                    <Upload className="w-12 h-12 text-[#3C493F] mb-2" />
                    <p className="text-[#3C493F] font-medium">Drop PNG file here</p>
                    <p className="text-sm text-gray-500 mt-1">or click to browse</p>
                  </div>
                </label>
              </div>
            </CardContent>
          </Card>

          {/* Manual Input */}
          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={handleManualInput}>
            <CardContent className="p-8 flex flex-col items-center text-center">
              <div className="flex items-center justify-center w-16 h-16 mb-4 text-white bg-[#3C493F] rounded-full">
                <FileInput className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold text-[#3C493F] mb-3">Manual Input</h2>
              <p className="text-[#3C493F] mb-6">Enter your EOB and bill information manually</p>
              <Button className="bg-[#3C493F] hover:bg-[#3C493F]/90 w-full" onClick={handleManualInput}>
                Use Manual Input
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
