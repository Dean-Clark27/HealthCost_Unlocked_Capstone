import Image from "next/image"
import medicalBill from "@/public/images/medical-bill.jpg"
import cinqLogo from "@/public/images/cinq-logo.jpg"
import csLogo from "@/public/images/cs-logo.png"
import cohLogo from "@/public/images/coh-logo.png"

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      {/* Hero Section with Darker Mint Background */}
      <div className="bg-[#A8D5BA] rounded-2xl shadow-lg p-10 mb-16">
        <div className="flex flex-col md:flex-row items-center justify-center gap-12">
          {/* Text Section */}
          <div className="flex-1 flex flex-col items-center justify-center text-center md:text-left md:items-start">
            <div className="max-w-lg">
              <h1 className="text-4xl font-bold text-[#3C493F] mb-4">
                Unlock the True Cost of Care
              </h1>
              <p className="text-[#3C493F] leading-relaxed text-lg">
                HealthCost Unlocked is designed to help patients and their families better understand their medical bills.
              </p>
            </div>
          </div>

          {/* Image Section */}
          <div className="flex-1 flex justify-center md:justify-end">
            <Image
              src={medicalBill}
              alt="Medical bill illustration"
              width={480}
              height={320}
              className="rounded-2xl shadow-lg object-cover"
            />
          </div>
        </div>
      </div>

      {/* About Section (replaces the quote + image) */}
      <div className="bg-white rounded-2xl shadow-lg p-10 mb-16">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-[#3C493F] mb-6 text-center">About Us</h2>
          <p className="text-[#3C493F] leading-relaxed text-lg">
            As Computer Science students and Impact Fellows from Lehigh University's Global Social Impact Fellowship
            program, we are committed to making the understanding of medical bills transparent and accessible to
            everyone. Alongside our founder, E.J. Rovella, we form a team of dedicated researchers and developers working
            to address disparities in healthcare billing through our application, HealthCost Unlocked.
            By combining our collective expertise and
            resources, we strive to empower patients with the knowledge they need to take control of their healthcare
            costs.
          </p>
        </div>
      </div>

      {/* Content Sections with Centered Boxes */}
      <div className="bg-[#A8D5BA] rounded-2xl shadow-lg p-10 flex items-center justify-center min-h-[60vh] mb-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl">
          {/* Our Mission */}
          <section className="bg-white shadow-lg rounded-2xl p-6 flex flex-col items-center text-center">
            <h2 className="text-2xl font-bold text-[#3C493F] mb-4">Our Mission</h2>
            <p className="text-[#3C493F] leading-relaxed text-sm md:text-base">
              HealthCost Unlocked was created to help patients understand their medical bills and insurance Explanation of
              Benefits (EOB) documents. We believe that healthcare costs should be transparent and easy to understand,
              empowering you to make informed decisions about your healthcare.
            </p>
          </section>

          {/* What We Do */}
          <section className="bg-white shadow-lg rounded-2xl p-6 flex flex-col items-center text-center">
            <h2 className="text-2xl font-bold text-[#3C493F] mb-4">What We Do</h2>
            <p className="text-[#3C493F] leading-relaxed text-sm md:text-base">
              Our tool helps you break down complex medical bills and Explanation of Benefits (EOB) statements, understand how your
              insurance coverage affects your costs, calculate your actual financial responsibility, and identify any
              discrepancies between bills and insurance payments.
            </p>
          </section>

          {/* How It Works */}
          <section className="bg-white shadow-lg rounded-2xl p-6 flex flex-col items-center text-center">
            <h2 className="text-2xl font-bold text-[#3C493F] mb-4">How It Works</h2>
            <p className="text-[#3C493F] leading-relaxed text-sm md:text-base">
              Simply enter the details from your medical bill and your insurance EOB. Our tool will analyze the
              information and provide you with a clear breakdown of costs, including deductibles, copays, coinsurance,
              and your total responsibility. We'll also highlight any discrepancies that you may want to discuss with your
              healthcare provider or insurance company.
            </p>
          </section>
        </div>
      </div>

      {/* Partner Logos Section */}
      <div className="bg-white rounded-2xl shadow-lg p-10 flex flex-col items-center justify-center">
        <h3 className="text-2xl font-semibold text-[#3C493F] mb-8">In Partnership With</h3>
        <div className="flex flex-wrap justify-center items-center gap-12">
          <Image
            src={cinqLogo}
            alt="CINQ Logo"
            width={160}
            height={160}
          />
          <Image
            src={csLogo}
            alt="Computer Science Department Logo"
            width={200}
            height={200}
          />
          <Image
            src={cohLogo}
            alt="College of Health Logo"
            width={160}
            height={160}
          />
        </div>
      </div>
    </div>
  )
}
