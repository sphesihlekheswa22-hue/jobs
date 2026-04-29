import type { Metadata } from "next";
import { AuthProvider } from "@/context/AuthContext";
import { NavBar } from "@/components/NavBar";
import "./globals.css";

export const metadata: Metadata = {
  title: "Local Services Finder",
  description:
    "Find trusted plumbers, electricians, cleaners, gardeners, and other local providers near you.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <NavBar />
          <main>{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}
