import { expect, test } from "@playwright/test";

for (const prefix of ["", "/zh-tw", "/zh-cn"]) {
  test(`${prefix || "English"} short phone shows the summary and opening paragraph before scrolling @mobile`, async ({
    page,
  }) => {
    for (const viewport of [
      { width: 320, height: 568 },
      { width: 375, height: 667 },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto(`${prefix}/memos/microsoft-stock-analysis-fiscal-year-2024`);
      await page.evaluate(() => document.fonts.ready);
      const summary = page.locator(".article-lead");
      const opening = page.locator(".memo-section").first();
      const paragraph = opening.locator("p").first();
      await expect(summary).toBeInViewport({ ratio: 1 });
      await expect(page.locator(".memo-toc button").first()).toHaveAttribute("aria-expanded", "false");
      await expect(page.locator("h1")).toHaveCSS("font-size", "38px");
      await expect(opening.locator("h2")).toHaveCSS("font-size", "21px");
      await expect(opening.locator("h3").first()).toHaveCSS("font-size", "16px");
      await expect(opening.locator("h3").first()).toHaveCSS("font-weight", "700");
      await expect(opening.locator("h2")).toBeInViewport({ ratio: 1 });
      await expect(paragraph).toHaveCSS("font-size", "16px");
      await expect(paragraph).toHaveCSS("line-height", "24px");
      const firstLine = await paragraph.evaluate((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        const line = range.getClientRects()[0]!;
        return { top: line.top, bottom: line.bottom, left: line.left, right: line.right };
      });
      expect(firstLine.top).toBeGreaterThanOrEqual(0);
      expect(firstLine.bottom).toBeLessThanOrEqual(viewport.height);
      expect(firstLine.left).toBeGreaterThanOrEqual(0);
      expect(firstLine.right).toBeLessThanOrEqual(viewport.width);
      expect(await page.evaluate(() => window.scrollY)).toBe(0);
    }
  });

  test(`${prefix || "English"} MDX article preserves research and responsive layout @mobile`, async ({
    page,
  }, testInfo) => {
    await page.goto(`${prefix}/memos/microsoft-stock-analysis-fiscal-year-2024`);
    const body = page.locator(".article-body");
    await expect(body).toHaveAttribute("lang", "en");
    await expect(body.locator("p")).toHaveCount(40);
    await expect(body.locator(".memo-section")).toHaveCount(3);
    await expect(body.locator(".memo-references a")).toHaveCount(5);
    await expect(body.getByRole("heading", { level: 3, name: "Investment conclusion", exact: true })).toHaveCount(3);
    for (const width of testInfo.project.name === "webkit" ? [320, 390] : [320, 390, 834, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(() => document.fonts.ready);
      await expect(body).toBeVisible();
      const hero = page.locator(".memo-article-header");
      await expect(hero).toHaveCSS("padding-top", width <= 800 ? "32px" : "64px");
      await expect(hero).toHaveCSS("padding-bottom", "0px");
      await expect(page.locator(".memo-article-body")).toHaveCSS("padding-bottom", "64px");
      for (const [before, after, gap] of [
        [".article-meta", ".article-lead", 24],
        [".memo-references h2", ".memo-references li", 32],
        [".article-disclaimer h2", ".article-disclaimer p", 24],
      ] as const) {
        const first = (await page.locator(before).first().boundingBox())!;
        const next = (await page.locator(after).first().boundingBox())!;
        expect(next.y - first.y - first.height).toBeCloseTo(gap, 0);
      }
      const panel = body.locator(".memo-references");
      await expect(panel).toHaveCSS("padding-inline", width <= 800 ? "24px" : "48px");
      const paragraph = body.locator("p + p").first();
      const paragraphGap = await paragraph.evaluate(
        (p) => p.getBoundingClientRect().top - p.previousElementSibling!.getBoundingClientRect().bottom,
      );
      expect(paragraphGap).toBeCloseTo(24, 1);
      const subsectionGaps = await body.locator(".memo-subsection").evaluateAll((sections) =>
        sections.map((section) => {
          const heading = section.querySelector("h3")!.getBoundingClientRect();
          const paragraph = section.querySelector("h3 + p")!.getBoundingClientRect();
          return {
            above: heading.top - section.previousElementSibling!.getBoundingClientRect().bottom,
            below: paragraph.top - heading.bottom,
          };
        }),
      );
      expect(subsectionGaps.length).toBeGreaterThan(0);
      for (const { above, below } of subsectionGaps) {
        expect(above).toBeCloseTo(48, 1);
        expect(below).toBeCloseTo(paragraphGap, 1);
      }
      const entryGaps = await panel
        .locator("li + li")
        .evaluateAll((entries) =>
          entries.map(
            (li) => li.getBoundingClientRect().top - li.previousElementSibling!.getBoundingClientRect().bottom,
          ),
        );
      for (const gap of entryGaps) expect(gap).toBeCloseTo(paragraphGap, 1);
      await expect(hero.locator("h1")).toHaveCSS(
        "font-size",
        width <= 430 ? "38px" : width < 800 ? "51px" : width < 1200 ? "67px" : "90px",
      );
      await expect(hero.locator("h1")).toHaveCSS("margin-block-start", "0px");
      await expect(hero.locator("h1")).toHaveCSS("margin-block-end", "24px");
      const share = hero.getByRole("button");
      await expect(share).toBeEnabled();
      const metadataText = hero.locator(".article-meta time");
      for (const [property, value] of [
        ["font-size", "16px"],
        ["line-height", "24px"],
        ["font-weight", "400"],
      ] as const) {
        await expect(metadataText).toHaveCSS(property, value);
        await expect(share).toHaveCSS(property, value);
      }
      await expect(page.locator(".memo-article-body").getByRole("button")).toHaveCount(1);
      const meta = (await hero.locator(".article-meta").boundingBox())!;
      const action = (await share.boundingBox())!;
      expect(action.x + action.width).toBeCloseTo(meta.x + meta.width, 0);
      const date = (await metadataText.boundingBox())!;
      const duration = (await hero.locator(".article-meta time + span").boundingBox())!;
      expect(duration.y).toBeCloseTo(date.y, 0);
      expect(action.y).toBeLessThan(date.y + date.height);
      if (width === 390) {
        await page.setViewportSize({ width, height: 844 });
        await expect(page.locator(".article-lead")).toBeInViewport({ ratio: 1 });
        await expect(body.locator("h2").first()).toBeInViewport({ ratio: 1 });
        await expect(body.locator("p").first()).toBeInViewport();
      }
      expect(action.x).toBeGreaterThanOrEqual(meta.x);
      expect(action.x + action.width).toBeLessThanOrEqual(meta.x + meta.width + 1);
      const titleBox = await page.locator(".memo-article h1").boundingBox();
      const headerBox = (await page.locator(".site-header").boundingBox())!;
      expect(titleBox!.x).toBeCloseTo(headerBox.x, 1);
      expect(titleBox!.width).toBeCloseTo(headerBox.width, 1);
      expect(meta.width).toBeCloseTo(headerBox.width, 1);
      const regions = [
        body,
        panel,
        page.locator(".article-lead"),
        page.locator(".article-disclaimer"),
        page.locator(".memo-toc"),
      ];
      if (prefix) regions.push(page.locator(".article-notes"));
      for (const region of regions) {
        const box = (await region.boundingBox())!;
        expect(box.x).toBeCloseTo(headerBox.x, 1);
        expect(box.width).toBeCloseTo(headerBox.width, 1);
      }
      for (const theme of ["light", "dark"]) {
        await page.evaluate((theme) => document.documentElement.setAttribute("data-theme", theme), theme);
        await expect(body).toHaveCSS("font-size", "16px");
        await expect(body).toHaveCSS("line-height", "24px");
        for (const element of await body.locator("h2, h3, p, li, a, strong, blockquote").all()) {
          const style = await element.evaluate((node) => {
            const css = getComputedStyle(node);
            return {
              tag: node.tagName,
              size: parseFloat(css.fontSize),
              leading: parseFloat(css.lineHeight),
              weight: css.fontWeight,
              tracking: css.letterSpacing,
              font: css.fontFamily,
              quote: !!node.closest("blockquote"),
            };
          });
          expect(style.font).toContain("Jost");
          expect(["400", "700"]).toContain(style.weight);
          expect(["0px", "normal"]).toContain(style.tracking);
          const heading = style.tag === "H2" || style.tag === "H3";
          const size = style.tag === "H2" ? (width < 800 ? 28 : 38) : style.tag === "H3" || style.quote ? 21 : 16;
          expect(style.size).toBe(size);
          expect(style.leading).toBeCloseTo(size * (heading || style.quote ? 1.15 : 1.5), 1);
        }
        await expect(body.locator(".memo-references ol")).toHaveCSS("list-style-type", "decimal");
        await expect(body.locator(".memo-references a").first()).toHaveCSS("text-decoration-line", "underline");
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  });
}

test("Typeset memo preserves enlarged text and local scope", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/memos/microsoft-stock-analysis-fiscal-year-2024");
  await page.addStyleTag({ content: "html {font-size:200% !important;}" });
  await expect(page.locator(".article-body")).toHaveCSS("font-size", "32px");
  await expect(page.locator(".article-body")).toHaveCSS("line-height", "48px");
  await expect(page.locator(".typeset")).toHaveCount(1);
  await expect(
    page.locator(".memo-article-header .typeset, .article-lead.typeset, .article-disclaimer.typeset"),
  ).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("article outline spacing changes at 801px @mobile", async ({ page }) => {
  await page.goto("/memos/microsoft-stock-analysis-fiscal-year-2024");
  for (const [width, gap] of [
    [800, 24],
    [801, 48],
  ] as const) {
    await page.setViewportSize({ width, height: 900 });
    const outline = (await page.locator(".memo-toc").boundingBox())!;
    const body = (await page.locator(".article-body").boundingBox())!;
    expect(body.y - outline.y - outline.height).toBeCloseTo(gap, 1);
  }
});
