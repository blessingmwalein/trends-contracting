import Link from "next/link";

export default function Forbidden() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-2xl font-bold">You don’t have access to that page</h1>
      <p className="mt-2 text-muted-foreground">Ask a Super Admin if you need it.</p>
      <Link href="/admin" className="mt-5 inline-block font-bold underline">Back to the dashboard</Link>
    </div>
  );
}
