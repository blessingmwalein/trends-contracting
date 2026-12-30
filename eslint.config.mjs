import next from "eslint-config-next/core-web-vitals";
import ts from "eslint-config-next/typescript";

const config = [
  { ignores: [".next/**", "src/generated/**", "content/**", "test-results/**", "playwright-report/**", "next-env.d.ts", "deploy/**", "server.cjs"] },
  ...next,
  ...ts,
];
export default config;
