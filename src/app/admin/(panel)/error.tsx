"use client";

import { Button } from "@/components/ui/button";

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="py-20 text-center">
      <h1 className="text-2xl font-bold">This page could not be loaded</h1>
      <p className="mt-2 text-muted-foreground">Check your connection and try again.</p>
      <Button className="mt-5" onClick={reset}>Try again</Button>
    </div>
  );
}
