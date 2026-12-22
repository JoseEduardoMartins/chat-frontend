import { AuthProvider } from "@/contexts/AuthContext";
import type { Metadata, Viewport } from "next";
import { Onest } from "next/font/google";
import { ToastContainer } from "react-toastify";

import "react-toastify/dist/ReactToastify.css";
import "./globals.css";

const onest = Onest({ subsets: ["latin"], variable: "--font-onest" });

export const metadata: Metadata = {
  title: "Chat",
  description: "Salas públicas e conversas privadas em tempo real.",
};

export const viewport: Viewport = {
  themeColor: "#181C26",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={onest.variable}>
      <body className="font-sans">
        <AuthProvider>{children}</AuthProvider>
        <ToastContainer theme="dark" position="bottom-right" />
      </body>
    </html>
  );
}
