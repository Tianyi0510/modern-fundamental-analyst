import { expect, test } from "@playwright/test";

for (const { prefix, cumulative, annualized, homeNote, moneyNote, note } of [
  {
    prefix: "",
    cumulative: "Cumulative portfolio return",
    annualized: "Annualized portfolio return",
    homeNote: "Reconstructed time-weighted return since inception",
    moneyNote: "Money-weighted return (XIRR), reflecting the timing of investments",
    note: "Time-weighted return · reconstructed · cumulative",
  },
  {
    prefix: "/zh-tw",
    cumulative: "投資組合累積報酬率",
    annualized: "投資組合年化報酬率",
    homeNote: "自成立以來重建的時間加權報酬率",
    moneyNote: "資金加權報酬率（XIRR），反映資金投入的時點",
    note: "時間加權報酬・重建值・累積",
  },
  {
    prefix: "/zh-cn",
    cumulative: "投资组合累计回报率",
    annualized: "投资组合年化回报率",
    homeNote: "自成立以来重建的时间加权回报率",
    moneyNote: "资金加权回报率（XIRR），反映资金投入的时间",
    note: "时间加权回报・重建值・累计",
  },
]) {
  test(`${prefix || "English"} Home and Performance display the same reconstructed TWR`, async ({ page }) => {
    for (const path of ["/", "/performance"]) {
      await page.goto(`${prefix}${path}`);
      const metric = page
        .getByRole("main")
        .getByRole("term")
        .filter({ hasText: path === "/" ? cumulative : "TWRR" })
        .locator("..");
      await expect(metric.locator("strong")).toHaveText("+31.30%");
      await expect(metric.locator("small")).toHaveText(path === "/" ? homeNote : note);
      const xirrNote =
        prefix === "/zh-tw"
          ? "資金加權報酬・年化"
          : prefix === "/zh-cn"
            ? "资金加权回报・年化"
            : "Money-weighted return · annualized";
      await expect(page.locator(path === "/" ? ".metric-band" : ".performance-summary")).toContainText(
        path === "/" ? moneyNote : xirrNote,
      );
      if (path === "/") {
        await expect(page.locator(".metric-band dt").last()).toHaveText(annualized);
        await expect(page.locator(".metric-band strong")).toHaveText(["+31.30%", "$121,085", "+18.34%"]);
        await expect(page.locator("#home-snapshot-date time")).toHaveAttribute("datetime", "2026-10-31");
        const link = page.locator('.hero a[href$="#methodology"]');
        await expect(link).toHaveAttribute("href", `${prefix}/performance#methodology`);
        await link.click();
        await expect(page.locator("h2#methodology")).toBeInViewport();
        await page.goBack();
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
