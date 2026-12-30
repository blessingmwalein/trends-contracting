import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-black px-5 text-center text-white">
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent">404</p>
        <h1 className="mt-3 text-4xl font-bold">This page could not be found</h1>
        <Link href="/" className="mt-8 inline-block rounded-full bg-accent px-7 py-3 font-bold text-ink">
          Back to the homepage
        </Link>
      </div>
    </main>
  );
}
