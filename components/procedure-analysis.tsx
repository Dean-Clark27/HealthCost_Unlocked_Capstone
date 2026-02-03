"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChevronDown, ChevronUp, AlertTriangle } from "lucide-react"

interface ProcedureAnalysisProps {
  procedure: {
    procedureCode: string
    charge: number
    discountAmount: number
    allowedAmount: number
    copay: number
    deductibleAmount: number
    balance: number
    paidAt: number
  }
}

export function ProcedureAnalysis({ procedure }: ProcedureAnalysisProps) {
  // State to track if detailed calculations are shown
  const [showDetails, setShowDetails] = useState(false)

  // Helper function to round to 2 decimal places
  const roundToTwoDecimals = (num: number): number => {
    return Math.round((num + Number.EPSILON) * 100) / 100
  }

  // Calculate the values with proper rounding
  const calculatedNegotiatedAmount = roundToTwoDecimals((procedure.charge || 0) - (procedure.discountAmount || 0))
  const negotiatedAmount = roundToTwoDecimals(procedure.allowedAmount || 0) // Use the user-inputted allowed amount
  const hasNegotiatedAmountDiscrepancy = Math.abs(calculatedNegotiatedAmount - negotiatedAmount) > 0.01
  // Handle potentially malformed inputs by ensuring we don't get negative values
  const balance = roundToTwoDecimals(
    Math.max(0, negotiatedAmount - (procedure.copay || 0) - (procedure.deductibleAmount || 0)),
  )
  const coinsurance = roundToTwoDecimals(balance * ((100 - (procedure.paidAt || 0)) / 100))
  const finalCost = roundToTwoDecimals((procedure.deductibleAmount || 0) + coinsurance) // Copay not included in final cost for individual procedures

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)
  }

  return (
    <div className="space-y-6">
      {/* Final calculation summary - always visible */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-[#3C493F]">Calculation Summary</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowDetails(!showDetails)}
              className="flex items-center text-[#3C493F]"
            >
              {showDetails ? (
                <>
                  Hide calculations <ChevronUp className="ml-1 h-4 w-4" />
                </>
              ) : (
                <>
                  See calculations <ChevronDown className="ml-1 h-4 w-4" />
                </>
              )}
            </Button>
          </div>

          {/* Only show the green box if details are not shown */}
          {!showDetails && (
            <div className="p-3 bg-white rounded-lg">
              <p className="font-medium text-[#3C493F]">Your Final Cost</p>
              <div className="flex items-center justify-between mt-2">
                <span className="text-[#3C493F]">Deductible Amount</span>
                <span className="font-bold text-purple-600">{formatCurrency(procedure.deductibleAmount || 0)}</span>
              </div>
              <div className="flex items-center justify-between mt-1">
                <span className="text-[#3C493F]">+ Coinsurance</span>
                <span className="font-bold text-purple-600">+ {formatCurrency(coinsurance)}</span>
              </div>
              <div className="flex items-center justify-between mt-1 pt-1 border-t border-gray-200">
                <span className="font-bold text-[#3C493F]">= Your Final Cost</span>
                <span className="font-bold text-lg text-[#3C493F]">{formatCurrency(finalCost)}</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detailed calculations - only visible when expanded */}
      {showDetails && (
        <Card>
          <CardContent className="p-4">
            <div className="space-y-4">
              {/* Step 1: Calculate Negotiated Amount */}
              <div className="p-3 bg-white rounded-lg">
                <p className="font-medium text-[#3C493F]">
                  Step 1: Calculate Negotiated Amount
                  {hasNegotiatedAmountDiscrepancy && (
                    <span className="ml-2 text-red-500">
                      <AlertTriangle className="inline-block w-4 h-4" />
                    </span>
                  )}
                </p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[#3C493F]">Charge</span>
                  <span className="text-[#3C493F]">{formatCurrency(procedure.charge || 0)}</span>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-[#3C493F]">- Discount Amount</span>
                  <span className="text-[#3C493F]">- {formatCurrency(procedure.discountAmount || 0)}</span>
                </div>
                <div className="flex items-center justify-between mt-1 pt-1 border-t border-gray-200">
                  <span className="font-medium text-[#3C493F]">= Negotiated Amount</span>
                  <span className={`font-medium ${hasNegotiatedAmountDiscrepancy ? "text-red-500" : "text-[#3C493F]"}`}>
                    {formatCurrency(calculatedNegotiatedAmount)}
                  </span>
                </div>
                {hasNegotiatedAmountDiscrepancy && (
                  <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-md dark:bg-red-900/20 dark:border-red-800">
                    <p className="text-sm text-red-600 dark:text-red-400">
                      <AlertTriangle className="inline-block w-3 h-3 mr-1" />
                      Discrepancy detected: Using allowed amount of {formatCurrency(negotiatedAmount)} from EOB instead.
                    </p>
                  </div>
                )}
              </div>

              {/* Step 2: Calculate Balance */}
              <div className="p-3 bg-white rounded-lg">
                <p className="font-medium text-[#3C493F]">Step 2: Calculate Balance</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[#3C493F]">Negotiated Amount</span>
                  <span className="text-[#3C493F]">{formatCurrency(negotiatedAmount)}</span>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-[#3C493F]">- Copay</span>
                  <span className="text-[#3C493F]">- {formatCurrency(procedure.copay || 0)}</span>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-[#3C493F]">- Deductible Amount</span>
                  <span className="font-bold text-purple-600">- {formatCurrency(procedure.deductibleAmount || 0)}</span>
                </div>
                <div className="flex items-center justify-between mt-1 pt-1 border-t border-gray-200">
                  <span className="font-medium text-[#3C493F]">= Balance</span>
                  <span className="font-medium text-[#3C493F]">{formatCurrency(balance)}</span>
                </div>
              </div>

              {/* Step 3: Calculate Coinsurance */}
              <div className="p-3 bg-white rounded-lg">
                <p className="font-medium text-[#3C493F]">Step 3: Calculate Coinsurance</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[#3C493F]">Balance</span>
                  <span className="text-[#3C493F]">{formatCurrency(balance)}</span>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-[#3C493F]">× (100% - {procedure.paidAt || 0}%)</span>
                  <span className="text-[#3C493F]">× {(100 - (procedure.paidAt || 0)) / 100}</span>
                </div>
                <div className="flex items-center justify-between mt-1 pt-1 border-t border-gray-200">
                  <span className="font-medium text-[#3C493F]">= Coinsurance</span>
                  <span className="font-bold text-purple-600">{formatCurrency(coinsurance)}</span>
                </div>
              </div>

              {/* Final calculation (green box) - shown at the bottom when details are visible */}
              <div className="p-3 bg-white rounded-lg">
                <p className="font-medium text-[#3C493F]">Your Final Cost</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[#3C493F]">Deductible Amount</span>
                  <span className="font-bold text-purple-600">{formatCurrency(procedure.deductibleAmount || 0)}</span>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-[#3C493F]">+ Coinsurance</span>
                  <span className="font-bold text-purple-600">+ {formatCurrency(coinsurance)}</span>
                </div>
                <div className="flex items-center justify-between mt-1 pt-1 border-t border-gray-200">
                  <span className="font-bold text-[#3C493F]">= Your Final Cost</span>
                  <span className="font-bold text-lg text-[#3C493F]">{formatCurrency(finalCost)}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
