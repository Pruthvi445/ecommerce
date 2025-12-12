// src/app/layout.js
import { Geist, Geist_Mono } from "next/font/google"; // Next.js फ़ॉन्ट इम्पोर्ट
import "./globals.css";

// Firebase Provider का सही इम्पोर्ट पाथ (assuming FirebaseProvider.jsx is in the src directory)
import { FirebaseProvider } from '../FirebaseProvider'; 

// फ़ॉन्ट ऑब्जेक्ट्स को इनिशियलाइज़ करें
const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans", // Tailwind या CSS के लिए वेरिएबल
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

// मेटाडेटा (वैकल्पिक, लेकिन अच्छा अभ्यास)
export const metadata = {
  title: "E-Commerce App",
  description: "Next.js E-commerce with Firebase Context",
};


export default function RootLayout({ children }) {
  return (
    // HTML टैग में फ़ॉन्ट क्लास लागू करें
    <html lang="en" className={`${geist.variable} ${geistMono.variable}`}>
      <body>
        {/* FirebaseProvider को बच्चों के चारों ओर लपेटें */}
        <FirebaseProvider>
          {children}
        </FirebaseProvider>
      </body>
    </html>
  );
}