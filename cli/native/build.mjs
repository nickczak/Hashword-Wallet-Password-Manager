import { execFileSync } from "node:child_process";
import { copyFileSync, renameSync } from "node:fs";

// Ask Cargo for the library path so this also works with custom target directories.
const output = execFileSync(
  "cargo",
  [
    "build",
    "--locked",
    "-p",
    "hashword-cli-native",
    "--message-format=json-render-diagnostics",
    ...process.argv.slice(2),
  ],
  {
    cwd: import.meta.dirname,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
  },
);

const library = output
  .trim()
  .split("\n")
  .map((line) => JSON.parse(line))
  .find(
    (message) =>
      message.reason === "compiler-artifact" &&
      message.target.name === "hashword_cli_native",
  );

if (!library)
  throw new Error("Cargo did not produce the Hashword Node binding.");

// Node loads native libraries with the .node extension.
const temp = new URL("./hashword.node.tmp", import.meta.url);
copyFileSync(library.filenames[0], temp);
renameSync(temp, new URL("./hashword.node", import.meta.url));
