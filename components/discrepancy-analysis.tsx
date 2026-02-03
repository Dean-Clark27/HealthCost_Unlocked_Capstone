import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, CheckCircle, Info } from "lucide-react"
import { formatCurrency } from "@/lib/utils"

interface DiscrepancyAnalysisProps {
  discrepancies: Array<{
    type: string
    severity: string
    description: string
    billValue: number
    eobValue: number
    service?: string
  }>
}

export function DiscrepancyAnalysis({ discrepancies }: DiscrepancyAnalysisProps) {
  // Group discrepancies by severity
  const highSeverity = discrepancies.filter((d) => d.severity === "high")
  const mediumSeverity = discrepancies.filter((d) => d.severity === "medium")
  const lowSeverity = discrepancies.filter((d) => d.severity === "low")

  if (discrepancies.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Discrepancy Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <Alert className="bg-green-50 text-green-800 dark:bg-green-900/20 dark:text-green-400 border-green-200 dark:border-green-800">
            <CheckCircle className="w-4 h-4" />
            <AlertTitle>No Discrepancies Found</AlertTitle>
            <AlertDescription>
              Great news! We didn't find any discrepancies between your medical bill and EOB. The amounts match
              correctly, and you're being charged the correct amount.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Discrepancy Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <Alert className="mb-6" variant="destructive">
            <AlertTriangle className="w-4 h-4" />
            <AlertTitle>Discrepancies Found</AlertTitle>
            <AlertDescription>
              We found {discrepancies.length} potential issues between your bill and EOB. Review the details below and
              consider contacting your provider or insurance company.
            </AlertDescription>
          </Alert>

          {highSeverity.length > 0 && (
            <div className="mb-6">
              <h3 className="flex items-center mb-3 font-semibold text-red-600 dark:text-red-400">
                <Badge className="mr-2 bg-red-600">High</Badge> High Priority Issues
              </h3>
              <div className="space-y-3">
                {highSeverity.map((discrepancy, index) => (
                  <div
                    key={index}
                    className="p-4 border rounded-lg border-red-200 bg-red-50 dark:bg-red-900/10 dark:border-red-800"
                  >
                    <p className="mb-2 font-medium text-gray-900 dark:text-white">{discrepancy.description}</p>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="p-2 bg-white rounded dark:bg-gray-800">
                        <span className="block text-gray-500 dark:text-gray-400">On Bill:</span>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {formatCurrency(discrepancy.billValue)}
                        </span>
                      </div>
                      <div className="p-2 bg-white rounded dark:bg-gray-800">
                        <span className="block text-gray-500 dark:text-gray-400">On EOB:</span>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {formatCurrency(discrepancy.eobValue)}
                        </span>
                      </div>
                    </div>
                    <div className="mt-2 text-sm text-red-600 dark:text-red-400">
                      <strong>Difference:</strong>{" "}
                      {formatCurrency(Math.abs(discrepancy.billValue - discrepancy.eobValue))}
                    </div>
                    <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                      <strong>Recommended Action:</strong> Contact your healthcare provider's billing department and
                      reference
                      {discrepancy.service ? ` service "${discrepancy.service}"` : " this discrepancy"}.
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {mediumSeverity.length > 0 && (
            <div className="mb-6">
              <h3 className="flex items-center mb-3 font-semibold text-amber-600 dark:text-amber-400">
                <Badge className="mr-2 bg-amber-600">Medium</Badge> Medium Priority Issues
              </h3>
              <div className="space-y-3">
                {mediumSeverity.map((discrepancy, index) => (
                  <div
                    key={index}
                    className="p-4 border rounded-lg border-amber-200 bg-amber-50 dark:bg-amber-900/10 dark:border-amber-800"
                  >
                    <p className="mb-2 font-medium text-gray-900 dark:text-white">{discrepancy.description}</p>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="p-2 bg-white rounded dark:bg-gray-800">
                        <span className="block text-gray-500 dark:text-gray-400">On Bill:</span>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {formatCurrency(discrepancy.billValue)}
                        </span>
                      </div>
                      <div className="p-2 bg-white rounded dark:bg-gray-800">
                        <span className="block text-gray-500 dark:text-gray-400">On EOB:</span>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {formatCurrency(discrepancy.eobValue)}
                        </span>
                      </div>
                    </div>
                    <div className="mt-2 text-sm text-amber-600 dark:text-amber-400">
                      <strong>Difference:</strong>{" "}
                      {formatCurrency(Math.abs(discrepancy.billValue - discrepancy.eobValue))}
                    </div>
                    <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                      <strong>Recommended Action:</strong> Verify this information with your insurance company or
                      provider.
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {lowSeverity.length > 0 && (
            <div>
              <h3 className="flex items-center mb-3 font-semibold text-blue-600 dark:text-blue-400">
                <Badge className="mr-2 bg-blue-600">Low</Badge> Low Priority Issues
              </h3>
              <div className="space-y-3">
                {lowSeverity.map((discrepancy, index) => (
                  <div
                    key={index}
                    className="p-4 border rounded-lg border-blue-200 bg-blue-50 dark:bg-blue-900/10 dark:border-blue-800"
                  >
                    <p className="mb-2 font-medium text-gray-900 dark:text-white">{discrepancy.description}</p>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="p-2 bg-white rounded dark:bg-gray-800">
                        <span className="block text-gray-500 dark:text-gray-400">On Bill:</span>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {formatCurrency(discrepancy.billValue)}
                        </span>
                      </div>
                      <div className="p-2 bg-white rounded dark:bg-gray-800">
                        <span className="block text-gray-500 dark:text-gray-400">On EOB:</span>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {formatCurrency(discrepancy.eobValue)}
                        </span>
                      </div>
                    </div>
                    <div className="mt-2 text-sm text-blue-600 dark:text-blue-400">
                      <strong>Difference:</strong>{" "}
                      {formatCurrency(Math.abs(discrepancy.billValue - discrepancy.eobValue))}
                    </div>
                    <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                      <strong>Recommended Action:</strong> Monitor this issue, but it may not require immediate action.
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Common Discrepancy Types</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-3 border rounded-lg border-gray-200 dark:border-gray-700">
              <h4 className="flex items-center font-medium text-gray-900 dark:text-white">
                <Info className="w-4 h-4 mr-2 text-blue-600" />
                Duplicate Charges
              </h4>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                When the same service appears multiple times on your bill but only once on your EOB, or vice versa.
              </p>
            </div>

            <div className="p-3 border rounded-lg border-gray-200 dark:border-gray-700">
              <h4 className="flex items-center font-medium text-gray-900 dark:text-white">
                <Info className="w-4 h-4 mr-2 text-blue-600" />
                Missing Insurance Discounts
              </h4>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                When your bill charges the full amount without applying the negotiated insurance discount.
              </p>
            </div>

            <div className="p-3 border rounded-lg border-gray-200 dark:border-gray-700">
              <h4 className="flex items-center font-medium text-gray-900 dark:text-white">
                <Info className="w-4 h-4 mr-2 text-blue-600" />
                Incorrect Patient Responsibility
              </h4>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                When the amount you're asked to pay doesn't match what your EOB says you should pay.
              </p>
            </div>

            <div className="p-3 border rounded-lg border-gray-200 dark:border-gray-700">
              <h4 className="flex items-center font-medium text-gray-900 dark:text-white">
                <Info className="w-4 h-4 mr-2 text-blue-600" />
                Services Not on EOB
              </h4>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                When services on your bill don't appear on your EOB, which may indicate they weren't submitted to
                insurance.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
