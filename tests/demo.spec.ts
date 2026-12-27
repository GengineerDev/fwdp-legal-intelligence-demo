import { test, expect } from "@playwright/test";
for (const width of [1440, 390])
  test("presenter walkthrough " + width, async ({ page: p }) => {
    const errors: string[] = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.setViewportSize({ width, height: 900 });
    const click = (name: string) =>
      p.getByRole("button", { name, exact: true }).click();
    async function shot(name: string, step?: number) {
      if (step)
        await expect(
          p.getByText(new RegExp("Step " + step + " of 8")),
        ).toBeVisible();
      await p.evaluate(() => window.scrollTo(0, 0));
      await p.mouse.move(0, 0);
      await p.waitForTimeout(180);
      expect(
        await p.evaluate(() => document.documentElement.scrollWidth),
        name,
      ).toBe(width);
      if (process.env.SHOTS)
        await p.screenshot({
          fullPage: true,
          path: "docs/screens/after/" + width + "-" + name + ".png",
        });
    }
    await p.goto("/");
    await shot("Home");
    await click("Start Guided Demo");
    await shot("Overview", 1);
    await click("Next");
    await shot("Capture", 2);
    await click("Use sample scanned document");
    await shot("Sample", 3);
    await click("Process OCR");
    await expect(p.locator("textarea")).toHaveValue(/Friday/, {
      timeout: 30000,
    });
    await shot("Review", 3);
    await click("Save reviewed document");
    await shot("Documents", 4);
    await p
      .locator(".row")
      .filter({ hasText: "Storage addendum" })
      .first()
      .click();
    await expect(p.getByText(/Friday/)).toBeVisible();
    await shot("Record", 4);
    await click("Next");
    await shot("Questions", 5);
    await p.locator(".suggestion").first().click();
    await shot("AskAI", 5);
    await p.getByText(/agreement · Page 2/).click();
    await expect(p.getByText("Page 2 of 2")).toBeVisible();
    await expect(p.getByText(/Either party may end/)).toBeVisible();
    await shot("Source", 6);
    await click("Next");
    await click("Verify original");
    await expect(p.getByRole("status")).toHaveText("Match");
    await shot("Match", 7);
    await click("Compare altered sample");
    await expect(p.getByRole("status")).toHaveText("Mismatch");
    await shot("Integrity", 7);
    await click("Next");
    await shot("Activity", 8);
    await click("Finish");
    await p.reload();
    await click("Explore Platform");
    await expect(p.getByText(/Storage addendum/)).toBeVisible();
    async function nav(name: string) {
      if (width < 500) await click("Menu");
      await p.locator("aside").getByText(name, { exact: true }).click();
    }
    await nav("Matters");
    await shot("Matters");
    await p.getByText("View records").first().click();
    await p
      .locator(".row")
      .filter({ hasText: "Warehouse service" })
      .first()
      .click();
    await p.getByText("Versions and review tools").click();
    await click("Edit latest");
    await shot("Edit");
    await nav("Ask AI");
    await p.getByText(/lunar mining/).click();
    await expect(p.getByText(/Insufficient evidence/)).toBeVisible();
    p.on("dialog", (d) => d.accept());
    await click("Reset demo");
    await expect(p.getByText(/Storage addendum/)).toHaveCount(0);
    await click("Start Guided Demo");
    await click("Next");
    await click("Back");
    await click("Exit tour");
    expect(errors).toEqual([]);
  });
test("mobile capture validation", async ({ page: p }) => {
  await p.setViewportSize({ width: 375, height: 812 });
  await p.goto("/");
  await p.getByText("Explore Platform").click();
  await p.getByText("Recent documents").waitFor();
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
  await p.getByText("Explore Platform").click();
  await p.getByText("Scan document").click();
  await p.locator("input[multiple]").setInputFiles({
    name: "lease.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await pdf.save()),
  });
  await expect(p.locator("textarea").last()).toHaveValue("Rent due Friday");
  await expect(p.locator("canvas").last()).toHaveAttribute("height", "1100");
  await p.getByText("Save reviewed document").click();
  await p.getByText("File fingerprint").click();
  await p.getByText("Versions and review tools").click();
  const proof = await p.getByText(/^SHA-256/).innerText();
  await p.getByText("Edit latest").click();
  await p.locator("textarea").first().fill("Edited transcript");
  await p.getByText("Save reviewed revision").click();
  await expect(p.getByText("Edited transcript")).toBeVisible();
  await p.getByText("File fingerprint").click();
  await p.getByText("Versions and review tools").click();
  await expect(p.getByText(/^SHA-256/)).toHaveText(proof);
  await p.getByText("Original version").click();
  await expect(p.getByText("Fictional lease")).toBeVisible();
});
test("OCR failure offers manual review", async ({ page: p }) => {
  await p.route("**/local/worker.min.js", (route) => route.abort());
  await p.goto("/");
  await p.getByText("Explore Platform").click();
  await p.getByText("Scan document").click();
  await p.getByText("Use sample scanned document").click();
  await p.getByText("Process OCR").click();
  await expect(p.getByText(/OCR unavailable/)).toBeVisible({ timeout: 8000 });
  await expect(p.locator("textarea")).toBeEditable();
});
