export default function Loading() {
  return (
    <div role="status" className="grid min-h-[60vh] place-items-center">
      <span className="size-10 animate-spin rounded-full border-4 border-line border-t-accent" />
      <span className="sr-only">Loading</span>
    </div>
  );
}
