import { dateTextType, sectionNumberType } from "@/components/editorial-type";
import { pageTitleType } from "@/components/page-title-type";
import { HeadingPhrases, ResponsiveHeadingBreak } from "@/components/heading-phrases";
import { holdingPath } from "@/features/portfolio/holding-path";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { portfolioTwrSnapshot } from "@/features/portfolio/portfolio-twr";
import { FinancialValueScroll } from "@/features/portfolio/financial-value-scroll";
import { PortfolioMetric } from "@/features/portfolio/portfolio-metric";
import { HomeReturnBars } from "./home-return-bars";
import { appearance } from "./home-page-content.styles";
import { ButtonLink } from "@/components/button-link";
import Link from "next/link";
import { IntentLink } from "@/components/intent-link";
import { ChartPie, MoveRight } from "lucide-react";
import { MemoCards } from "@/features/memos/memo-cards";
import { PageFooter } from "@/app/_components/page-footer";
import { SiteHeader } from "@/components/site-header/site-header";
import { getLatestMemo, getMemos } from "@/features/memos/memos";
import { getHoldingWeight, portfolioHoldings, portfolioSnapshot } from "@/features/portfolio/portfolio";
import { formatDate, formatPercent, formatUsd } from "@/lib/format";
import { getLocalizedPath, type Locale } from "@/lib/i18n";
import { getNavigationCopy } from "@/lib/navigation-copy";
import { createWebsiteStructuredData } from "@/lib/site-config";
import { Activity } from "react";

const copy = {
  en: {
    hero: ["Value investing", "in the coming waves"],
    heroIntro:
      "I believe investing is for everyone. The mission of Modern Fundamental Analyst is to empower every retail investor.",
    viewPortfolio: "View portfolio",
    readLatest: "Read the latest investment memo",
    portfolioSnapshot: "Portfolio snapshot",
    timeWeightedReturn: "Cumulative portfolio return",
    twrNote: "Reconstructed time-weighted return since inception",
    marketValue: "Holdings market value",
    holdingsUnit: "stocks and ETFs",
    portfolioXirr: "Annualized portfolio return",
    xirrNote: "Money-weighted return (XIRR), reflecting the timing of investments",
    methodology: "How returns are calculated",
    aboutLabel: "01 · About",
    aboutTitle: ["Investment principles and", "continuous learning"],
    aboutCopy:
      "When I pitch a stock, I start with what the business is worth. I keep my portfolio concentrated in businesses I understand. Giving those investments time to compound takes patience and discipline.",
    aboutLink: "Explore the investment approach",
    portfolioLabel: "02 · Portfolio",
    portfolioTitle: ["A concentrated portfolio built", "for long-term compounding"],
    fullPortfolio: "View full portfolio",
    holdingsAllocation: "Holdings allocation",
    other: "Other",
    topHoldings: "Top four holdings and other",
    performanceLabel: "03 · Performance",
    performanceTitle: ["Monthly results disclosed", "with complete transparency"],
    chartLabel: "XIRR comparison chart",
    portfolioName: "Portfolio",
    performanceCopy: (benchmarkReturn: string) =>
      `Portfolio XIRR, versus ${benchmarkReturn} for ${portfolioSnapshot.benchmark} over the same cash-flow period.`,
    asOf: "As of",
    viewPerformance: "Track portfolio performance",
    memosLabel: "04 · Investment memos",
    memosTitle: ["Published investment research", "with accountability"],
    viewAllMemos: "View More Investment Memos",
    contactLabel: "05 · Contact",
    contactTitle: ["Stay connected with", "the latest research"],
    contactLink: "Get in touch",
    marketValueSuffix: "Market value",
    updatedMonthly: "Updated monthly",
  },
  "zh-tw": {
    hero: [
      ["在新一波", "浪潮中"],
      ["實踐", "價值投資"],
    ],
    heroIntro: "我相信每個人都可以投資。Modern Fundamental Analyst 的使命，是幫助每位個人投資者獨立做判斷。",
    viewPortfolio: "查看投資組合",
    readLatest: "閱讀最新投資備忘錄",
    portfolioSnapshot: "投資組合摘要",
    timeWeightedReturn: "投資組合累積報酬率",
    twrNote: "自成立以來重建的時間加權報酬率",
    marketValue: "持股市值",
    holdingsUnit: "檔股票與 ETF",
    portfolioXirr: "投資組合年化報酬率",
    xirrNote: "資金加權報酬率（XIRR），反映資金投入的時點",
    methodology: "報酬率如何計算",
    aboutLabel: "01 · 關於",
    aboutTitle: ["投資原則與", "持續學習"],
    aboutCopy:
      "提出個股投資觀點前，我先問這家企業值多少錢。我的持股集中在自己了解的企業。要讓複利發揮作用，需要時間，也需要耐心與紀律。",
    aboutLink: "探索投資研究方式",
    portfolioLabel: "02 · 投資組合",
    portfolioTitle: ["為長期複利而建立的", "集中投資組合"],
    fullPortfolio: "查看完整投資組合",
    holdingsAllocation: "持倉佔比",
    other: "其他",
    topHoldings: "前四大持倉與其他",
    performanceLabel: "03 · 績效",
    performanceTitle: ["每月完整公開", "投資績效"],
    chartLabel: "XIRR 比較圖表",
    portfolioName: "投資組合",
    performanceCopy: (benchmarkReturn: string) =>
      `投資組合 XIRR；相同現金流期間的 ${portfolioSnapshot.benchmark} 為 ${benchmarkReturn}。`,
    asOf: "截至",
    viewPerformance: "追蹤投資組合績效",
    memosLabel: "04 · 投資備忘錄",
    memosTitle: ["公開投資研究，", ["為自己的", "判斷負責"]],
    viewAllMemos: "查看更多投資備忘錄",
    contactLabel: "05 · 聯絡",
    contactTitle: ["持續掌握", "最新研究"],
    contactLink: "聯絡",
    marketValueSuffix: "市場價值",
    updatedMonthly: "每月更新",
  },
  "zh-cn": {
    hero: [
      ["在新一轮", "浪潮中"],
      ["践行", "价值投资"],
    ],
    heroIntro: "我相信每个人都可以投资。Modern Fundamental Analyst 的使命，是帮助每位个人投资者独立做判断。",
    viewPortfolio: "查看投资组合",
    readLatest: "阅读最新投资备忘录",
    portfolioSnapshot: "投资组合摘要",
    timeWeightedReturn: "投资组合累计回报率",
    twrNote: "自成立以来重建的时间加权回报率",
    marketValue: "持仓市值",
    holdingsUnit: "只股票与 ETF",
    portfolioXirr: "投资组合年化回报率",
    xirrNote: "资金加权回报率（XIRR），反映资金投入的时间",
    methodology: "回报率如何计算",
    aboutLabel: "01 · 关于",
    aboutTitle: ["投资原则与", "持续学习"],
    aboutCopy:
      "分析一只股票是否值得投资时，我先问这家企业值多少钱。我的持仓集中在自己了解的企业。要让复利发挥作用，需要时间，也需要耐心和纪律。",
    aboutLink: "探索投资研究方式",
    portfolioLabel: "02 · 投资组合",
    portfolioTitle: ["为长期复利而建立的", "集中投资组合"],
    fullPortfolio: "查看完整投资组合",
    holdingsAllocation: "持仓占比",
    other: "其他",
    topHoldings: "前四大持仓与其他",
    performanceLabel: "03 · 业绩",
    performanceTitle: ["每月完整披露", "投资业绩"],
    chartLabel: "XIRR 比较图表",
    portfolioName: "投资组合",
    performanceCopy: (benchmarkReturn: string) =>
      `投资组合 XIRR；相同现金流期间的 ${portfolioSnapshot.benchmark} 为 ${benchmarkReturn}。`,
    asOf: "截至",
    viewPerformance: "追踪投资组合业绩",
    memosLabel: "04 · 投资备忘录",
    memosTitle: ["公开投资研究，", ["为自己的", "判断负责"]],
    viewAllMemos: "查看更多投资备忘录",
    contactLabel: "05 · 联系",
    contactTitle: ["持续关注", "最新研究"],
    contactLink: "联系",
    marketValueSuffix: "市场价值",
    updatedMonthly: "每月更新",
  },
} as const;

const featuredHoldings = portfolioHoldings.toSorted((a, b) => b.marketValue - a.marketValue).slice(0, 4);
const featuredWeights = featuredHoldings.map((holding) => getHoldingWeight(holding.marketValue));
const otherWeight = 100 - featuredWeights.reduce((total, weight) => total + weight, 0);
const allocationStops = [...featuredWeights, otherWeight].reduce<number[]>((stops, weight) => {
  stops.push((stops.at(-1) ?? 0) + weight);
  return stops;
}, []);
const [firstStop = 0, secondStop = firstStop, thirdStop = secondStop, fourthStop = thirdStop] = allocationStops;
const allocationGradient = `conic-gradient(var(--blue-deep) 0 ${firstStop}%, var(--blue-medium) ${firstStop}% ${secondStop}%, var(--black) ${secondStop}% ${thirdStop}%, var(--white) ${thirdStop}% ${fourthStop}%, var(--gray-medium) ${fourthStop}% 100%)`;

export function HomePageContent({ locale }: { locale: Locale }) {
  const text = copy[locale];
  const memos = getMemos(locale);
  const latestMemo = getLatestMemo(locale);
  const portfolioDate = formatDate(portfolioSnapshot.asOf, locale, locale === "en");
  const benchmarkReturn = formatPercent(portfolioSnapshot.benchmarkXirr);

  return (
    <div className="home-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: createWebsiteStructuredData() }} />
      <div className={appearance["home-header"]}>
        {/* Always-visible boundaries split hydration while preserving the initial HTML. */}
        <Activity mode="visible">
          <SiteHeader copy={getNavigationCopy(locale)} locale={locale} />
        </Activity>
      </div>
      <main
        id="main-content"
        tabIndex={-1}
        className="@container/financial-summary [@media(max-width:430px)]:[&:lang(en)]:[--font-size-large-headline:var(--font-size-small-headline)]"
      >
        <div className={appearance["home-opening"]}>
          <div className={appearance["hero-band"]}>
            <section className={appearance["hero"] + " @container/financial-summary " + appearance["shell"]}>
              <h1 className={pageTitleType}>
                <HeadingPhrases text={text.hero[0]} />
                <ResponsiveHeadingBreak locale={locale} />
                <em>
                  <HeadingPhrases text={text.hero[1]} />
                </em>
              </h1>
              <div className={appearance["hero-bottom"]}>
                <p>{text.heroIntro}</p>
                <div className={appearance["hero-actions"]}>
                  <ButtonLink variant="contrast" href={getLocalizedPath("/portfolio", locale)}>
                    {text.viewPortfolio}
                  </ButtonLink>
                  {latestMemo && (
                    <IntentLink
                      className={appearance["text-link"]}
                      href={getLocalizedPath(`/memos/${latestMemo.slug}`, locale)}
                    >
                      {text.readLatest}
                      <MoveRight className={appearance["arrow-icon"]} aria-hidden="true" strokeWidth={3} />
                    </IntentLink>
                  )}
                </div>
              </div>
              <p id="home-snapshot-date" className={`mt-[var(--space-48px)] mb-4 text-small-body ${dateTextType}`}>
                {text.asOf} <time dateTime={portfolioSnapshot.asOf}>{portfolioDate}</time>
              </p>
              <dl
                className={appearance["metric-band"]}
                aria-label={text.portfolioSnapshot}
                aria-describedby="home-snapshot-date"
              >
                <PortfolioMetric
                  locale={locale}
                  tone="highlight"
                  className="metric compact:overflow-hidden"
                  label={<>{text.timeWeightedReturn}</>}
                  value={<>{formatPercent(portfolioTwrSnapshot.portfolioTwr)}</>}
                  note={<>{text.twrNote}</>}
                />
                <PortfolioMetric
                  locale={locale}
                  tone="brand"
                  className="metric compact:overflow-hidden"
                  label={<>{text.marketValue}</>}
                  value={<>{formatUsd(portfolioSnapshot.marketValue, 0)}</>}
                  note={
                    <>
                      {portfolioSnapshot.holdingsCount} {text.holdingsUnit}
                    </>
                  }
                />
                <PortfolioMetric
                  locale={locale}
                  tone="paper"
                  className="metric compact:overflow-hidden"
                  label={<>{text.portfolioXirr}</>}
                  value={<>{formatPercent(portfolioSnapshot.xirr)}</>}
                  note={<>{text.xirrNote}</>}
                />
              </dl>
              <Link
                className="mt-4 inline-block text-small-body underline underline-offset-4"
                href={getLocalizedPath("/performance", locale) + "#methodology"}
              >
                {text.methodology}
              </Link>
            </section>
          </div>
        </div>

        <section className={appearance["home-about"] + " " + appearance["shell"]}>
          <div>
            <p className={sectionNumberType}>{text.aboutLabel}</p>
            <h2>
              {text.aboutTitle[0]}
              <ResponsiveHeadingBreak locale={locale} />
              {text.aboutTitle[1]}
            </h2>
          </div>
          <div>
            <div className="max-w-[80ch]">
              <p>{text.aboutCopy}</p>
            </div>
            <IntentLink className={appearance["text-link"]} href={getLocalizedPath("/about", locale)}>
              {text.aboutLink}
              <MoveRight className={appearance["arrow-icon"]} aria-hidden="true" strokeWidth={3} />
            </IntentLink>
          </div>
        </section>

        <div className={appearance["home-portfolio-section"]}>
          <section className={appearance["intro"] + " " + appearance["shell"]}>
            <p className={sectionNumberType}>{text.portfolioLabel}</p>
            <h2>
              {text.portfolioTitle[0]}
              <br />
              {text.portfolioTitle[1]}
            </h2>

            {/* Safari needs an explicit list role when markers are removed outside navigation. */}
            {/* eslint-disable-next-line jsx-a11y/no-redundant-roles */}
            <ol className={appearance["holdings-list"]} role="list">
              {featuredHoldings.map((holding, index) => (
                <li className={appearance["holding-row"]} key={holding.symbol}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <strong>
                      <IntentLink
                        href={getLocalizedPath(holdingPath(holding.symbol), locale)}
                        className="underline underline-offset-4"
                      >
                        {holding.symbol}
                      </IntentLink>
                    </strong>
                    <small>
                      {formatUsd(holding.marketValue, 0)} {text.marketValueSuffix}
                    </small>
                  </div>
                  <b>{getHoldingWeight(holding.marketValue).toFixed(1)}%</b>
                </li>
              ))}
            </ol>
            <Card
              variant="plain"
              role="complementary"
              aria-labelledby="home-allocation-title"
              className={appearance["allocation-card"]}
            >
              <CardHeader className="flex flex-row items-center gap-4 px-0">
                <ChartPie size={24} strokeWidth={2} aria-hidden="true" className="shrink-0" />
                <h3 id="home-allocation-title" className="m-0 text-large-label">
                  {text.holdingsAllocation}
                </h3>
              </CardHeader>
              <CardContent className={appearance["allocation-visual"] + " px-0"}>
                <div className="@container/ring grid w-full max-w-[210px] justify-self-center compact:max-w-[268px]">
                  <div
                    className={appearance["allocation-ring"]}
                    style={{ background: allocationGradient }}
                    role="img"
                    aria-label={text.topHoldings}
                  />
                  <div className={appearance["allocation-caption"]}>
                    <span>{portfolioSnapshot.holdingsCount}</span>
                    <small>{text.holdingsAllocation}</small>
                  </div>
                </div>
                <ul className={appearance["allocation-legend"]}>
                  {featuredHoldings.map((holding) => (
                    <li key={holding.symbol}>
                      <i aria-hidden="true" />
                      <span>{holding.symbol}</span>
                      <b>{getHoldingWeight(holding.marketValue).toFixed(1)}%</b>
                    </li>
                  ))}
                  <li>
                    <i aria-hidden="true" />
                    <span>{text.other}</span>
                    <b>{otherWeight.toFixed(1)}%</b>
                  </li>
                </ul>
              </CardContent>
              <Link href={getLocalizedPath("/portfolio", locale)}>
                <span className="link-label">{text.fullPortfolio}</span>
                <MoveRight className={appearance["arrow-icon"]} aria-hidden="true" strokeWidth={3} />
              </Link>
            </Card>
          </section>
        </div>

        <section className={appearance["performance-home"]}>
          <div className={appearance["shell"] + " @container/home-performance"}>
            <div className={appearance["section-heading"] + " " + "inverse"}>
              <p className={sectionNumberType}>{text.performanceLabel}</p>
              <h2>
                {text.performanceTitle[0]}
                <br />
                {text.performanceTitle[1]}
              </h2>
            </div>
            <div className={appearance["performance-grid"]}>
              <HomeReturnBars
                label={text.chartLabel}
                series={[
                  { name: text.portfolioName, value: portfolioSnapshot.xirr },
                  { name: portfolioSnapshot.benchmark, value: portfolioSnapshot.benchmarkXirr },
                ]}
              />
              <div className={appearance["performance-copy"]}>
                <div className="performance-value max-w-full min-w-0">
                  <span id="home-performance-xirr-label" className="sr-only">
                    XIRR
                  </span>
                  <FinancialValueScroll labelId="home-performance-xirr-label" locale={locale}>
                    <strong className="block w-max min-w-full whitespace-nowrap">
                      {formatPercent(portfolioSnapshot.xirr)}
                    </strong>
                  </FinancialValueScroll>
                </div>
                <p>{text.performanceCopy(benchmarkReturn)}</p>
                <small className={dateTextType}>
                  {text.asOf} <time dateTime={portfolioSnapshot.asOf}>{portfolioDate}</time> · {text.updatedMonthly}
                  {locale === "en" ? "." : "。"}
                </small>
                <ButtonLink
                  variant="contrast"
                  className="button-white mt-[var(--space-48px)]"
                  href={getLocalizedPath("/performance", locale)}
                >
                  {text.viewPerformance}
                </ButtonLink>
              </div>
            </div>
          </div>
        </section>

        <div className={appearance["memos-home-band"]}>
          <section className={appearance["memos-home"] + " " + appearance["shell"]}>
            <div className={appearance["section-heading"]}>
              <p className={sectionNumberType}>{text.memosLabel}</p>
              <h2>
                {text.memosTitle[0]}
                <ResponsiveHeadingBreak locale={locale} />
                <HeadingPhrases text={text.memosTitle[1]} />
              </h2>
            </div>
            <MemoCards memos={memos} locale={locale} />
            <Link
              className={appearance["text-link"] + " " + appearance["memos-all"]}
              href={getLocalizedPath("/memos", locale)}
            >
              {text.viewAllMemos}
              <MoveRight className={appearance["arrow-icon"]} aria-hidden="true" strokeWidth={3} />
            </Link>
          </section>
        </div>

        <div className={appearance["cta-band"]}>
          <section className={appearance["cta"] + " " + appearance["shell"]}>
            <p className={appearance["eyebrow"]}>{text.contactLabel}</p>
            <h2>
              {text.contactTitle[0]}
              {locale === "en" ? " " : <br className="compact:hidden" />}
              {text.contactTitle[1]}
            </h2>
            <ButtonLink href={getLocalizedPath("/contact", locale)}>{text.contactLink}</ButtonLink>
          </section>
        </div>
      </main>
      <Activity mode="visible">
        <PageFooter locale={locale} />
      </Activity>
    </div>
  );
}
