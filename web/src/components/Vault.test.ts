import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import Vault from "./Vault";
import Demo from "./Demo";

test("the vault preview starts with sample entries and a masked password", () => {
  const html = renderToStaticMarkup(createElement(Vault, { onLock: () => {} }));
  expect(html).not.toContain("Sample data only");
  expect(html).toContain("Example email account");
  expect(html).toContain("••••••••");
  expect(html).not.toContain("example-only");
});

test("the demo starts locked and shows the exact public password", () => {
  const html = renderToStaticMarkup(createElement(Demo));
  expect(html).toContain("4AS4w0rd!");
  expect(html).toContain('type="password"');
  expect(html).toContain("Unlock demo");
  expect(html).not.toContain("Example email account");
});
