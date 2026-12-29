import type { Metadata } from "next";
import { urbanist } from "@/styles/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Build your security system",
  description: "Pick your cameras, plan, sensors and extra protection, and see the total as you go.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={urbanist.variable}>
      <body>{children}</body>
    </html>
  );
}
