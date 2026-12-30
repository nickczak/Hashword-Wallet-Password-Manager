#!/usr/bin/env node
import { render } from "ink";
import { core } from "./core.js";
import App from "./ui/App.js";

if (process.argv.includes("--core-version")) {
  console.log(core.coreVersion());
} else {
  render(<App />, { alternateScreen: true });
}
