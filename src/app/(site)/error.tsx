"use client";

export default function SiteError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container-x py-24 text-center">
      <h1 className="text-3xl font-bold">Something went wrong</h1>
      <p className="mt-3 text-muted">Please try again in a moment.</p>
      <button type="button" onClick={reset} className="mt-6 rounded-full bg-accent px-7 py-3 font-bold">
        Try again
      </button>
    </div>
  );
}
