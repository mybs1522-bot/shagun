import type { Metadata } from "next";

// Shown after a payment or booking: not a page people should land on from Google.
export const metadata: Metadata = {
  title: "Thank You",
  robots: { index: false, follow: false },
};

export default function ThankYouLayout({ children }: { children: React.ReactNode }) {
  return children;
}
