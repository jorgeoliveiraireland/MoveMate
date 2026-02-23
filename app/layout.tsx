import type {Metadata} from 'next';
import './globals.css'; // Global styles
import { MovingProvider } from './context/MovingContext';
import { Inter, JetBrains_Mono } from 'next/font/google';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'MoveMate - AI Moving Estimator',
  description: 'AI-powered house moving list and volume estimator.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans bg-stone-50 text-stone-900 antialiased" suppressHydrationWarning>
        <MovingProvider>
          {children}
        </MovingProvider>
      </body>
    </html>
  );
}
