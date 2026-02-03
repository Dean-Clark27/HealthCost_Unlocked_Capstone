"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Trash2, Plus } from "lucide-react"

interface BillFormProps {
  onSubmit: (data: any) => void
  initialData?: any
}

export function BillForm({ onSubmit, initialData }: BillFormProps) {
  // Helper function to round to 2 decimal places
  const roundToTwoDecimals = (num: number): number => {
    return Math.round((num + Number.EPSILON) * 100) / 100
  }

  const [formData, setFormData] = useState(
    initialData || {
      procedures: [
        {
          id: 1,
          description: "",
          charge: 0,
        },
      ],
      totalAmount: 0,
    },
  )

  const handleProcedureChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    const numericFields = ["charge"]

    const updatedProcedures = [...formData.procedures]
    updatedProcedures[index] = {
      ...updatedProcedures[index],
      [name]: numericFields.includes(name) ? roundToTwoDecimals(Number.parseFloat(value) || 0) : value,
    }

    setFormData({
      ...formData,
      procedures: updatedProcedures,
    })
  }

  const handleTotalAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      totalAmount: roundToTwoDecimals(Number.parseFloat(e.target.value) || 0),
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
          description: "",
          charge: 0,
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

  // Format currency for display
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)
  }

  return (
    <form id="bill-form" onSubmit={handleSubmit}>
      <div className="mb-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-[#3C493F]">Procedures & Charges</h3>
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

          <div className="grid grid-cols-1 gap-4">
            <div>
              <Label htmlFor={`description-${index}`} className="text-[#3C493F]">
                Description
              </Label>
              <Input
                id={`description-${index}`}
                name="description"
                value={procedure.description}
                onChange={(e) => handleProcedureChange(index, e)}
                placeholder="e.g., Office Visit"
                className="bg-white"
              />
            </div>

            <div>
              <Label htmlFor={`charge-${index}`} className="text-[#3C493F]">
                Charge ($)
              </Label>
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
          </div>
        </div>
      ))}

      <div className="p-4 mt-6 bg-white rounded-lg border border-gray-200">
        <div>
          <Label htmlFor="totalAmount" className="text-base font-medium text-[#3C493F]">
            Total Amount on Bill ($)
          </Label>
          <p className="text-sm text-[#3C493F] mb-2">Enter the final amount shown on your bill</p>
          <Input
            id="totalAmount"
            name="totalAmount"
            type="number"
            step="0.01"
            min="0"
            value={formData.totalAmount || ""}
            onChange={handleTotalAmountChange}
            placeholder="0.00"
            className="text-lg bg-white"
          />
        </div>
      </div>
    </form>
  )
}
