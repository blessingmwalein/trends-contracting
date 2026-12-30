export default function Loading() {
  return (
    <div role="status" className="grid min-h-[50vh] place-items-center">
      <span className="size-9 animate-spin rounded-full border-4 border-border border-t-accent" />
      <span className="sr-only">Loading</span>
    </div>
  );
}
