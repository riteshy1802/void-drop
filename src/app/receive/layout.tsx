import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Retrieve Files - Void Drop | Secure File Sharing',
  description: 'Retrieve your shared files securely. Enter your code to access uploaded files, images, videos, and documents.',
  keywords: [
    'retrieve files',
    'download shared files',
    'access uploaded files',
    'file retrieval',
    'secure file access',
  ],
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: 'Retrieve Files - Void Drop',
    description: 'Retrieve your shared files securely. Enter your code to access uploaded files.',
    url: '/receive',
  },
}

export default function ReceiveLayout({ children }: { children: React.ReactNode }) {
  return children
}
