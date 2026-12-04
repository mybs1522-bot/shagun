import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Modular Kitchens, Wardrobes & TV Units in Gurugram, Delhi NCR | Ar. Shagun Yadav" },
  description:
    "Factory-made luxury modular kitchens, wardrobes, vanities and TV units designed by Ar. Shagun Yadav. Delivered in 21 days with a 10-year warranty across Gurugram and Delhi NCR.",
  alternates: { canonical: "/modular" },
  openGraph: { url: "/modular", type: "website", images: ["/opengraph-image"] },
};

export default function ModularLayout({ children }: { children: React.ReactNode }) {
  return children;
}
