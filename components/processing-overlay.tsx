"use client"

import { FileText } from "lucide-react"
import { Button } from "@/components/ui/button"

interface ProcessingOverlayProps {
  isVisible: boolean
  onCancel: () => void
}

export function ProcessingOverlay({ isVisible, onCancel }: ProcessingOverlayProps) {
  if (!isVisible) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl p-8 max-w-md w-full mx-4 relative overflow-hidden">
        <div className="flex flex-col items-center text-center space-y-6">
          {/* Scanning Animation */}
          <div className="relative w-24 h-32 bg-gray-50 rounded-lg border-2 border-gray-200 flex items-center justify-center overflow-hidden">
            <FileText className="w-12 h-12 text-gray-300" />
            {/* Scanning Bar */}
            <div
              className="absolute w-full h-1 bg-[#3C493F] shadow-[0_0_15px_rgba(60,73,63,0.6)]"
              style={{
                animation: "scan 2s ease-in-out infinite",
              }}
            />
          </div>

          <div className="space-y-2">
            <h3 className="text-xl font-bold text-[#3C493F]">Processing Document</h3>
            <p className="text-sm text-gray-500">
              AI is analyzing your EOB to extract details.
              <br />
              This may take a moment.
            </p>
          </div>

          <Button
            variant="outline"
            onClick={onCancel}
            className="mt-2 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 hover:border-red-300 transition-colors bg-transparent"
          >
            Cancel
          </Button>
        </div>
      </div>
      <style jsx>{`
        @keyframes scan {
          0% { top: 0%; opacity: 0; }
          10% { opacity: 1; }
          50% { top: 100%; opacity: 1; }
          90% { opacity: 1; }
          100% { top: 0%; opacity: 0; }
        }
      `}</style>
    </div>
  )
}
