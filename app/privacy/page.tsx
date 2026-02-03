"use client";

// React + Next.js imports
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion"; // For slide animations
import Image from "next/image";//
// medicalBill from "@/public/images/lock3.png";
import medicalBill from "@/lock4.png"; // replace later when file is moved

// ----------------------
// SECTION CONTENT DATA
// Each slide of the sliding window is stored here
// so that the page can dynamically cycle through them.
// ----------------------
const sections = [
  {
    title: "What We Collect",
    content: (
      <>
        <p>
          <strong>Uploaded Files:</strong> When you upload a bill, our application temporarily stores it to extract only the information necessary for calculations (e.g., total amount, date, vendor).
        </p>
        <p>
          <strong>Manually Entered Data:</strong> Our application treats manually entered data the same as data uploaded from files.
        </p>
        <p>
          <strong>Extracted Data:</strong> Only relevant fields are processed and retained. Sensitive details such as addresses, account numbers, or personal identifiers are NOT stored.
        </p>
      </>
    ),
  },
  {
    title: "How We Use Your Data",
    content: (
      <>
        <p>
          Uploaded files are used only to verify the accuracy of cost and billing calculations. Our system automatically extracts key details, such as totals, dates, and procedure information, to ensure that charges and estimates are correct.
        </p>
        <p>
          No human reviewers access your files, and your data is never shared, sold, or used for any purpose beyond this analysis.
        </p>
      </>
    ),
  },
  {
    title: "How We Keep It Secure",
    content: (
      <>
        <p>
          Extracted data is securely stored on Lehigh University–approved systems and accessed only through University-owned devices. Limited information, such as procedure descriptions and codes, may be used outside of University systems solely to improve and standardize medical procedure terminology.
        </p>
        <p>
          For example, a code like <strong>99214</strong> may be matched with equivalent terms and enhanced descriptions to ensure accuracy and consistency in calculations.
        </p>
      </>
    ),
  },
  {
    title: "Data Retention",
    content: (
      <p>
        Uploaded files are deleted automatically after processing is complete. Extracted data is retained only for the duration necessary to support validation and research in accordance with Lehigh University policy.
      </p>
    ),
  },
  {
    title: "Compliance / Ethics Statement",
    content: (
      <p>
        All data handling follows Lehigh University’s information security policies and, when applicable, Institutional Review Board (IRB) standards for research involving human data.
      </p>
    ),
  },
];

export default function PrivacySecurityPage() {
  // Track which slide is currently visible
  const [currentSlide, setCurrentSlide] = useState(0);

  // Go to the next slide
  const nextSlide = () => setCurrentSlide((i) => (i + 1) % sections.length);

  // Go to the previous slide
  const prevSlide = () =>
    setCurrentSlide((i) => (i - 1 + sections.length) % sections.length);

  return (
    <>
      {/* --------------------------------------------------
          HEADER SECTION (Title + Image)
          -------------------------------------------------- */}
      <div className="bg-white min-h-screen flex flex-col pb-20">
        <div className="container mx-auto px-4 py-12 max-w-6xl">
          <div className="bg-[#A8D5BA] rounded-2xl shadow-lg p-10 mb-8 flex flex-col md:flex-row items-center justify-center gap-8">
            
            {/* Left: Page title + short description */}
            <div className="flex-1 flex flex-col items-center md:items-start text-center md:text-left">
              <h1 className="text-4xl font-bold text-[#3C493F] mb-3">
                Privacy & Security
              </h1>
              <p className="text-[#3C493F] leading-relaxed text-lg max-w-lg">
                Learn how HealthCost Unlocked uses your data to process medical bills and EOBs while protecting your personal information and keeping your medical data secure.
              </p>
            </div>

            {/* Right: Supporting image */}
            <div className="flex-1 flex justify-center md:justify-end">
              <Image
                src={medicalBill}
                alt="Privacy and security illustration"
                width={400}
                height={300}
                className="rounded-2xl shadow-lg object-cover"
              />
            </div>
          </div>
        </div>

        {/* --------------------------------------------------
            SLIDING WINDOW SECTION
            This uses framer-motion to animate transitions
           -------------------------------------------------- */}
        <div className="container mx-auto px-4 max-w-6xl mb-12">
          <section className="relative">
            <div className="relative bg-white rounded-2xl shadow-lg p-8 text-center">

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSlide}                // triggers animation on slide change
                  initial={{ opacity: 0, x: 50 }}  // enter animation
                  animate={{ opacity: 1, x: 0 }}   // final position
                  exit={{ opacity: 0, x: -50 }}    // exit animation
                  transition={{ duration: 0.4 }}
                >
                  <h2 className="text-2xl font-semibold text-[#3C493F] mb-6">
                    {sections[currentSlide].title}
                  </h2>
                  <div className="text-gray-700 leading-relaxed space-y-3 text-lg">
                    {sections[currentSlide].content}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Navigation buttons + slide indicator dots */}
              <div className="flex justify-center items-center gap-4 mt-6">
                <button
                  onClick={prevSlide}
                  className="bg-[#A8D5BA] text-[#3C493F] px-4 py-2 rounded-full shadow hover:bg-[#8fc8a7] transition-all font-bold"
                >
                  &lt;-
                </button>
                <div className="flex justify-center gap-2">
                  {sections.map((_, i) => (
                    <div
                      key={i}
                      className={`w-3 h-3 rounded-full ${
                        i === currentSlide ? "bg-[#3C493F]" : "bg-gray-300"
                      }`}
                    />
                  ))}
                </div>
                <button
                  onClick={nextSlide}
                  className="bg-[#A8D5BA] text-[#3C493F] px-4 py-2 rounded-full shadow hover:bg-[#8fc8a7] transition-all font-bold"
                >
                  -&gt;
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* Footer / Contact Section */}
        <div className="container mx-auto px-4 max-w-6xl">
          <footer className="bg-[#A8D5BA] py-12 flex flex-col items-center text-center rounded-2xl">
            <h3 className="text-2xl font-bold text-[#3C493F] mb-4">Have More Questions?</h3>
            <p className="text-[#3C493F] max-w-2xl">
              For questions about data privacy or security, please contact <strong>healthcostu@gmail.com</strong> or <strong>ejr321@lehigh.edu</strong>. 
              For immediate answers, see our <a href="/faq" className="underline">FAQ page</a>.
            </p>
          </footer>
        </div>
      </div>
    </>
  );
}
