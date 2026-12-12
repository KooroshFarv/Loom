import type { Metadata } from 'next';
import { Space_Grotesk, Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const display = Space_Grotesk({ subsets: ['latin'], variable: '--font-display-family', weight: ['500', '700'] });
const body = Inter({ subsets: ['latin'], variable: '--font-body-family', weight: ['400', '500', '600'] });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono-family', weight: ['400', '500'] });

export const metadata: Metadata = {
  title: 'Aperture — Brief to Image',
  description: 'A free text brief, structured by Claude, rendered by GPT Image.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}