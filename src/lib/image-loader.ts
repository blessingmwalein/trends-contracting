/** Serves the WebP sizes generated at upload time, so no on-the-fly optimisation is needed. */
export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }): string {
  const [path, query] = src.split("?w=");
  if (!query) return `${src}${src.includes("?") ? "&" : "?"}w=${width}`;
  const widths = query.split(",").map(Number);
  const best = widths.find((w) => w >= width) ?? widths[widths.length - 1];
  return path.replace("{w}", String(best));
}
