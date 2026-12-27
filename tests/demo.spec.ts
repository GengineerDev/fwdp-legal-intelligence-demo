import { test, expect } from "@playwright/test";
test("guided tour, OCR, citations and proofs", async ({ page: p }) => {
  p.on("pageerror", (e) => console.log(e));
  const click = (name: string) =>
    p.getByRole("button", { name, exact: true }).click();
  const next = () => click("Next");
  await p.goto("/");
  await p.getByText("Recent documents").waitFor();
  await p.screenshot({ path: "/tmp/desktop.png" });
  await click("Start guided demo");
  await next();
  await click("Use sample scanned document");
  await click("Process OCR");
  await expect(p.locator("textarea")).toHaveValue(/Friday/, { timeout: 30000 });
  await click("Save reviewed document");
  await next();
  await p.getByText("Storage addendum", { exact: false }).first().click();
  await expect(p.getByText(/Friday/)).toBeVisible();
  await next();
  await p.getByText(/^What is the notice/).click();
  await p.getByText(/agreement · Page 2/).click();
  await expect(p.getByText("Page 2 of 2")).toBeVisible();
  await click("Ask AI");
  await p.getByText(/lunar mining/).click();
  await expect(p.getByText(/Insufficient evidence/)).toBeVisible();
  await next();
  await click("Verify original");
  await expect(p.getByRole("status")).toHaveText("Match");
  await click("Compare altered sample");
  await expect(p.getByRole("status")).toHaveText("Mismatch");
  await next();
  await click("Finish");
  await p.reload();
  await expect(p.getByText(/Storage addendum/)).toBeVisible();
  p.on("dialog", (d) => d.accept());
  await click("Reset demo");
  await expect(p.getByText(/Storage addendum/)).toHaveCount(0);
  await click("Start guided demo");
  for (let i = 0; i < 5; i++) await next();
  await click("Finish");
});
test("mobile capture validation", async ({ page: p }) => {
  await p.setViewportSize({ width: 375, height: 812 });
  await p.goto("/");
  await p.getByText("Recent documents").waitFor();
  await p.screenshot({ path: "/tmp/mobile.png" });
  await p.getByText("Scan document").click();
  await p.locator("input[multiple]").setInputFiles({
    name: "wrong.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("bad"),
  });
  await expect(p.getByText(/Use JPEG/)).toBeVisible();
  await p.getByText("Use sample scanned document").click();
  await p.getByText("Enter manually").click();
  await expect(p.getByText(/Manual entry/)).toBeVisible();
  expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(
    375,
  );
});
test("PDF text, revisions and original bytes", async ({ page: p }) => {
  const { PDFDocument } = await import("pdf-lib");
  const pdf = await PDFDocument.create();
  for (const text of ["Fictional lease", "Rent due Friday"])
    pdf.addPage().drawText(text);
  await p.goto("/");
  await p.getByText("Scan document").click();
  await p.locator("input[multiple]").setInputFiles({
    name: "lease.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await pdf.save()),
  });
  await expect(p.locator("textarea").last()).toHaveValue("Rent due Friday");
  await expect(p.locator("canvas").last()).toHaveAttribute("height", "1100");
  await p.getByText("Save reviewed document").click();
  const proof = await p.getByText(/^SHA-256/).innerText();
  await p.getByText("Edit latest").click();
  await p.locator("textarea").first().fill("Edited transcript");
  await p.getByText("Save reviewed revision").click();
  await expect(p.getByText("Edited transcript")).toBeVisible();
  await expect(p.getByText(/^SHA-256/)).toHaveText(proof);
  await p.getByText("Original version").click();
  await expect(p.getByText("Fictional lease")).toBeVisible();
});
test("OCR failure offers manual review", async ({ page: p }) => {
  await p.route("**/local/worker.min.js", (route) => route.abort());
  await p.goto("/");
  await p.getByText("Scan document").click();
  await p.getByText("Use sample scanned document").click();
  await p.getByText("Process OCR").click();
  await expect(p.getByText(/OCR unavailable/)).toBeVisible({ timeout: 8000 });
  await expect(p.locator("textarea")).toBeEditable();
});
