import { createPageMetadata } from "@/lib/site-config";
import { SiteHeader } from "@/components/site-header/site-header";
import { PageHero } from "@/components/page-hero";
import { Container } from "@/components/container";
import { PageFooter } from "./page-footer";
import { getNavigationCopy } from "@/lib/navigation-copy";
import { getLocalizedPath, type Locale } from "@/lib/i18n";
import { confirmationCopy } from "@/features/subscriptions/confirmation-copy";
import { SubscriptionConfirmationForm } from "@/features/subscriptions/subscription-confirmation-form";

export function createConfirmationMetadata(locale: Locale) {
  const { subject, body } = confirmationCopy[locale];
  return {
    ...createPageMetadata({
      title: subject,
      description: body,
      path: "/subscription-confirmation",
      indexable: false,
      locale,
    }),
    referrer: "no-referrer" as const,
  };
}

const pageBody: Record<Locale, string> = {
  en: "Confirm that you want to receive updates from Modern Fundamental Analyst. This link expires in 24 hours.",
  "zh-tw": "請確認訂閱，以便收到 Modern Fundamental Analyst 的更新。這個連結在 24 小時內有效。",
  "zh-cn": "请确认订阅，以便收到 Modern Fundamental Analyst 的更新。这个链接在 24 小时内有效。",
};

export async function SubscriptionConfirmationPage({
  locale,
  searchParams,
}: {
  locale: Locale;
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const params = await searchParams;
  const token = typeof params.token === "string" && /^[A-Za-z0-9_-]{43}$/.test(params.token) ? params.token : "";
  const copy = confirmationCopy[locale];
  const title = locale === "en" ? "Confirm Your Subscription" : copy.heading;
  return (
    <div>
      <SiteHeader
        copy={getNavigationCopy(locale)}
        locale={locale}
        languageQuery={token ? new URLSearchParams({ token }).toString() : undefined}
      />
      <main id="main-content" tabIndex={-1}>
        <PageHero variant="standard" title={title} intro={<p>{pageBody[locale]}</p>} />
        <Container className="confirmation-panel grid gap-[var(--space-section-content)] py-[var(--space-section-padding)]">
          <SubscriptionConfirmationForm token={token} locale={locale} />
          <a href={`${getLocalizedPath("/", locale)}#subscribe`}>{getNavigationCopy(locale).home}</a>
        </Container>
      </main>
      <PageFooter locale={locale} />
    </div>
  );
}
