import type { Metadata } from "next";

// Private data page: kept out of search results.
export const metadata: Metadata = {
  title: "Data",
  robots: { index: false, follow: false },
};

export default function DataLayout({ children }: { children: React.ReactNode }) {
  return children;
}
