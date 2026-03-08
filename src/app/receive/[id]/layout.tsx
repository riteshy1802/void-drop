import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'View Shared File - Void Drop',
  description: 'Access your shared file securely.',
  robots: {
    index: false,
    follow: false,
    noarchive: true,
    nocache: true,
  },
}

export default function ReceiveIdLayout({ children }: { children: React.ReactNode }) {
  return children
}
