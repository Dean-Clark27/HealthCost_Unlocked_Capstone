import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight, FileText } from "lucide-react"
import { Logo } from "@/components/logo"

export default function Home() {
  return (
    <div className="container flex flex-col items-center justify-center min-h-screen px-4 py-12 mx-auto">
      <div className="mb-8">
        <Logo size="large" />
      </div>

      <div className="max-w-3xl text-center">
        <h1 className="text-4xl font-bold tracking-tight text-[#3C493F] sm:text-5xl">
          <span className="block">Understand your</span>
          <span className="block text-[#3C493F]">medical costs</span>
        </h1>

        <p className="mt-6 text-xl text-[#3C493F]">
          Enter your Bill and insurance Explanation of Benefits (EOB) details to understand exactly what you owe.
        </p>

        <div className="mt-8">
          <Link href="/select-method">
            <Button size="lg" className="px-8 py-6 text-lg bg-[#3C493F] hover:bg-[#3C493F]/90">
              Start Analysis <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
        </div>
      </div>

      <div className="max-w-3xl mt-16">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="p-6 bg-white rounded-lg">
            <div className="flex items-center justify-center w-12 h-12 mb-4 text-white bg-[#3C493F] rounded-full">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-[#3C493F]">Enter Document Details</h3>
            <p className="mt-2 text-[#3C493F]">Input the key information from your Bill and EOB.</p>
          </div>

          <div className="p-6 bg-white rounded-lg">
            <div className="flex items-center justify-center w-12 h-12 mb-4 text-white bg-[#3C493F] rounded-full">
              <span className="text-lg font-bold">$</span>
            </div>
            <h3 className="text-xl font-bold text-[#3C493F]">See Cost Breakdown</h3>
            <p className="mt-2 text-[#3C493F]">
              Understand how your deductible, copay, and coinsurance affect your final costs.
            </p>
          </div>

          <div className="p-6 bg-white rounded-lg">
            <div className="flex items-center justify-center w-12 h-12 mb-4 text-white bg-[#3C493F] rounded-full">
              <span className="text-lg font-bold">%</span>
            </div>
            <h3 className="text-xl font-bold text-[#3C493F]">Know What You Owe</h3>
            <p className="mt-2 text-[#3C493F]">
              Get clarity on your actual financial responsibility for each procedure.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
