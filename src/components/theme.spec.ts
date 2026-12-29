import { expect, test } from "@playwright/test";
import { colorContrast } from "../../scripts/color-contrast";

test.beforeEach(async ({ context, baseURL }) => {
  // Context routing also covers recorder requests that outlive a document during navigation.
  // Credentialed keepalive requests require an explicit origin, including in WebKit mocks.
  await context.route("https://sentry.invalid/**", (route) =>
    route.fulfill({
      status: 200,
      body: "{}",
      headers: {
        "Access-Control-Allow-Origin": new URL(baseURL!).origin,
        "Access-Control-Allow-Credentials": "true",
        "Access-Control-Allow-Headers": "Content-Type, Sentry-Trace, Baggage",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
      },
    }),
  );
});

const labels = [
  { prefix: "", label: "Appearance" },
  { prefix: "/zh-tw", label: "外觀" },
  { prefix: "/zh-cn", label: "外观" },
];
for (const { prefix } of labels) {
  test(`${prefix || "English"} theme toggle persists and overrides the initial system preference @mobile`, async ({
    page,
    browserName,
  }) => {
    // WebKit can tear down a document before Playwright fulfills its final keepalive envelope.
    // Stub only the fake SDK endpoint here. The transport tests below still exercise the network.
    await page.addInitScript(() => {
      const originalFetch = window.fetch.bind(window);
      window.fetch = (input, init) => {
        const url = new URL(input instanceof Request ? input.url : String(input), location.href);
        if (url.origin === "https://sentry.invalid" && url.pathname === "/api/1/envelope/") {
          return Promise.resolve(new Response("{}", { status: 200 }));
        }
        return originalFetch(input, init);
      };
    });
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));
    await page.emulateMedia({ colorScheme: "dark" });
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(`${prefix}/contact`);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    const appearance = page.locator(".header-actions [data-theme-toggle]");
    await expect(appearance).toBeEnabled();
    await expect(page.locator("body")).toHaveCSS("background-color", "rgb(41, 41, 41)");
    await expect(page.locator("body")).toHaveCSS("color", "rgb(255, 255, 255)");
    const language = page.locator(".language-trigger");
    await language.focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press("Tab");
    await expect(appearance).toBeFocused();
    for (const width of [1151, 1280, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      const logo = await page.locator("header .wordmark").boundingBox();
      const adjacent = page.locator(width < 1280 ? ".mobile-menu-button" : ".header-actions nav a").first();
      const actions = await adjacent.boundingBox();
      expect(logo).not.toBeNull();
      expect(actions).not.toBeNull();
      expect(actions!.x, `Header overlap at ${width}px`).toBeGreaterThanOrEqual(logo!.x + logo!.width);
    }
    await appearance.press("Space");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect(page.locator("body")).toHaveCSS("background-color", "rgb(255, 255, 255)");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await page.locator(".header-actions [data-theme-toggle]").click();
    for (const route of [
      "",
      "/about",
      "/portfolio",
      "/performance",
      "/memos",
      "/contact",
      "/support",
      "/disclaimer",
      "/subscription-preferences",
      "/memos/microsoft-stock-analysis-fiscal-year-2024",
    ]) {
      await page.goto(`${prefix}${route}` || "/");
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
      await expect(page.locator("body")).toHaveCSS("background-color", "rgb(41, 41, 41)");
      const samples = await page
        .locator("main h1, main h2, main p, .portfolio-row td, .portfolio-kpis small, .metric small")
        .evaluateAll((elements) =>
          elements
            .filter((e) => e.checkVisibility())
            .map((e) => {
              const s = getComputedStyle(e);
              const normalize = (color: string) => {
                const canvas = document.createElement("canvas");
                canvas.width = canvas.height = 1;
                const context = canvas.getContext("2d")!;
                context.fillStyle = color;
                context.fillRect(0, 0, 1, 1);
                const [r = 0, g = 0, b = 0, a = 255] = context.getImageData(0, 0, 1, 1).data;
                return `rgba(${r}, ${g}, ${b}, ${a / 255})`;
              };
              let parent: Element | null = e;
              let background = "";
              while (parent) {
                const bg = getComputedStyle(parent).backgroundColor;
                if (bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") {
                  background = bg;
                  break;
                }
                parent = parent.parentElement;
              }
              return {
                text: e.textContent?.slice(0, 35),
                color: normalize(s.color),
                background: normalize(background),
                opacity: Number(s.opacity),
              };
            }),
        );
      for (const sample of samples)
        expect(
          colorContrast(sample.color, sample.background, sample.opacity),
          JSON.stringify(sample),
        ).toBeGreaterThanOrEqual(4.5);
      await expect(page.locator("header .wordmark .brand-logo")).toHaveText("Modern Fundamental Analyst.");
      if (!prefix && !route && browserName === "chromium") {
        await page.locator(".header-actions [data-theme-toggle]").click();
        await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

        await page.locator(".header-actions [data-theme-toggle]").click();
      }
      for (const width of [320, 390, 1440]) {
        await page.setViewportSize({ width, height: 1000 });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
          `${route} at ${width}px`,
        ).toBe(true);
      }
      await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
    if (!prefix) {
      await page.goto("/zh-tw/contact");
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
      await expect(page.locator(".header-actions [data-theme-toggle]")).toHaveAccessibleName("切換至淺色模式");
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${prefix}/contact`);
    await page.locator(".mobile-menu-button").click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(page.locator(".mobile-menu-layer")).toHaveAttribute("data-menu-phase", "open");
    await expect(page.locator(".mobile-menu-close")).toHaveCSS("color", "rgb(0, 0, 0)");

    await dialog.locator("[data-theme-toggle]").click();
    await page.emulateMedia({ colorScheme: "light" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await page.emulateMedia({ colorScheme: "dark" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
    await expect(page.locator(".mobile-menu-button")).toBeFocused();
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect(page.locator(".header-actions [data-theme-toggle]")).toBeHidden();
    expect(pageErrors).toEqual([]);
  });
}

test("system appearance works without JavaScript @mobile", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, colorScheme: "dark" });
  try {
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator("body")).toHaveCSS("background-color", "rgb(41, 41, 41)");
    await expect(page.locator("header .wordmark .brand-logo")).toHaveText("Modern Fundamental Analyst.");
    await page.emulateMedia({ colorScheme: "light" });
    await expect(page.locator("body")).toHaveCSS("background-color", "rgb(255, 255, 255)");
    await expect(page.locator("header .wordmark .brand-logo")).toHaveText("Modern Fundamental Analyst.");
  } finally {
    await context.close();
  }
});

test("saved appearance is not misrepresented before hydration", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => localStorage.setItem("mfa:theme:v1", "dark"));
  let release!: () => void;
  const scriptsReady = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/_next/static/chunks/*.js", async (route) => {
    await scriptsReady;
    await route.continue();
  });
  try {
    await page.goto("/contact", { waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    const appearance = page.locator(".header-actions [data-theme-toggle]");
    await expect(appearance).toHaveAccessibleName("Appearance");
    await expect(appearance).toBeDisabled();
  } finally {
    release();
  }
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator(".header-actions [data-theme-toggle]")).toHaveAccessibleName("Switch to Light Mode");
  await expect(page.locator(".header-actions [data-theme-toggle]")).toBeEnabled();
});

test("isolated monitoring transport accepts credentialed keepalive requests @mobile", async ({ page }) => {
  await page.goto("/contact");
  expect(
    await page.evaluate(async () => {
      const response = await fetch("https://sentry.invalid/cors-probe", {
        method: "POST",
        body: "{}",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        keepalive: true,
      });
      return response.ok;
    }),
  ).toBe(true);
});

test("monitoring requests remain intercepted after their document navigates @mobile", async ({ page, context }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  let started = false;
  let completed = false;
  let release!: () => void;
  const responseReady = new Promise<void>((resolve) => {
    release = resolve;
  });
  const endpoint = "https://sentry.invalid/navigation-probe";
  await context.route(endpoint, async (route) => {
    started = true;
    await responseReady;
    await route.fallback();
    completed = true;
  });
  try {
    await page.goto("/contact");
    await page.evaluate((url) => {
      void fetch(url, { method: "POST", body: "{}", credentials: "include", keepalive: true }).catch(() => {});
    }, endpoint);
    await expect.poll(() => started).toBe(true);
    await page.goto("/about", { waitUntil: "domcontentloaded" });
    release();
    await expect.poll(() => completed).toBe(true);
    expect(errors).toEqual([]);
  } finally {
    release();
  }
});

for (const { prefix } of labels) {
  test(`${prefix || "English"} About reference links retain visible keyboard focus in both themes`, async ({
    page,
  }) => {
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      await page.goto(`${prefix}/about`);
      await expect(page.locator("html")).toHaveAttribute("data-theme", colorScheme);
      await page.keyboard.press("Tab");
      for (const link of await page.locator(".source-link").all()) {
        await link.focus();
        const sample = await link.evaluate((element) => {
          const style = getComputedStyle(element);
          return {
            focused: element.matches(":focus-visible"),
            outline: style.outlineColor,
            width: parseFloat(style.outlineWidth),
            outlineStyle: style.outlineStyle,
            text: style.color,
            background: getComputedStyle(document.body).backgroundColor,
          };
        });
        expect(sample.focused).toBe(true);
        expect(sample.outlineStyle).toBe("solid");
        expect(sample.width).toBeGreaterThanOrEqual(2);
        expect(colorContrast(sample.outline, sample.background)).toBeGreaterThanOrEqual(3);
        expect(colorContrast(sample.text, sample.background)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
}

test("approved neutral palette keeps secondary text and field boundaries readable", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/contact");
  const field = page.locator('main input[name="email"]').first();
  await expect(field).toBeVisible();
  const sample = await field.evaluate((element) => {
    const style = getComputedStyle(element);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const context = canvas.getContext("2d")!;
    const rgb = (color: string) => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
      const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
      return `rgb(${r}, ${g}, ${b})`;
    };
    return { border: rgb(style.borderTopColor), background: rgb(style.backgroundColor), text: rgb(style.color) };
  });
  expect(colorContrast(sample.border, sample.background)).toBeGreaterThanOrEqual(3);
  expect(colorContrast(sample.text, sample.background)).toBeGreaterThanOrEqual(4.5);
  const introduction = page.locator(".page-intro p").first();
  await expect(introduction).toBeVisible();
  const text = await introduction.evaluate((element) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const context = canvas.getContext("2d")!;
    context.fillStyle = getComputedStyle(element).color;
    context.fillRect(0, 0, 1, 1);
    const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
    return `rgb(${r}, ${g}, ${b})`;
  });
  expect(colorContrast(text, "rgb(245, 247, 250)")).toBeGreaterThanOrEqual(4.5);
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`palette role pairs meet contrast thresholds in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto("/portfolio");
    await expect(page.locator("html")).toHaveAttribute("data-theme", colorScheme);
    const samples = await page.evaluate(() => {
      const textPairs = [
        ["--text-primary", "--surface-primary"],
        ["--text-secondary", "--surface-primary"],
        ["--text-tertiary", "--surface-secondary"],
        ["--text-return-positive", "--surface-primary"],
        ["--text-return-negative", "--surface-primary"],
        ["--text-error", "--surface-primary"],
        ["--text-error", "--surface-secondary"],
        ["--text-return-positive", "--portfolio-row-hover-surface"],
        ["--text-return-negative", "--portfolio-row-hover-surface"],
        ["--text-tertiary", "--portfolio-row-hover-surface"],
        ["--text-secondary", "--memo-card-hover-surface"],
        ["--text-secondary", "--memo-card-pressed-surface"],
        ["--interactive-accent", "--sidebar-hover-surface"],
        ["--interactive-accent", "--sidebar-pressed-surface"],
        ["--text-inverse-secondary", "--surface-inverse"],
        ["--text-inverse-tertiary", "--surface-inverse"],
        ["--interactive-accent", "--surface-selected"],
        ["--sidebar-text", "--sidebar-hover-surface"],
        ["--sidebar-text", "--sidebar-pressed-surface"],
        ["--action-primary-text", "--action-primary-surface"],
        ["--action-primary-hover-text", "--action-primary-hover-surface"],
        ["--action-contrast-hover-text", "--action-contrast-hover-surface"],
        ["--action-inverse-text", "--action-inverse-hover-surface"],
        ["--support-option-selected-text", "--support-option-selected-surface"],
      ];
      const boundaryPairs = [
        ["--border-control", "--surface-primary"],
        ["--border-error", "--surface-primary"],
        ["--focus-ring-color", "--surface-primary"],
        ["--focus-ring-color", "--surface-secondary"],
        ["--chart-benchmark", "--surface-primary"],
        ["--chart-portfolio", "--surface-primary"],
        ["--focus-ring-brand", "--support-option-selected-surface"],
      ];
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 1;
      const context = canvas.getContext("2d")!;
      const normalize = (color: string) => {
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
        const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
        return `rgba(${r}, ${g}, ${b}, ${a! / 255})`;
      };
      return [
        ...textPairs.map((pair) => ({ pair, minimum: 4.5 })),
        ...boundaryPairs.map((pair) => ({ pair, minimum: 3 })),
      ].map(({ pair: [foreground, background], minimum }) => {
        const element = document.createElement("span");
        element.style.color = `var(${foreground})`;
        element.style.backgroundColor = `var(${background})`;
        document.body.append(element);
        const style = getComputedStyle(element);
        const result = {
          foreground,
          background,
          minimum,
          text: normalize(style.color),
          surface: normalize(style.backgroundColor),
        };
        element.remove();
        return result;
      });
    });
    for (const sample of samples) {
      expect(
        colorContrast(sample.text, sample.surface),
        `${sample.foreground} on ${sample.background}`,
      ).toBeGreaterThanOrEqual(sample.minimum);
    }
  });
}

for (const { prefix } of labels) {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`${prefix || "English"} contact labels and subscription placeholders retain contrast in ${colorScheme} @mobile`, async ({
      page,
      browserName,
    }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto(`${prefix}/contact`);
      await expect(page.locator("html")).toHaveAttribute("data-theme", colorScheme);
      await page.locator('.contact-band input[name="name"]').fill("Contrast check");
      await expect(page.locator('.contact-band label:not([aria-hidden="true"])')).toHaveCount(4);
      for (const width of browserName === "webkit" ? [390] : [390, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.locator(".contact-band button").last().focus();
        await expect(page.locator(".contact-band button").last()).toHaveCSS("background-color", "rgb(238, 240, 242)");
        const fields = page.locator(
          '.contact-band label:not([aria-hidden="true"]), .contact-band button, input[placeholder]',
        );
        const samples = await fields.evaluateAll((elements) =>
          elements
            .filter((e) => e.checkVisibility())
            .map((e) => {
              const placeholder = e.matches("input");
              const style = getComputedStyle(e, placeholder ? "::placeholder" : null);
              let ancestor: Element | null = e;
              let background = "transparent";
              while (ancestor) {
                background = getComputedStyle(ancestor).backgroundColor;
                if (background !== "rgba(0, 0, 0, 0)" && background !== "transparent") break;
                ancestor = ancestor.parentElement;
              }
              return {
                text: placeholder ? e.getAttribute("placeholder") : e.textContent,
                color: style.color,
                opacity: Number(style.opacity),
                background,
              };
            }),
        );
        expect(samples.length).toBeGreaterThanOrEqual(8);
        for (const sample of samples) {
          expect(
            colorContrast(sample.color, sample.background, sample.opacity),
            JSON.stringify(sample),
          ).toBeGreaterThanOrEqual(4.5);
        }
      }
    });
  }
}

for (const scheduling of ["missing", "rejected"] as const) {
  test(`mobile navigation, theme and monitoring work with ${scheduling} scheduling APIs @mobile`, async ({
    page,
    context,
  }) => {
    let captured = false;
    let bufferedCaptured = false;
    context.on("request", (request) => {
      if (
        request.url().startsWith("https://sentry.invalid/") &&
        request.postData()?.includes("Buffered scheduling probe")
      )
        bufferedCaptured = true;
      if (
        request.url().startsWith("https://sentry.invalid/") &&
        request.postData()?.includes("Scheduling fallback probe")
      )
        captured = true;
    });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.addInitScript((scheduling) => {
      for (const name of ["requestIdleCallback", "cancelIdleCallback"]) {
        Object.defineProperty(window, name, { configurable: true, value: undefined });
      }
      let firstYield = true;
      Object.defineProperty(window, "scheduler", {
        configurable: true,
        value:
          scheduling === "missing"
            ? undefined
            : {
                yield: () => {
                  if (firstYield) {
                    firstYield = false;
                    // The first startup yield runs after native buffering is installed, before SDK import.
                    window.dispatchEvent(new ErrorEvent("error", { error: new Error("Buffered scheduling probe") }));
                  }
                  return Promise.reject(new Error("Scheduling unavailable"));
                },
              },
      });
    }, scheduling);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    if (scheduling === "rejected" && process.env.PLAYWRIGHT_SENTRY_TEST === "1") {
      await expect.poll(() => bufferedCaptured).toBe(true);
    }
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await page.locator(".mobile-menu-button").click();
    const menu = page.getByRole("dialog");
    await expect(menu).toBeVisible();
    await menu.locator("[data-theme-toggle]").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await menu.getByRole("link", { name: "Contact", exact: true }).click();
    await expect(page).toHaveURL(/\/contact$/);
    await expect(menu).toBeHidden();
    await expect(page.locator("main h1")).toBeVisible();
    expect(errors).toEqual([]);
    if (process.env.PLAYWRIGHT_SENTRY_TEST === "1") {
      await page.evaluate(() => {
        const button = document.createElement("button");
        button.textContent = "Trigger scheduling fallback probe";
        button.onclick = () => {
          throw new Error("Scheduling fallback probe");
        };
        document.body.append(button);
      });
      await page.getByRole("button", { name: "Trigger scheduling fallback probe", exact: true }).click();
      await expect.poll(() => captured).toBe(true);
      expect(errors).toEqual(["Scheduling fallback probe"]);
    }
  });
}

for (const { prefix } of labels) {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`${prefix || "English"} ${colorScheme} allocation and 404 contrast and sidebar rows @mobile`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`${prefix}/`);
      await expect(page.locator("html")).toHaveAttribute("data-theme", colorScheme);
      const card = page.getByRole("complementary").filter({ has: page.getByRole("heading", { level: 3 }) });
      await expect(card).toHaveCSS("background-color", "rgb(125, 203, 250)");
      const colors = await card.evaluate((element) => {
        const background = getComputedStyle(element).backgroundColor;
        const text = Array.from(element.querySelectorAll("h3, span, small, b")).map((node) => {
          const style = getComputedStyle(node);
          return { label: node.textContent, color: style.color, opacity: Number(style.opacity) };
        });
        return { background, text };
      });
      expect(colors.text.length).toBeGreaterThan(10);
      for (const { label, color, opacity } of colors.text) {
        expect(color, label ?? "").toBe("rgb(0, 0, 0)");
        expect(colorContrast(color, colors.background, opacity)).toBeGreaterThanOrEqual(4.5);
      }
      await page.locator('[data-slot="sheet-trigger"]').click();
      const menu = page.getByRole("dialog");
      await menu.locator('[data-slot="collapsible-trigger"]').click();
      const rows = menu.locator(
        '[data-sidebar="menu-button"], [data-slot="collapsible-trigger"], a[hreflang], [data-theme-toggle]',
      );
      await expect(rows).toHaveCount(10);
      for (const row of await rows.all()) {
        await expect(row).toBeVisible();
        await expect(row).toHaveCSS("border-radius", "6px");
      }
      await page.goto(`${prefix}/unknown-theme-review`);
      const code = page.getByText("404", { exact: true });
      await expect(code).toBeVisible();
      const sample = await code.evaluate((el) => ({
        foreground: getComputedStyle(el).color,
        background: getComputedStyle(document.body).backgroundColor,
      }));
      expect(sample.foreground).toBe(colorScheme === "dark" ? "rgb(125, 203, 250)" : "rgb(13, 40, 139)");
      expect(colorContrast(sample.foreground, sample.background)).toBeGreaterThanOrEqual(4.5);
    });
  }
}
