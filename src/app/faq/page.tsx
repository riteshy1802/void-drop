"use client"

import { useState } from 'react'
// import { Metadata } from 'next'
import { ChevronDown, ChevronLeft } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'

const faqs = [
  {
    question: "How to Send a File That is Too Big for Email?",
    answer: "Use Void Drop to send large files free without email size limits. Simply upload your file (up to 10MB), get a shareable link, and send it to anyone. No account registration required."
  },
  {
    question: "Where Can I Paste Text to Access it on Another Computer?",
    answer: "Void Drop is an instant online clipboard that lets you paste text and access it from any device. Just paste your text, get a retrieval code, and open it on your other computer."
  },
  {
    question: "Best Secure Alternative to WeTransfer for 2026",
    answer: "Void Drop offers zero-knowledge encrypted transfer with no registration required. Unlike WeTransfer, we provide anonymous file upload, password-protected file hosting, self-destructing file links, end-to-end encryption, and no account needed."
  },
  {
    question: "How to Share Files Without an Account?",
    answer: "Void Drop is designed for account-free temporary storage. Simply visit the homepage, upload your file or paste text, get a shareable link, and send to anyone - no login required."
  },
  {
    question: "Is There a Free Online Clipboard That Encrypts Data?",
    answer: "Yes! Void Drop provides a free encrypted online clipboard with zero-knowledge encryption, password protection option, privacy-first file sharing, temporary storage, and no registration needed."
  },
  {
    question: "Can I Send Files Anonymously?",
    answer: "Yes! Void Drop offers anonymous file upload with no registration required, guest upload service, privacy-first approach, and no tracking or data mining."
  },
  {
    question: "What's the Maximum File Size I Can Transfer?",
    answer: "Void Drop currently supports files up to 10MB. Perfect for high-speed video file sharing, uncompressed image upload, audio files, documents, and code files."
  },
  {
    question: "How Long Are Files Stored?",
    answer: "All files are temporarily stored and automatically deleted after expiration. This ensures your data doesn't remain on our servers longer than necessary, maintaining your privacy and security."
  },
  {
    question: "Are Password-Protected Files Really Secure?",
    answer: "Yes! When you enable privacy mode and set a password, your files are encrypted with zero-knowledge encryption. This means we cannot access your data - only someone with the password can decrypt and view the file."
  },
  {
    question: "Can I Share Code Snippets?",
    answer: "Absolutely! Void Drop is perfect for developers. Use our raw text mode to share code snippets, configuration files, or any text-based content. We support syntax highlighting for various programming languages."
  }
]

export default function FAQPage() {
  const router = useRouter()
  const [openItems, setOpenItems] = useState<number[]>([])

  const toggleItem = (index: number) => {
    setOpenItems(prev => 
      prev.includes(index) 
        ? prev.filter(i => i !== index)
        : [...prev, index]
    )
  }

  return (
    <motion.main 
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: "spring", damping: 20 }}
      className="min-h-screen bg-black text-white p-4 sm:p-6 md:p-12"
    >
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => router.push('/')}
          className="mb-6 sm:mb-8 px-3 py-2 border-2 border-[#CCFF00] text-[#CCFF00] hover:bg-[#CCFF00] hover:text-black cursor-pointer transition-all flex items-center gap-2 font-mono text-xs font-bold"
        >
          <ChevronLeft size={16} /> BACK
        </button>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-black mb-3 sm:mb-4 text-[#CCFF00]">FAQ</h1>
        <p className="font-mono text-xs sm:text-sm mb-8 sm:mb-12 opacity-70">FREQUENTLY ASKED QUESTIONS</p>
        
        <div className="space-y-3 sm:space-y-4">
          {faqs.map((faq, index) => (
            <div key={index} className="border-2 border-white bg-zinc-900">
              <button
                onClick={() => toggleItem(index)}
                className="w-full p-4 sm:p-6 flex items-center justify-between text-left hover:bg-white/5 transition-all cursor-pointer"
              >
                <h2 className="text-sm sm:text-base md:text-lg font-bold pr-4">{faq.question}</h2>
                <motion.div
                  animate={{ rotate: openItems.includes(index) ? 180 : 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <ChevronDown size={20} className="sm:w-6 sm:h-6 text-[#CCFF00] flex-shrink-0" />
                </motion.div>
              </button>
              
              <AnimatePresence>
                {openItems.includes(index) && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 sm:px-6 pb-4 sm:pb-6 pt-0 border-t-2 border-white/10">
                      <p className="text-xs sm:text-sm md:text-base text-gray-300 leading-relaxed mt-4">
                        {faq.answer}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>

        <button
          onClick={() => router.push('/')}
          className="mt-12 w-full p-6 border-2 border-[#CCFF00] bg-[#CCFF00]/5 hover:bg-[#CCFF00] hover:text-black transition-all cursor-pointer font-mono text-sm sm:text-base font-bold text-[#CCFF00]"
        >
          START SHARING FILES NOW →
        </button>
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": faqs.map(faq => ({
          "@type": "Question",
          "name": faq.question,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": faq.answer
          }
        }))
      })}} />
    </motion.main>
  )
}
