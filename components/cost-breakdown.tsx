import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { formatCurrency } from "@/lib/utils"

interface CostBreakdownProps {
  billData: any
  eobData: any
  summary: {
    totalBillAmount: number
    totalEobAllowed: number
    totalEobPatientPays: number
    insuranceSavings: number
    insurancePaid: number
    patientResponsibility: number
  }
}

export function CostBreakdown({ billData, eobData, summary }: CostBreakdownProps) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Cost Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="p-4 mb-6 bg-gray-50 rounded-lg dark:bg-gray-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 dark:text-gray-400">Original Charges:</span>
              <span className="text-lg font-semibold text-gray-900 dark:text-white">
                {formatCurrency(summary.totalBillAmount)}
              </span>
            </div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 dark:text-gray-400">Insurance Discount:</span>
              <span className="text-blue-600 dark:text-blue-400">- {formatCurrency(summary.insuranceSavings)}</span>
            </div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 dark:text-gray-400">Insurance Paid:</span>
              <span className="text-green-600 dark:text-green-400">- {formatCurrency(summary.insurancePaid)}</span>
            </div>
            <div className="h-px my-2 bg-gray-200 dark:bg-gray-700"></div>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-gray-900 dark:text-white">Your Responsibility:</span>
              <span className="text-xl font-bold text-gray-900 dark:text-white">
                {formatCurrency(summary.patientResponsibility)}
              </span>
            </div>
          </div>

          <div className="h-64 p-4 bg-gray-50 rounded-lg dark:bg-gray-800">
            <div className="flex flex-col h-full">
              <div className="flex items-end h-full space-x-8 justify-center">
                <div className="flex flex-col items-center">
                  <div
                    className="w-24 bg-gray-600 rounded-t-lg"
                    style={{ height: `${(summary.totalBillAmount / summary.totalBillAmount) * 100}%` }}
                  ></div>
                  <p className="mt-2 text-sm font-medium text-gray-900 dark:text-white">Original Charges</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">{formatCurrency(summary.totalBillAmount)}</p>
                </div>

                <div className="flex flex-col items-center">
                  <div
                    className="w-24 bg-blue-600 rounded-t-lg"
                    style={{ height: `${(summary.insuranceSavings / summary.totalBillAmount) * 100}%` }}
                  ></div>
                  <p className="mt-2 text-sm font-medium text-gray-900 dark:text-white">Insurance Discount</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">{formatCurrency(summary.insuranceSavings)}</p>
                </div>

                <div className="flex flex-col items-center">
                  <div
                    className="w-24 bg-green-600 rounded-t-lg"
                    style={{ height: `${(summary.insurancePaid / summary.totalBillAmount) * 100}%` }}
                  ></div>
                  <p className="mt-2 text-sm font-medium text-gray-900 dark:text-white">Insurance Paid</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">{formatCurrency(summary.insurancePaid)}</p>
                </div>

                <div className="flex flex-col items-center">
                  <div
                    className="w-24 bg-purple-600 rounded-t-lg"
                    style={{ height: `${(summary.patientResponsibility / summary.totalBillAmount) * 100}%` }}
                  ></div>
                  <p className="mt-2 text-sm font-medium text-gray-900 dark:text-white">Your Cost</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    {formatCurrency(summary.patientResponsibility)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Your Responsibility Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-gray-900 dark:text-white">Deductible</span>
                <span className="font-medium text-gray-900 dark:text-white">{formatCurrency(eobData.deductible)}</span>
              </div>
              <Progress value={(eobData.deductible / summary.patientResponsibility) * 100} className="h-2" />
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Amount applied to your annual deductible before insurance coverage begins.
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-gray-900 dark:text-white">Copay</span>
                <span className="font-medium text-gray-900 dark:text-white">{formatCurrency(eobData.copay)}</span>
              </div>
              <Progress value={(eobData.copay / summary.patientResponsibility) * 100} className="h-2" />
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Fixed amount you pay for covered healthcare services.
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-gray-900 dark:text-white">Coinsurance</span>
                <span className="font-medium text-gray-900 dark:text-white">{formatCurrency(eobData.coinsurance)}</span>
              </div>
              <Progress value={(eobData.coinsurance / summary.patientResponsibility) * 100} className="h-2" />
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Your percentage of costs after your deductible has been met.
              </p>
            </div>

            <div className="p-4 bg-purple-50 rounded-lg dark:bg-purple-900/20">
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-gray-900 dark:text-white">Total Patient Responsibility</span>
                <span className="font-bold text-gray-900 dark:text-white">
                  {formatCurrency(summary.patientResponsibility)}
                </span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                This is the total amount you're responsible for paying after insurance has processed your claim.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
