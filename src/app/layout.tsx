import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/layout/sidebar";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Case Management System",
  description: "High-performance case management and reporting platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.className} h-full antialiased`}>
      <body className="flex h-full bg-slate-50 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto w-full h-full flex flex-col">
          <div className="flex-1 p-8">
            {children}
          </div>
        </main>
        <Toaster />
      </body>
    </html>
  );
}
