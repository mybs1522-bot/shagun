import type { Metadata } from "next";

import { supabase } from "@/lib/supabase";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  let title = "E-Book by Ar. Shagun Yadav";
  let description =
    "Architecture and interior design e-book by Ar. Shagun Yadav, architect in Gurugram, Delhi NCR.";
  try {
    const { data } = await supabase.from("books").select("title, description").eq("id", id).single();
    if (data?.title) title = `${data.title}: E-Book by Ar. Shagun Yadav`;
    if (data?.description) description = String(data.description).slice(0, 155);
  } catch {
    // Without Supabase (local dev) the generic title is used.
  }
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/books/${id}` },
    openGraph: { url: `/books/${id}`, type: "book", images: ["/opengraph-image"] },
  };
}

export default function BookLayout({ children }: { children: React.ReactNode }) {
  return children;
}
