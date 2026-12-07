import { expect, test } from "@playwright/test";

const surfaces = [
  { path: "/", values: ".kpi-value strong, .performance-value strong", heading: ".performance-home h2" },
  { path: "/portfolio", values: ".kpi-value strong", heading: "#portfolio-holdings-title" },
  { path: "/performance", values: ".kpi-value strong", heading: ".returns .section-heading h2" },
  { path: "/support", values: ".support-amount-option strong", heading: ".support-section h2" },
];

for (const prefix of ["", "/zh-tw", "/zh-cn"]) {
  for (const mobile of [false, true]) {
    test(
      `${prefix || "English"} financial values retain their assigned scale and complete content on ${mobile ? "mobile" : "desktop"}`,
      mobile ? { tag: "@mobile" } : {},
      async ({ page, browserName }) => {
        for (const width of mobile ? [320, 390, 800] : [801, 900, 1440]) {
          await page.setViewportSize({ width, height: 1000 });
          for (const surface of surfaces) {
            await page.goto(`${prefix}${surface.path === "/" ? "" : surface.path}` || "/");
            await page.evaluate(() => document.fonts.ready);
            const values = page.locator(surface.values);
            const originalValues = await values.allTextContents();
            expect(originalValues.length).toBeGreaterThan(0);
            for (const scale of [1, 2]) {
              if (scale === 2) await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
              for (const [index, value] of (await values.all()).entries()) {
                const size = await value.evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize));
                const featured = await value.evaluate((element) => element.matches(".performance-value strong"));
                const expected =
                  surface.path === "/support"
                    ? width < 1200
                      ? 51
                      : 67
                    : featured
                      ? width < 800
                        ? 51
                        : width < 1200
                          ? 67
                          : 90
                      : surface.path === "/portfolio" && width === 320 && index === 0
                        ? 38
                        : 51;
                expect(size).toBe(expected * scale);
                await expect(value).toHaveCSS("font-weight", "700");
                await expect(value).toHaveCSS("letter-spacing", /^(normal|0px)$/);
                expect(await value.evaluate((element) => parseFloat(getComputedStyle(element).lineHeight))).toBeCloseTo(
                  size * 1.15,
                  1,
                );
                await expect(value).toHaveCSS("font-variant-numeric", "tabular-nums");
                const geometry = await value.evaluate((element) => {
                  const range = document.createRange();
                  range.selectNodeContents(element);
                  const rects = [...range.getClientRects()].map((rect) => ({
                    top: rect.top,
                    left: rect.left,
                    width: rect.width,
                    height: rect.height,
                  }));
                  return { lines: new Set(rects.map((rect) => Math.round(rect.top))).size, rects };
                });
                expect(
                  geometry.lines,
                  `${prefix}${surface.path} at ${width}px / ${scale}x: ${await value.innerText()} ${JSON.stringify(geometry.rects)}`,
                ).toBe(1);
              }
              for (const [index, region] of (await page.locator(".financial-value-scroll").all()).entries()) {
                const dimensions = await region.evaluate((element) => ({
                  width: element.clientWidth,
                  content: element.scrollWidth,
                }));
                if (surface.path === "/portfolio" && index === 0 && width === 320) {
                  expect(dimensions.content > dimensions.width + 1).toBe(scale === 2);
                }
                if (await region.evaluate((el) => !!el.closest(".performance-value"))) {
                  const overflows = dimensions.content > dimensions.width + 1;
                  if (width === 320) expect(overflows).toBe(scale === 2);
                  if (overflows) {
                    await expect(region).toHaveAttribute("tabindex", "0");
                    await expect(region).toHaveAccessibleDescription(
                      prefix === ""
                        ? "Scroll to View Full Value"
                        : prefix === "/zh-tw"
                          ? "左右滑動查看完整數值"
                          : "左右滑动查看完整数值",
                    );
                  } else {
                    await expect(region).not.toHaveAttribute("tabindex");
                    await expect(region).not.toHaveAttribute("aria-describedby");
                  }
                }
                if (dimensions.content > dimensions.width + 1) {
                  await region.focus();
                  await expect(region).toBeFocused();
                  // Mobile WebKit emulates touch input, without native arrow-key overflow scrolling.
                  if (browserName !== "webkit") {
                    await region.press("ArrowRight");
                    await expect.poll(() => region.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
                  }
                  // Verify the entire original number remains available at the scroll endpoint.
                  await region.evaluate((element) => {
                    element.scrollLeft = element.scrollWidth;
                  });
                  await expect
                    .poll(() => region.evaluate((element) => element.scrollLeft + element.clientWidth))
                    .toBeGreaterThanOrEqual(dimensions.content - 1);
                  await region.evaluate((element) => {
                    element.scrollLeft = 0;
                  });
                }
              }
              await expect(values).toHaveText(originalValues);
              const overflow = await page.locator("body").evaluate((body) =>
                [...body.querySelectorAll("*")]
                  .filter((element) => element.getBoundingClientRect().right > innerWidth + 1)
                  .map((element) => ({ tag: element.tagName, text: element.textContent?.trim().slice(0, 80) }))
                  .slice(-10),
              );
              expect(
                await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
                `${prefix}${surface.path} at ${width}px / ${scale}x: ${JSON.stringify(overflow)}`,
              ).toBe(true);
            }
          }
        }
      },
    );
  }
}

for (const prefix of ["", "/zh-tw", "/zh-cn"]) {
  test(
    `${prefix || "English"} market value fits across mobile card padding changes`,
    { tag: "@mobile" },
    async ({ page }) => {
      await page.goto(`${prefix}/portfolio`);
      const region = page.locator(".portfolio-kpis .financial-value-scroll").first();
      await page.evaluate(() => document.fonts.ready);
      for (const width of [320, 351, 352, 369, 370, 383, 384, 385, 386, 390]) {
        await page.setViewportSize({ width, height: 844 });
        const box = await region.evaluate((el) => ({
          width: el.clientWidth,
          content: el.scrollWidth,
          size: getComputedStyle(el.querySelector("strong")!).fontSize,
        }));
        expect(box.content, `market value at ${width}px`).toBeLessThanOrEqual(box.width);
        expect(box.size).toBe(box.width < 322 ? "38px" : "51px");
      }
    },
  );
}

test.describe("Home XIRR without JavaScript", () => {
  // Use a keyboard-capable browser at phone width instead of touch-only iPhone emulation.
  test.use({ javaScriptEnabled: false, isMobile: false, hasTouch: false, viewport: { width: 320, height: 900 } });

  for (const path of ["/", "/zh-tw", "/zh-cn"]) {
    test(`${path} scrolls the enlarged value by keyboard @mobile`, async ({ page, browserName }) => {
      await page.goto(path);
      await page.evaluate(() => document.documentElement.style.setProperty("font-size", "200%"));
      await page.evaluate(() => document.fonts.ready);
      const region = page.locator(".performance-value").getByRole("region", { name: "XIRR", exact: true });
      const remaining = () => region.evaluate((el) => el.scrollWidth - el.clientWidth - el.scrollLeft);
      expect(await remaining()).toBeGreaterThan(1);
      await expect(region).toHaveAttribute("tabindex", "0");
      await expect
        .poll(
          async () => {
            await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
            return region.evaluate((el) => el === document.activeElement);
          },
          { intervals: [0] },
        )
        .toBe(true);
      await expect
        .poll(
          async () => {
            await page.keyboard.press("ArrowRight");
            return remaining();
          },
          { intervals: [100] },
        )
        .toBeLessThanOrEqual(1);
    });
  }
});
