import type { Metadata } from "next";
import { AutoGrid } from "@/components/grid/AutoGrid";
import { getCategories, getImagesFromFolder } from "@/lib/get-images";

export const metadata: Metadata = {
  title: "Portfolio",
  description: "A curated collection of photography",
};

export default function HomePage() {
  const images = getImagesFromFolder();
  const categories = getCategories(images);

  return (
    <main className="min-h-screen bg-[#0a0a0a]">
      {/* Header */}
      <header className="fixed left-0 right-0 top-0 z-40 border-b border-white/5 bg-[#0a0a0a]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-8">
          <a
            href="/"
            className="text-sm font-medium uppercase tracking-wider text-white transition-opacity hover:opacity-70"
          >
            Anuj Sreedharan
          </a>
          <nav>
            <ul className="flex items-center gap-6">
              {/* <li> */}
                {/* <a
                  href="https://anujs.dev/"
                  className="text-xs font-medium uppercase tracking-wider text-white/50 transition-colors hover:text-white"
                >
                  About
                </a> */}
              {/* </li> */}
              <li>
                <a
                  href="https://anujs.dev"
                  className="text-xs font-medium uppercase tracking-wider text-white/50 transition-colors hover:text-white"
                >
                  Contact
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="px-4 pb-8 pt-32 text-center md:px-8 md:pb-12 md:pt-40">
        <h1 className="text-4xl font-light tracking-tight text-white md:text-5xl lg:text-6xl">
          Gallery
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm text-white/50">
          {images.length > 0
            ? `Browse ${images.length} images from the collection`
            : "Add images to public/images to get started"}
        </p>
      </section>

      {/* Grid */}
      <section className="mx-auto max-w-7xl px-4 pb-20 md:px-8">
        <AutoGrid images={images} categories={categories} />
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 px-4 py-8 text-center md:px-8">
        <p className="text-xs text-white/30">&copy; 2024 Portfolio</p>
      </footer>
    </main>
  );
}
