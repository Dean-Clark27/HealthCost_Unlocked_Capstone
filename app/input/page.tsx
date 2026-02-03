"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { EOBForm } from "@/components/eob-form"
import { BillForm } from "@/components/bill-form"
import { Logo } from "@/components/logo"

export default function InputPage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState("eob")

  const [eobData, setEobData] = useState({
    procedures: [
      {
        id: 1,
        procedureCode: "",
        charge: 0,
        discountAmount: 0,
        allowedAmount: 0,
        copay: 0,
        deductibleAmount: 0,
        balance: 0,
        paidAt: 80, // Default to 80% as a common insurance coverage percentage
      },
    ],
  })

  const [billData, setBillData] = useState({
    procedures: [
      {
        id: 1,
        description: "",
        charge: 0,
      },
    ],
    totalAmount: 0,
  })

  useEffect(() => {
    console.log("[v0] Input page mounted, checking localStorage...")
    const storedEobData = localStorage.getItem("eobData")
    console.log("[v0] Found stored EOB data:", storedEobData)

    if (storedEobData) {
      const parsed = JSON.parse(storedEobData)
      console.log("[v0] Parsed EOB data:", parsed)
      setEobData(parsed)
    }
  }, [])

  const handleEOBSubmit = (data: any) => {
    setEobData(data)
    // Store the data in localStorage for the analysis page to use
    localStorage.setItem("eobData", JSON.stringify(data))
  }

  const handleBillSubmit = (data: any) => {
    setBillData(data)
    // Store the data in localStorage for the analysis page to use
    localStorage.setItem("billData", JSON.stringify(data))
  }

  // Add a function to handle tab changes that saves the current form data
  const handleTabChange = (value: string) => {
    // Save current form data before switching tabs
    if (activeTab === "eob") {
      document.getElementById("eob-form")?.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }))
    } else if (activeTab === "bill") {
      document.getElementById("bill-form")?.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }))
    }

    // Change the tab
    setActiveTab(value)
  }

  const handleContinue = () => {
    // Make sure both forms are submitted
    if (activeTab === "eob") {
      document.getElementById("eob-form")?.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }))
    } else {
      document.getElementById("bill-form")?.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }))
    }

    router.push("/analysis")
  }

  return (
    <div className="container px-4 py-12 mx-auto">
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
        <h1 className="mb-6 text-3xl font-bold text-center text-[#3C493F]">Enter Your Healthcare Information</h1>

        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6 bg-[#B3BFB8]">
            <TabsTrigger value="eob" className="data-[state=active]:bg-white data-[state=active]:text-[#3C493F]">
              EOB Information
            </TabsTrigger>
            <TabsTrigger value="bill" className="data-[state=active]:bg-white data-[state=active]:text-[#3C493F]">
              Bill Information
            </TabsTrigger>
          </TabsList>

          <TabsContent value="eob">
            <p className="mb-8 text-center text-[#3C493F]">
              Enter the details from your insurance Explanation of Benefits (EOB) to understand your healthcare costs.
            </p>

            <Card>
              <CardContent className="p-6">
                <EOBForm
                  key={JSON.stringify(eobData)}   // <— remount when data changes
                  onSubmit={handleEOBSubmit}
                  initialData={eobData}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="bill">
            <p className="mb-8 text-center text-[#3C493F]">
              Enter the details from your medical bill to compare with your EOB and identify any discrepancies.
            </p>

            <Card>
              <CardContent className="p-6">
                <BillForm onSubmit={handleBillSubmit} initialData={billData} />
              </CardContent>
            </Card>
          </TabsContent>

          <div className="flex justify-between mt-6">
            <Link href="/">
              <Button variant="outline" className="border-[#3C493F] text-[#3C493F] bg-transparent">
                Cancel
              </Button>
            </Link>
            <Button type="button" onClick={handleContinue} className="bg-[#3C493F] hover:bg-[#3C493F]/90">
              Analyze Costs <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </Tabs>

        <div className="p-4 mt-8 bg-white rounded-lg">
          <h3 className="mb-2 font-semibold text-[#3C493F]">Understanding Your Healthcare Documents</h3>
          <p className="text-sm text-[#3C493F]">
            Your Explanation of Benefits (EOB) shows how your insurance processed your claim, while your medical bill
            shows what the provider is charging you. Comparing these documents can help identify discrepancies and
            ensure you're paying the correct amount.
          </p>
        </div>
      </div>
    </div>
  )
}
