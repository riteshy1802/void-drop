import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'FAQ - Void Drop | File Sharing Questions Answered',
  description: 'Common questions about secure file sharing, online clipboard, and anonymous file upload. Learn how to send large files free without an account.',
  robots: { index: true, follow: true },
}

export default function FAQLayout({ children }: { children: React.ReactNode }) {
  return children
}
