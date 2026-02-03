"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link";
import medicalCrest from "@/public/images/medicalCrest.png" 

export default function FAQPage() {
  const [activeTab, setActiveTab] = useState<string | null>(null)

  const toggleTab = (tab: string) => {
    setActiveTab(activeTab === tab ? null : tab)
  }

  {/* ================================
          FAQ SECTION (Headers + Questions under each header)
         ================================ */}
  const faqs = { 
    "Understanding Your Bill": [ // heading 1
      {
        question: "Why did I receive a bill if I have insurance?",
        answer: (
          <>
            Even with insurance, you may still owe a portion of the cost, such as{" "}
            <a
              href="https://www.healthcare.gov/glossary/deductible/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 underline hover:text-blue-800"
            >
              deductibles
            </a>
            ,{" "}
            <a
              href="https://www.healthcare.gov/glossary/co-payment/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 underline hover:text-blue-800"
            >
              copayments
            </a>
            , or{" "}
            <a
              href="https://www.healthcare.gov/glossary/co-insurance/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 underline hover:text-blue-800"
            >
              coinsurance
            </a>
            .
          </>
        ),
      },
      {
        question: "What is an Explanation of Benefits (EOB), and how is it different from a bill?",
        answer:
          "An EOB comes from your insurance company and explains what was covered and what you may owe. A bill comes directly from your provider asking for payment.",
      },
      {
        question: "What's the difference between a bill and a statement?",
        answer:
          "A bill shows what you owe right now. A statement is a summary of your account, which may include past and current balances.",
      },
      {
        question: "Why does my bill show “pending insurance”?",
        answer: (
          <>
            This means your{" "}
            <a
              href="https://www.cancer.gov/publications/dictionaries/cancer-terms/def/health-care-provider"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 underline hover:text-blue-800"
            >
              provider
            </a>{" "}
            has sent the claim to your insurance company but hasn't received the final payment decision yet. You may want to follow up with the provider and/or insurance company before making payments.
          </>
        ),
      },
      {
        question: "Why does the same procedure cost more at one hospital than another?",
        answer:
          "Pricing varies by provider contracts, region, and facility fees.",
      },
      {
        question: "Why are medical services so pricey?",
        answer:
          "Costs depend on factors such as hospital overhead, provider contracts, administrative fees, and differences in insurance coverage.",
      },
      {
        question: "Why is my bill so difficult to read?",
        answer:
          "Medical bills often use technical terms and codes for services. That's why tools like our app exist—to simplify the language and make bills easier to understand.",
      },
      {
        question: "Why are there so many codes on my bill?",
        answer:
          "Sometimes the care you receive is split into multiple billing codes to specify the level of care and/or resources involved.",
      },
      {
        question: "Why do I see charges for services I don't remember getting?",
        answer:
          "Sometimes services are grouped or billed under technical names. If something seems incorrect, contact your provider or insurance company for clarification.",
      },
      {
        question: "Why am I being billed by multiple providers for the same visit?",
        answer:
          "You might receive separate bills from the hospital, the primary, and supporting (like radiologists or anesthesiologists) involved in your care.",
      },
      {
        question: "How do I access my medical bill?",
        answer:
          "You can usually access your bill through your provider's patient portal, by mail, or by contacting the billing office directly.",
      },
      {
        question: "Can I get an itemized bill?",
        answer:
          "Yes. You have the right to request an itemized bill showing each service, test, or procedure separately.",
      },
    ],
    "Payments & Insurance": [ // heading 2
      {
        question: "What is a deductible, and how does it affect my bill?",
        answer:
          "A deductible is the amount you pay out of pocket before your insurance starts covering costs.",
      },
      {
        question: "What is copay?",
        answer:
          "A copay is a fixed amount you pay for a covered health service, usually at the time of the visit.",
      },
      {
        question: "What's the difference between a copay and coinsurance?",
        answer:
          "A copay is a set dollar amount you pay for a service. Coinsurance is a percentage of the insurance negotiated price that you pay after meeting your deductible.",
      },
      {
        question: "What is 'balance billing'?",
        answer: (
          <>
            It's when an{" "}
            <a
              href="https://www.healthinsurance.org/glossary/out-of-network-out-of-plan/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 underline hover:text-blue-800"
            >
              out-of-network
            </a>{" "}
            <a
              href="https://www.cancer.gov/publications/dictionaries/cancer-terms/def/health-care-provider"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 underline hover:text-blue-800"
            >
              provider
            </a>{" "}
            bills you for the difference between their charge and what your insurance pays.
          </>
        ),
      },
      {
        question: "Is there a deadline for paying my bill?",
        answer:
          "Each provider sets their own due dates, usually 30 days. If you need more time, ask about payment plans.",
      },
      {
        question: "Can medical bills affect my credit score?",
        answer:
          "Yes. Unpaid bills sent to collections may lower your credit score, so it's best to set up payment arrangements early.",
      },
    ],
    "Accuracy & Disputes": [ // heading 3
      {
        question: "How can I check if my bill is accurate?",
        answer:
          "Compare your bill with your EOB and confirm that the services listed match the care you received. Or, use our application to upload your bill with your EOB, and we can do the checking for you.",
      },
      {
        question: "Can I dispute a medical bill?",
        answer:
          "Yes. If you believe your bill has errors, contact your provider's billing office and your insurance company.",
      },
    ],
    "Privacy & Security": [ // heading 4
      {
        question: "Who can see my medical bills?",
        answer:
          "Only you, your provider, your insurance company, and whoever you share your bills with. Sharing your billing information without permission would violate HIPAA regulations.",
      },
      {
        question: "How do I know my information is secure when uploaded to an app?",
        answer:
          "Our application is built in a way that only extracts your billing information needed to make sure the information is correct. We do not save your information afterwards unless you choose to save it. Please see our Privacy & Security page for more details.",
      },
      {
        question: "Why do I need to consent before uploading my medical bills?",
        answer:
          "Consent ensures you understand how your information will be used, stored, or deleted, keeping you in control of your data.",
      },
      {
        question: "What happens to my data after it's processed?",
        answer:
          "Our app securely deletes your data after analysis. Please see the Privacy & Security page for more information.",
      },
    ],
  }

  return (
    <div className="bg-white min-h-screen flex flex-col pb-20">
      {/* Header / Hero Section */}
      <div className="container mx-auto px-4 py-12 max-w-6xl">
        <div className="bg-[#A8D5BA] rounded-2xl shadow-lg p-10 mb-8 flex flex-col md:flex-row items-center justify-center gap-8">
          {/* Text */}
          <div className="flex-1 flex flex-col items-center md:items-start text-center md:text-left">
            <h1 className="text-4xl font-bold text-[#3C493F] mb-3">Frequently Asked Questions</h1>
            <p className="text-[#3C493F] leading-relaxed text-lg max-w-lg">
              Find answers to the most common questions about HealthCost Unlocked, your medical bills, and insurance explanations of benefits.
            </p>
          </div>

          {/* Image (Medical Crest Logo) */}
          <div className="flex-1 flex justify-center md:justify-end">
            <Image
              src={medicalCrest}
              alt="HealthCost Unlocked Medical Crest Logo"
              width={400}
              height={300}
              className="rounded-2xl shadow-lg object-cover"
            />
          </div>
        </div>
      </div>

      {/* FAQ Accordion Section */}
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="bg-[#A8D5BA] rounded-2xl shadow-lg p-10">
          <div className="flex flex-col gap-6">
            {Object.entries(faqs).map(([tab, items]) => (
              <div key={tab}>
                <button
                  onClick={() => toggleTab(tab)}
                  className="w-full flex justify-between items-center bg-white shadow-lg rounded-2xl p-6 text-2xl font-bold text-[#3C493F] hover:bg-gray-100 transition"
                >
                  {tab}
                  <span
                    className={`transform transition-transform duration-300 ${
                      activeTab === tab ? "rotate-90" : "rotate-0"
                    }`}
                  >
                    ▸
                  </span>
                </button>

                {activeTab === tab && (
                  <div className="mt-4 flex flex-col gap-4 pl-6">
                    {items.map(({ question, answer }) => (
                      <div
                        key={question}
                        className="bg-white rounded-2xl p-4 shadow transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
                      >
                        <h3 className="text-xl font-semibold text-[#3C493F] mb-1">{question}</h3>
                        <p className="text-[#3C493F] leading-relaxed text-sm md:text-base">{answer}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
