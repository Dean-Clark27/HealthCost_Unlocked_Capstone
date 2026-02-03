"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, AlertTriangle, CheckCircle, ChevronDown, ChevronUp } from "lucide-react"
import { ProcedureAnalysis } from "@/components/procedure-analysis"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Logo } from "@/components/logo"
import { getProcedureDescription, getProcedureSummary } from "@/lib/procedure-lookup"

export default function AnalysisPage() {
  // State for data and UI
  const [eobData, setEobData] = useState<any>(null)
  const [billData, setBillData] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("calculations")
  // Track which procedure summaries are expanded
  // TEMPORARY: This state is for demo purposes only and should be replaced with actual functionality
  const [expandedSummaries, setExpandedSummaries] = useState<Record<number, boolean>>({})

  // Update the error state type definition
  const [errorDetails, setErrorDetails] = useState<{
    hasBillError: boolean
    hasNegotiatedAmountErrors: boolean
    errorType: string
    difference: number
    negotiatedAmountErrors: Array<{ procedureId: number; calculated: number; allowed: number }>
  }>({
    hasBillError: false,
    hasNegotiatedAmountErrors: false,
    errorType: "",
    difference: 0,
    negotiatedAmountErrors: [],
  })

  // Load data from localStorage on component mount
  useEffect(() => {
    const storedEobData = localStorage.getItem("eobData")
    const storedBillData = localStorage.getItem("billData")

    if (storedEobData) {
      setEobData(JSON.parse(storedEobData))
    }

    if (storedBillData) {
      setBillData(JSON.parse(storedBillData))
    }

    setIsLoading(false)
  }, [])

  // Check for errors once data is loaded
  useEffect(() => {
    if (eobData && billData) {
      checkForErrors()
    }
  }, [eobData, billData])

  // Helper function to round to 2 decimal places
  const roundToTwoDecimals = (num: number): number => {
    return Math.round((num + Number.EPSILON) * 100) / 100
  }

  // Format currency for display
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)
  }

  const getProcedureDisplayName = (code: string) => {
    const description = getProcedureDescription(code)
    return description || "Unnamed Procedure"
  }

  // TEMPORARY: Toggle procedure summary visibility
  const toggleProcedureSummary = (procedureId: number) => {
    setExpandedSummaries((prev) => ({
      ...prev,
      [procedureId]: !prev[procedureId],
    }))
  }

  // Calculate totals for the cost breakdown
  const calculateTotals = () => {
    if (!eobData) return { deductible: 0, coinsurance: 0, copay: 0, finalCost: 0, billTotal: 0 }

    return eobData.procedures.reduce(
      (
        totals: { deductible: number; coinsurance: number; copay: number; finalCost: number; billTotal: number },
        procedure: any,
      ) => {
        // Use the allowed amount from the EOB for calculations
        const negotiatedAmount = roundToTwoDecimals(procedure.allowedAmount || 0)
        // Calculate balance correctly, defaulting to 0 if any values are missing
        const balance = roundToTwoDecimals(
          Math.max(0, negotiatedAmount - (procedure.copay || 0) - (procedure.deductibleAmount || 0)),
        )
        // Calculate coinsurance correctly
        const coinsurance = roundToTwoDecimals(balance * ((100 - (procedure.paidAt || 0)) / 100))
        // Calculate final costs
        const procedureFinalCost = roundToTwoDecimals((procedure.deductibleAmount || 0) + coinsurance) // Without copay
        const totalResponsibility = roundToTwoDecimals(
          (procedure.deductibleAmount || 0) + coinsurance + (procedure.copay || 0),
        ) // With copay

        return {
          deductible: roundToTwoDecimals(totals.deductible + (procedure.deductibleAmount || 0)),
          coinsurance: roundToTwoDecimals(totals.coinsurance + coinsurance),
          copay: roundToTwoDecimals(totals.copay + (procedure.copay || 0)),
          finalCost: roundToTwoDecimals(totals.finalCost + totalResponsibility), // Total responsibility includes copay
          billTotal: roundToTwoDecimals(totals.billTotal + procedureFinalCost), // Bill total excludes copay
        }
      },
      { deductible: 0, coinsurance: 0, copay: 0, finalCost: 0, billTotal: 0 },
    )
  }

  // Update the checkForErrors function to detect negotiated amount discrepancies
  const checkForErrors = () => {
    const totals = calculateTotals()
    const billTotal = roundToTwoDecimals(billData?.totalAmount || 0)

    // Calculate the difference between bill and calculated amount
    const difference = roundToTwoDecimals(billTotal - totals.billTotal)

    // Only check for copay difference if there's an actual difference
    const hasBillDifference = Math.abs(difference) > 0.01
    const isCopayDifference = hasBillDifference && Math.abs(difference - totals.copay) < 0.01 && totals.copay > 0

    // Check for negotiated amount discrepancies
    const negotiatedAmountErrors = eobData.procedures
      .filter((procedure: any) => {
        const calculatedAmount = roundToTwoDecimals((procedure.charge || 0) - (procedure.discountAmount || 0))
        return Math.abs(calculatedAmount - (procedure.allowedAmount || 0)) > 0.01
      })
      .map((procedure: any) => ({
        procedureId: procedure.id,
        calculated: roundToTwoDecimals((procedure.charge || 0) - (procedure.discountAmount || 0)),
        allowed: roundToTwoDecimals(procedure.allowedAmount || 0),
      }))

    const hasNegotiatedAmountErrors = negotiatedAmountErrors.length > 0

    // Set error details
    setErrorDetails({
      hasBillError: hasBillDifference,
      hasNegotiatedAmountErrors: hasNegotiatedAmountErrors,
      errorType: isCopayDifference ? "copay" : hasBillDifference ? "unexplained" : "",
      difference: difference,
      negotiatedAmountErrors: negotiatedAmountErrors,
    })
  }

  const totals = calculateTotals()

  // Show loading state while data is being fetched
  if (isLoading) {
    return (
      <div className="container flex items-center justify-center min-h-screen px-4 py-12 mx-auto">
        <div className="text-center">
          <div className="inline-block w-8 h-8 border-4 rounded-full border-t-[#3C493F] border-r-transparent border-b-[#3C493F] border-l-transparent animate-spin"></div>
          <p className="mt-4 text-[#3C493F]">Loading analysis...</p>
        </div>
      </div>
    )
  }

  // Show error state if no EOB data is found
  if (!eobData) {
    return (
      <div className="container px-4 py-12 mx-auto">
        <div className="max-w-md mx-auto text-center">
          <h1 className="mb-4 text-2xl font-bold text-[#3C493F]">No Data Found</h1>
          <p className="mb-6 text-[#3C493F]">
            We couldn't find your EOB data. Please go back and enter your information.
          </p>
          <Link href="/input">
            <Button className="bg-[#3C493F] hover:bg-[#3C493F]/90">Enter Healthcare Data</Button>
          </Link>
        </div>
      </div>
    )
  }

  // Determine if there are any errors to show
  const hasAnyErrors = errorDetails.hasBillError || errorDetails.hasNegotiatedAmountErrors

  return (
    <div className="container px-4 py-12 mx-auto">
      {/* Logo and page header */}
      <div className="flex flex-col items-center mb-8">
        <div className="w-full flex justify-between items-center mb-4">
          <Link href="/input">
            <Button variant="ghost" size="sm" className="text-[#3C493F]">
              <ArrowLeft className="w-4 h-4 mr-2" /> Edit Data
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
        <h1 className="text-3xl font-bold text-center text-[#3C493F] mb-4">Your Cost Analysis</h1>
      </div>

      <div className="max-w-4xl mx-auto">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6 bg-[#B3BFB8]">
            <TabsTrigger
              value="calculations"
              className="data-[state=active]:bg-white data-[state=active]:text-[#3C493F]"
            >
              Calculations
            </TabsTrigger>
            <TabsTrigger value="breakdown" className="data-[state=active]:bg-white data-[state=active]:text-[#3C493F]">
              Cost Breakdown
            </TabsTrigger>
            <TabsTrigger value="errors" className="data-[state=active]:bg-white data-[state=active]:text-[#3C493F]">
              Potential Errors
            </TabsTrigger>
          </TabsList>

          {/* Calculations Tab */}
          <TabsContent value="calculations" className="space-y-8">
            {/* Individual procedure analysis cards */}
            {eobData.procedures.map((procedure: any) => (
              <Card key={procedure.id}>
                <CardHeader className="flex flex-row items-start justify-between">
                  <CardTitle className="text-[#3C493F]">
                    {/* Replaced mock procedure name with CSV-based lookup */}
                    Procedure: {getProcedureDisplayName(procedure.procedureCode)}
                  </CardTitle>

                  {/* TEMPORARY: Procedure Summary button for demo purposes */}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-[#3C493F] flex items-center"
                    onClick={() => toggleProcedureSummary(procedure.id)}
                  >
                    Procedure Summary
                    {expandedSummaries[procedure.id] ? (
                      <ChevronUp className="ml-1 h-4 w-4" />
                    ) : (
                      <ChevronDown className="ml-1 h-4 w-4" />
                    )}
                  </Button>
                </CardHeader>

                {expandedSummaries[procedure.id] && (
                  <div className="px-6 pb-2 -mt-2">
                    <div className="p-3 bg-white rounded-lg border border-gray-200 mb-4">
                      <p className="text-[#3C493F] text-sm">{getProcedureSummary(procedure.procedureCode)}</p>
                    </div>
                  </div>
                )}

                <CardContent>
                  <ProcedureAnalysis procedure={procedure} />
                </CardContent>
              </Card>
            ))}

            {/* Total Billed Amount section */}
            <Card className={errorDetails.hasBillError ? "border-red-500" : ""}>
              <CardHeader>
                <CardTitle className="flex items-center text-[#3C493F]">
                  Total Billed Amount
                  {errorDetails.hasBillError && (
                    <span className="ml-2 text-red-500">
                      <AlertTriangle className="inline-block w-5 h-5" />
                    </span>
                  )}
                </CardTitle>
                {errorDetails.hasBillError && (
                  <p className="text-sm text-red-500">
                    Warning: This calculated amount doesn't match your bill. See the "Potential Errors" tab for details.
                  </p>
                )}
                {errorDetails.hasNegotiatedAmountErrors && !errorDetails.hasBillError && (
                  <p className="text-sm text-amber-500">
                    Note: We found some calculation discrepancies. See the "Potential Errors" tab for details.
                  </p>
                )}
              </CardHeader>
              <CardContent>
                <div className="p-4 bg-white rounded-lg">
                  <div className="space-y-4">
                    {eobData.procedures.map((procedure: any, index: number) => {
                      // Use the allowed amount from the EOB for calculations
                      const negotiatedAmount = roundToTwoDecimals(procedure.allowedAmount || 0)
                      // Calculate balance correctly, defaulting to 0 if any values are missing
                      const balance = roundToTwoDecimals(
                        Math.max(0, negotiatedAmount - (procedure.copay || 0) - (procedure.deductibleAmount || 0)),
                      )
                      // Calculate coinsurance correctly
                      const coinsurance = roundToTwoDecimals(balance * ((100 - (procedure.paidAt || 0)) / 100))
                      // Calculate final cost without copay
                      const finalCost = roundToTwoDecimals((procedure.deductibleAmount || 0) + coinsurance)

                      return (
                        <div key={index} className="flex justify-between">
                          {/* Replaced mock procedure name with CSV-based lookup */}
                          <span className="font-medium">
                            {getProcedureDisplayName(procedure.procedureCode) || `Procedure ${procedure.id}`}:
                          </span>
                          <span className="font-bold">{formatCurrency(finalCost)}</span>
                        </div>
                      )
                    })}

                    <div className="pt-4 mt-4 border-t border-gray-200 dark:border-gray-700">
                      <div className="flex justify-between">
                        <span className="text-xl font-semibold">Total Amount on Your Bill:</span>
                        <span className="text-2xl font-bold text-[#3C493F]">{formatCurrency(totals.billTotal)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Cost Breakdown Tab */}
          <TabsContent value="breakdown">
            <Card>
              <CardHeader>
                <CardTitle className="text-[#3C493F]">Cost Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="p-4 bg-white rounded-lg">
                  <h3 className="mb-4 text-lg font-semibold text-[#3C493F]">Your Responsibility Components</h3>

                  {/* Deductible section */}
                  <div className="mb-4 p-3 bg-white rounded-lg shadow-sm border border-gray-200">
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="font-medium text-[#3C493F]">Deductible</h4>
                        <p className="text-sm text-[#3C493F]">
                          Amount applied to your annual deductible before insurance coverage begins
                        </p>
                      </div>
                      <span className="text-xl font-bold text-purple-600 dark:text-purple-400">
                        {formatCurrency(totals.deductible)}
                      </span>
                    </div>
                  </div>

                  {/* Coinsurance section */}
                  <div className="mb-4 p-3 bg-white rounded-lg shadow-sm border border-gray-200">
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="font-medium text-[#3C493F]">Coinsurance</h4>
                        <p className="text-sm text-[#3C493F]">
                          Your percentage of costs after your deductible has been met
                        </p>
                      </div>
                      <span className="text-xl font-bold text-purple-600 dark:text-purple-400">
                        {formatCurrency(totals.coinsurance)}
                      </span>
                    </div>
                  </div>

                  {/* Copay section - only show if there are copays */}
                  {totals.copay > 0 && (
                    <div className="mb-4 p-3 bg-white rounded-lg shadow-sm border border-gray-200">
                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="font-medium text-[#3C493F]">Copay</h4>
                          <p className="text-sm text-[#3C493F]">
                            Fixed amount you pay for covered services (usually paid at time of service)
                          </p>
                        </div>
                        <span className="text-xl font-bold text-blue-600 dark:text-blue-400">
                          {formatCurrency(totals.copay)}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Total section with explanation */}
                  <div className="p-4 mt-6 bg-white rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="text-lg font-semibold text-[#3C493F]">Your Total Responsibility</h4>
                      <span className="text-2xl font-bold text-[#3C493F]">{formatCurrency(totals.finalCost)}</span>
                    </div>
                    <p className="text-sm text-[#3C493F] italic">Includes what you may have already paid</p>
                    <div className="text-sm text-[#3C493F] mt-2">
                      <p className="mb-2">
                        This is your total financial responsibility for all procedures. It includes:
                      </p>
                      <ul className="list-disc pl-5 space-y-1">
                        <li>
                          <strong>Deductible ({formatCurrency(totals.deductible)})</strong> and
                          <strong> Coinsurance ({formatCurrency(totals.coinsurance)})</strong>: These amounts will
                          appear on your bill.
                        </li>
                        {totals.copay > 0 && (
                          <li>
                            <strong>Copay ({formatCurrency(totals.copay)})</strong>: This amount was likely already paid
                            at the time of service.
                          </li>
                        )}
                      </ul>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Potential Errors Tab */}
          <TabsContent value="errors">
            <Card>
              <CardHeader>
                <CardTitle className="text-[#3C493F]">Potential Billing Errors</CardTitle>
              </CardHeader>
              <CardContent>
                {!billData ? (
                  <Alert className="bg-white text-[#3C493F] border-[#3C493F]">
                    <AlertTitle>No Bill Information</AlertTitle>
                    <AlertDescription>
                      You haven't entered your bill information yet. To check for potential errors, please go back and
                      enter your bill details.
                    </AlertDescription>
                  </Alert>
                ) : !hasAnyErrors ? (
                  <Alert className="bg-green-50 text-green-800 dark:bg-green-900/20 dark:text-green-400 border-green-200 dark:border-green-800">
                    <CheckCircle className="w-4 h-4" />
                    <AlertTitle>No Errors Found</AlertTitle>
                    <AlertDescription>
                      Great news! The amount on your bill ({formatCurrency(billData.totalAmount)}) matches our
                      calculated amount ({formatCurrency(totals.billTotal)}), and all calculations appear correct.
                    </AlertDescription>
                  </Alert>
                ) : (
                  <div className="space-y-4">
                    {/* Bill amount errors */}
                    {errorDetails.hasBillError &&
                      (errorDetails.errorType === "copay" ? (
                        <Alert variant="destructive">
                          <AlertTriangle className="w-4 h-4" />
                          <AlertTitle>Copay Not Accounted For</AlertTitle>
                          <AlertDescription>
                            <p className="mb-2">
                              Your bill amount ({formatCurrency(billData.totalAmount)}) is higher than our calculated
                              amount ({formatCurrency(totals.billTotal)}) by exactly your copay amount (
                              {formatCurrency(totals.copay)}
                              ).
                            </p>
                            <p>
                              This suggests that your bill includes the copay, which you may have already paid at the
                              time of service. Contact your provider to confirm whether your copay payment has been
                              applied to your bill.
                            </p>
                          </AlertDescription>
                        </Alert>
                      ) : (
                        <Alert variant="destructive">
                          <AlertTriangle className="w-4 h-4" />
                          <AlertTitle>Unexplained Discrepancy</AlertTitle>
                          <AlertDescription>
                            <p className="mb-2">
                              Your bill amount ({formatCurrency(billData.totalAmount)}){" "}
                              {errorDetails.difference > 0 ? "exceeds" : "is less than"} our calculated amount (
                              {formatCurrency(totals.billTotal)}) by {formatCurrency(Math.abs(errorDetails.difference))}
                              .
                            </p>
                            <p>
                              This difference cannot be explained by standard billing practices. We recommend contacting
                              your healthcare provider's billing department to request an itemized bill and explanation
                              of charges.
                            </p>
                          </AlertDescription>
                        </Alert>
                      ))}

                    {/* Negotiated amount errors */}
                    {errorDetails.hasNegotiatedAmountErrors && (
                      <Alert className="bg-amber-50 text-amber-800 dark:bg-amber-900/20 dark:text-amber-400 border-amber-200 dark:border-amber-800">
                        <AlertTriangle className="w-4 h-4" />
                        <AlertTitle>Negotiated Amount Discrepancy</AlertTitle>
                        <AlertDescription>
                          <p className="mb-2">
                            We found discrepancies between the calculated negotiated amounts (charge - discount) and the
                            allowed amounts on your EOB:
                          </p>
                          <ul className="list-disc pl-5 space-y-1">
                            {errorDetails.negotiatedAmountErrors.map((error, index) => (
                              <li key={index}>
                                Procedure #{error.procedureId}: Calculated amount ({formatCurrency(error.calculated)})
                                doesn't match allowed amount ({formatCurrency(error.allowed)})
                              </li>
                            ))}
                          </ul>
                          <p className="mt-2">
                            This could indicate errors in how your insurance processed the claim or in the information
                            provided. We're using the allowed amounts from your EOB for our calculations.
                          </p>
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
