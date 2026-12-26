import { expect, test } from "@playwright/test";

for (const { prefix, label, note } of [
  { prefix: "", label: "TWRR", note: "Time-weighted return · reconstructed · cumulative" },
  { prefix: "/zh-tw", label: "TWRR", note: "時間加權報酬・重建值・累積" },
  { prefix: "/zh-cn", label: "TWRR", note: "时间加权回报・重建值・累计" },
]) {
  test(`${prefix || "English"} Home and Performance display the same reconstructed TWR`, async ({ page }) => {
    for (const path of ["/", "/performance"]) {
      await page.goto(`${prefix}${path}`);
      const metric = page.getByRole("main").getByRole("term").filter({ hasText: label }).locator("..");
      await expect(metric.locator("strong")).toHaveText("+22.77%");
      await expect(metric.locator("small")).toHaveText(note);
      const xirrNote =
        prefix === "/zh-tw"
          ? "資金加權報酬・年化"
          : prefix === "/zh-cn"
            ? "资金加权回报・年化"
            : "Money-weighted return · annualized";
      await expect(page.locator(path === "/" ? ".metric-band" : ".performance-summary")).toContainText(xirrNote);
      if (path === "/") {
        await expect(page.locator(".metric-band dt").last()).toHaveText("XIRR");
        await expect(page.locator(".metric-band strong")).toHaveText(["+22.77%", "$113,226", "+12.03%"]);
        await expect(page.locator(".hero time, .hero a[href$='#methodology']")).toHaveCount(0);
        await expect(page.locator("main")).not.toContainText(/As of|截至/);
        const latest = page
          .locator(".hero")
          .getByRole("link", { name: /Read the latest investment memo|閱讀最新投資備忘錄|阅读最新投资备忘录/ });
        await expect(latest).toHaveAttribute("href", `${prefix}/memos/microsoft-stock-analysis-fiscal-year-2024`);
      }
      await page.addStyleTag({ content: "html { font-size: 32px !important; }" });
      for (const width of [320, 390, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.evaluate(() => document.fonts.ready);
        await expect(metric).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      }
    }
  });
}
