import type { Metadata } from "next";
import "./globals.css";
import "./availability.css";

export const metadata: Metadata = { title: "Workflow Demos", description: "Two fictional workflow admin demos" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
