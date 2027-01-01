import { homedir } from "node:os";
import { join } from "node:path";

export const vaultPath = join(homedir(), ".hashword", "vault");
