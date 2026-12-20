import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import Vault from "./Vault";

test("the vault preview starts with sample entries and a masked password", () => {
  const html = renderToStaticMarkup(createElement(Vault, { lock: () => {} }));
  expect(html).toContain("Sample data only");
  expect(html).toContain("Example email account");
  expect(html).toContain("••••••••");
  expect(html).not.toContain("example-only");
});

test("failed sign-out shows an alert and leaves the exit button available", () => {
  const html = renderToStaticMarkup(
    createElement(Vault, { lock: () => {}, lockError: "Unable to sign out." }),
  );
  expect(html).toMatch(/role="alert"[^>]*>Unable to sign out\./);
  expect(html).toMatch(/<button(?![^>]*disabled)[^>]*>lock \/ exit<\/button>/);
});
