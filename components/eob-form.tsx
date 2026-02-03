"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Trash2, Plus, HelpCircle } from "lucide-react"
import { EnhancedTooltip } from "@/components/ui/enhanced-tooltip"

interface EOBFormProps {
  onSubmit: (data: any) => void
  initialData?: any
}

export function EOBForm({ onSubmit, initialData }: EOBFormProps) {
  // Helper function to round to 2 decimal places
  const roundToTwoDecimals = (num: number): number => {
    return Math.round((num + Number.EPSILON) * 100) / 100
  }

  const [formData, setFormData] = useState(
    initialData || {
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
          paidAt: 100, // Default to 100%
        },
      ],
    },
  )

  const handleProcedureChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    const numericFields = [
      "charge",
      "discountAmount",
      "allowedAmount",
      "copay",
      "deductibleAmount",
      "balance",
      "paidAt",
    ]

    const updatedProcedures = [...formData.procedures]
    updatedProcedures[index] = {
      ...updatedProcedures[index],
      [name]: numericFields.includes(name) ? Number.parseFloat(value) || 0 : value,
    }

    // Auto-calculate allowedAmount as charge - discountAmount
    if (name === "charge" || name === "discountAmount") {
      const charge = name === "charge" ? Number.parseFloat(value) || 0 : updatedProcedures[index].charge
      const discountAmount =
        name === "discountAmount" ? Number.parseFloat(value) || 0 : updatedProcedures[index].discountAmount
      updatedProcedures[index].allowedAmount = roundToTwoDecimals(charge - discountAmount)
    }

    // Auto-calculate balance as allowedAmount - copay - deductibleAmount
    if (name === "allowedAmount" || name === "copay" || name === "deductibleAmount") {
      const allowedAmount =
        name === "allowedAmount" ? Number.parseFloat(value) || 0 : updatedProcedures[index].allowedAmount

      const copay = name === "copay" ? Number.parseFloat(value) || 0 : updatedProcedures[index].copay

      const deductibleAmount =
        name === "deductibleAmount" ? Number.parseFloat(value) || 0 : updatedProcedures[index].deductibleAmount

      updatedProcedures[index].balance = roundToTwoDecimals(Math.max(0, allowedAmount - copay - deductibleAmount))
    }

    setFormData({
      ...formData,
      procedures: updatedProcedures,
    })
  }

  const addProcedure = () => {
    const newId = formData.procedures.length > 0 ? Math.max(...formData.procedures.map((p: any) => p.id)) + 1 : 1

    setFormData({
      ...formData,
      procedures: [
        ...formData.procedures,
        {
          id: newId,
          procedureCode: "",
          charge: 0,
          discountAmount: 0,
          allowedAmount: 0,
          copay: 0,
          deductibleAmount: 0,
          balance: 0,
          paidAt: 100,
        },
      ],
    })
  }

  const removeProcedure = (index: number) => {
    if (formData.procedures.length <= 1) return

    const updatedProcedures = [...formData.procedures]
    updatedProcedures.splice(index, 1)

    setFormData({
      ...formData,
      procedures: updatedProcedures,
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <form id="eob-form" onSubmit={handleSubmit}>
      <div className="mb-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-[#3C493F]">Procedures & Costs</h3>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addProcedure}
            className="border-[#3C493F] text-[#3C493F]"
          >
            <Plus className="w-4 h-4 mr-1" /> Add Procedure
          </Button>
        </div>
      </div>

      {formData.procedures.map((procedure: any, index: number) => (
        <div key={procedure.id} className="p-4 mb-6 border rounded-lg border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-medium text-[#3C493F]">Procedure #{index + 1}</h4>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => removeProcedure(index)}
              disabled={formData.procedures.length <= 1}
              className="text-[#3C493F]"
            >
              <Trash2 className="w-4 h-4 text-red-500" />
            </Button>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex items-center mb-1">
                <Label htmlFor={`procedureCode-${index}`} className="text-[#3C493F]">
                  Procedure Code
                </Label>
                <EnhancedTooltip
                  trigger={
                    <Button variant="ghost" size="sm" className="p-0 h-auto ml-1" type="button">
                      <HelpCircle className="w-4 h-4 text-[#3C493F]" />
                    </Button>
                  }
                  content={
                    <p className="text-xs">
                      The CPT or HCPCS code for the procedure (e.g., 99213 for a standard office visit)
                    </p>
                  }
                />
              </div>
              <Input
                id={`procedureCode-${index}`}
                name="procedureCode"
                value={procedure.procedureCode}
                onChange={(e) => handleProcedureChange(index, e)}
                placeholder="e.g., 99213"
                className="bg-white"
              />
            </div>

            <div>
              <div className="flex items-center mb-1">
                <Label htmlFor={`charge-${index}`} className="text-[#3C493F]">
                  Charge ($)
                </Label>
                <EnhancedTooltip
                  trigger={
                    <Button variant="ghost" size="sm" className="p-0 h-auto ml-1" type="button">
                      <HelpCircle className="w-4 h-4 text-[#3C493F]" />
                    </Button>
                  }
                  content={<p className="text-xs">The original amount billed by your healthcare provider</p>}
                />
              </div>
              <Input
                id={`charge-${index}`}
                name="charge"
                type="number"
                step="0.01"
                min="0"
                value={procedure.charge || ""}
                onChange={(e) => handleProcedureChange(index, e)}
                placeholder="0.00"
                className="bg-white"
              />
            </div>

            <div>
              <div className="flex items-center mb-1">
                <Label htmlFor={`discountAmount-${index}`} className="text-[#3C493F]">
                  Discount Amount ($)
                </Label>
                <EnhancedTooltip
                  trigger={
                    <Button variant="ghost" size="sm" className="p-0 h-auto ml-1" type="button">
                      <HelpCircle className="w-4 h-4 text-[#3C493F]" />
                    </Button>
                  }
                  content={<p className="text-xs">The amount discounted due to your insurance's negotiated rates</p>}
                />
              </div>
              <Input
                id={`discountAmount-${index}`}
                name="discountAmount"
                type="number"
                step="0.01"
                min="0"
                value={procedure.discountAmount || ""}
                onChange={(e) => handleProcedureChange(index, e)}
                placeholder="0.00"
                className="bg-white"
              />
            </div>

            <div>
              <div className="flex items-center mb-1">
                <Label htmlFor={`allowedAmount-${index}`} className="text-[#3C493F]">
                  Allowed Amount ($)
                </Label>
                <EnhancedTooltip
                  trigger={
                    <Button variant="ghost" size="sm" className="p-0 h-auto ml-1" type="button">
                      <HelpCircle className="w-4 h-4 text-[#3C493F]" />
                    </Button>
                  }
                  content={
                    <p className="text-xs">The amount your insurance allows for this procedure (Charge - Discount)</p>
                  }
                />
              </div>
              <Input
                id={`allowedAmount-${index}`}
                name="allowedAmount"
                type="number"
                step="0.01"
                min="0"
                value={procedure.allowedAmount || ""}
                onChange={(e) => handleProcedureChange(index, e)}
                placeholder="0.00"
                //className="bg-whi
                className="bg-gray-50 dark:bg-gray-800"

              />
            </div>

            <div>
              <div className="flex items-center mb-1">
                <Label htmlFor={`copay-${index}`} className="text-[#3C493F]">
                  Copay ($)
                </Label>
                <EnhancedTooltip
                  trigger={
                    <Button variant="ghost" size="sm" className="p-0 h-auto ml-1" type="button">
                      <HelpCircle className="w-4 h-4 text-[#3C493F]" />
                    </Button>
                  }
                  content={<p className="text-xs">Fixed amount you pay for this service</p>}
                />
              </div>
              <Input
                id={`copay-${index}`}
                name="copay"
                type="number"
                step="0.01"
                min="0"
                value={procedure.copay || ""}
                onChange={(e) => handleProcedureChange(index, e)}
                placeholder="0.00"
                className="bg-white"
              />
            </div>

            <div>
              <div className="flex items-center mb-1">
                <Label htmlFor={`deductibleAmount-${index}`} className="text-[#3C493F]">
                  Deductible Amount ($)
                </Label>
                <EnhancedTooltip
                  trigger={
                    <Button variant="ghost" size="sm" className="p-0 h-auto ml-1" type="button">
                      <HelpCircle className="w-4 h-4 text-[#3C493F]" />
                    </Button>
                  }
                  content={<p className="text-xs">Amount applied to your annual deductible</p>}
                />
              </div>
              <Input
                id={`deductibleAmount-${index}`}
                name="deductibleAmount"
                type="number"
                step="0.01"
                min="0"
                value={procedure.deductibleAmount || ""}
                onChange={(e) => handleProcedureChange(index, e)}
                placeholder="0.00"
                className="bg-white"
              />
            </div>

            <div>
              <div className="flex items-center mb-1">
                <Label htmlFor={`balance-${index}`} className="text-[#3C493F]">
                  Balance ($)
                </Label>
                <EnhancedTooltip
                  trigger={
                    <Button variant="ghost" size="sm" className="p-0 h-auto ml-1" type="button">
                      <HelpCircle className="w-4 h-4 text-[#3C493F]" />
                    </Button>
                  }
                  content={
                    <p className="text-xs">
                      Remaining amount after copay and deductible (Allowed Amount - Copay - Deductible)
                    </p>
                  }
                />
              </div>
              <Input
                id={`balance-${index}`}
                name="balance"
                type="number"
                step="0.01"
                min="0"
                value={procedure.balance || ""}
                onChange={(e) => handleProcedureChange(index, e)}
                placeholder="0.00"
                className="bg-gray-50 dark:bg-gray-800"

              />
            </div>

            <div>
              <div className="flex items-center mb-1">
                <Label htmlFor={`paidAt-${index}`} className="text-[#3C493F]">
                  Paid At (%)
                </Label>
                <EnhancedTooltip
                  trigger={
                    <Button variant="ghost" size="sm" className="p-0 h-auto ml-1" type="button">
                      <HelpCircle className="w-4 h-4 text-[#3C493F]" />
                    </Button>
                  }
                  content={
                    <p className="text-xs">
                      Percentage your insurance pays of the remaining balance (e.g., 80% for 80/20 coverage)
                    </p>
                  }
                />
              </div>
              <Input
                id={`paidAt-${index}`}
                name="paidAt"
                type="number"
                step="1"
                min="0"
                max="100"
                value={procedure.paidAt || ""}
                onChange={(e) => handleProcedureChange(index, e)}
                placeholder="100"
                className="bg-white"
              />
            </div>
          </div>
        </div>
      ))}
    </form>
  )
}
