/** Uploaded files are kept on the server's own disk, in UPLOAD_DIR. */
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

/** Set UPLOAD_DIR to a folder outside the application so that redeploying cannot remove it. */
const root = () => path.resolve(/* turbopackIgnore: true */ process.env.UPLOAD_DIR || "storage/uploads");

function resolve(key: string) {
  const base = root();
  const file = path.resolve(/* turbopackIgnore: true */ base, key);
  if (!file.startsWith(base + path.sep)) throw new Error("Invalid file path.");
  return file;
}

export async function putObject(key: string, body: Buffer) {
  const file = resolve(key);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, body);
}

export const getObject = (key: string) => readFile(resolve(key));

/** Removes one file, or a folder with everything in it. */
export async function deletePrefix(key: string) {
  await rm(resolve(key), { recursive: true, force: true });
}
