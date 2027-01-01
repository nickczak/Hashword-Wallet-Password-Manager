#!/usr/bin/env node
import { render } from "ink";
import { core } from "./core.js";
import Controller from "./Controller.js";

if (process.argv.includes("--core-version")) {
  console.log(core.coreVersion());
} else {
  render(<Controller />, { alternateScreen: true });
}
