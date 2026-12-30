/** Startup file for cPanel's "Setup Node.js App" (Passenger). Locally you can use `pnpm start` instead. */
const { createServer } = require("node:http");

process.chdir(__dirname);
process.env.NODE_ENV = "production";

const next = require("next");
const port = parseInt(process.env.PORT || "3000", 10);
const app = next({ dev: false, dir: __dirname });
const handle = app.getRequestHandler();

app
  .prepare()
  .then(() => {
    createServer((req, res) => handle(req, res)).listen(port, () => console.log(`Listening on ${port}`));
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
