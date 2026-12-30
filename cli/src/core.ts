import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

export const core: {
  coreVersion(): string;
} = require("../native/hashword.node");
