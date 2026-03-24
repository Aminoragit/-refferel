import type {Metadata} from 'next';
import './globals.css';
import { FirebaseProvider } from '@/components/FirebaseProvider';
import LayoutWrapper from '@/components/LayoutWrapper';

export const metadata: Metadata = {
  title: 'RefGram | Premium Referral Network',
  description: 'The elite referral network for premium communities.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning className="bg-slate-50 text-slate-900 antialiased selection:bg-blue-600 selection:text-white">
        <FirebaseProvider>
          <LayoutWrapper>
            {children}
          </LayoutWrapper>
        </FirebaseProvider>
      </body>
    </html>
  );
}
