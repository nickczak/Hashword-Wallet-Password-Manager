import { expect, test } from "vitest";
import { control, display, initialVault, selection } from "../src/lib/vault.js";

test("reveal requires the demo key and expires on navigation", () => {
  const prompt = ["Enter", "j", "j", "Enter"].reduce(control, initialVault);
  expect(prompt.mode).toBe("prompt");
  const failed = control({ ...prompt, draft: "wrong" }, "Enter");
  expect(failed.revealed).toBe(false);
  expect(failed.draft).toBe("");
  const open = control({ ...failed, draft: "demo" }, "Enter");
  expect(display(selection(open).current, open.revealed)).toBe("example-only");
  expect(control(open, "j").revealed).toBe(false);
  expect(control(open, "Escape").revealed).toBe(false);
});
test("editing is temporary, cancelable and isolated by entry", () => {
  const edit = {
    ...["Enter", "i"].reduce(control, initialVault),
    draft: "new",
  };
  expect(selection(control(edit, "Escape")).current[1]).toBe(
    "alex@example.com",
  );
  const saved = control(edit, "Enter");
  expect(selection(saved).current[1]).toBe("new");
  expect(selection(initialVault).current[1]).toBe("alex@example.com");
  expect(selection(control(saved, "w")).entry.fields).toHaveLength(9);
  expect(selection(control(saved, "a")).entry.fields).toHaveLength(2);
  expect(selection(control(control(saved, "Escape"), "j")).current[1]).toBe(
    "alex-demo",
  );
});
