import dayjs from "dayjs";

import { Confetti } from "@/components/confetti";
import { Footer } from "@/components/footer";
import { ScrollTop } from "@/components/scroll-top";
import { SITE_INFO } from "@/config/site";
import { USER } from "@/data/user";
import { BooksSection } from "@/features/books/components/books-section";
import { About } from "@/features/profile/components/about";
import { Header } from "@/features/profile/components/header";
import { Projects } from "@/features/profile/components/projects";
import { QuickActions } from "@/features/profile/components/quick-actions";
import { Reviews } from "@/features/profile/components/reviews";
import { SectionsGrid } from "@/features/profile/components/sections-grid";
import { Services } from "@/features/profile/components/services";
import { StickyHeader } from "@/features/profile/components/sticky-header";
import { StoryHighlights } from "@/features/profile/components/story-highlights";
import { cn } from "@/lib/cn";
import { JsonLd } from "@/lib/json-ld";

export const revalidate = 0;

export default async function Page() {
  const websiteJsonLd = getPageJsonLd();

  return (
    <>
      <JsonLd data={websiteJsonLd} />

      <StickyHeader />

      <div className="max-w-screen overflow-x-hidden">
        <div className="mx-auto px-4 md:max-w-3xl">
          <Header />
          <Pattern />

          <main>
            <About />
            <Pattern />

            <StoryHighlights />
            <Pattern />

            <Services />
            <Pattern />

            <SectionsGrid 
              designsContent={<Projects />}
              booksContent={<BooksSection />}
            />
            <Pattern />

            <Reviews />
            <Pattern />
          </main>

          <Footer />
        </div>
      </div>

      <QuickActions />

      <Confetti datesWithoutYear={[USER.dateOfBirth]} />

      <ScrollTop className="bottom-[calc(4rem+env(safe-area-inset-bottom,0px))] lg:bottom-[calc(5.5rem+env(safe-area-inset-bottom,0px))]" />
    </>
  );
}

function getPageJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${SITE_INFO.url}/#profilepage`,
    url: SITE_INFO.url,
    name: SITE_INFO.title,
    description: SITE_INFO.description,
    inLanguage: "en-IN",
    dateCreated: dayjs(USER.dateCreated).toISOString(),
    dateModified: dayjs().toISOString(),
    isPartOf: { "@id": `${SITE_INFO.url}/#website` },
    // The full Person is described once in the root layout; this points to it.
    mainEntity: { "@id": `${SITE_INFO.url}/#person` },
  };
}

function Pattern({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative flex h-8 w-full border-x border-grid",
        "before:absolute before:-left-[100vw] before:-z-1 before:h-8 before:w-[200vw]",
        "before:bg-[image:repeating-linear-gradient(315deg,_var(--pattern-foreground)_0,_var(--pattern-foreground)_1px,_transparent_0,_transparent_50%)] before:bg-[size:10px_10px] before:[--pattern-foreground:var(--color-grid)]/56",
        className
      )}
    />
  );
}
