import { dateTextType, sectionNumberType } from "@/components/editorial-type";
import { ResponsiveHeadingBreak } from "@/components/heading-phrases";
import { portfolioTwrSnapshot } from "@/features/portfolio/portfolio-twr";
import { PortfolioMetric } from "@/features/portfolio/portfolio-metric";
import { PageHero } from "@/components/page-hero";
import { appearance } from "./performance-page-content.styles";
import { PerformanceChart } from "@/features/portfolio/performance-chart";
import { PageFooter } from "@/app/_components/page-footer";
import { SiteHeader } from "@/components/site-header/site-header";
import { Activity } from "react";
import { portfolioSnapshot } from "@/features/portfolio/portfolio";
import { formatDate, formatPercent } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import { getNavigationCopy } from "@/lib/navigation-copy";

const copy = {
  en: {
    title: (
      <>
        A Monthly Record of
        <ResponsiveHeadingBreak locale="en" />
        <em>Decisions and Results</em>
      </>
    ),
    intro:
      "A complete monthly record of portfolio results, methodology, benchmarks, dividends, fees, and periods of underperformance.",
    timeWeightedReturn: "TWRR",
    twrNote: "Time-weighted return · reconstructed · cumulative",
    portfolioXirr: "Portfolio XIRR",
    portfolioNote: "Money-weighted return · annualized",
    benchmarkNote: "Benchmark comparison · simulated · annualized",
    chart: "Performance Chart",
    measured: "Measured Consistently",
    methodology: "Methodology",
    dataSources: "Portfolio Data",
    methodologyCopy: (
      <>
        <p>
          <strong>Cumulative reconstructed TWRR:</strong> Geometrically links closing-price returns to show cumulative
          performance, not an annualized rate. Purchase costs, including fees, and gifted securities are contributions
          at period start; net dividends and financing costs settle at period end. Gifts use the preceding close; splits
          change quantities without a cash flow. Non-trading dates use the preceding trading close. These assumptions do
          not recover actual intraday valuations or establish GIPS compliance.
        </p>
        <p>
          <strong>Annualized XIRR:</strong> Measures money-weighted return using dated purchase costs, net dividends,
          financing interest and ending market value. Each chart point is the annualized return since inception at that
          month-end, not that month's return. Periods shorter than 30 days are not annualized.
        </p>
        <p>
          <strong>{portfolioSnapshot.benchmark} comparison:</strong> The TWRR chart uses dividend-adjusted prices from
          one data vintage, starting on the first purchase date, without a synthetic trading-fee deduction. The XIRR
          chart simulates purchases on the portfolio's purchase dates: gross purchase amounts determine units, while
          cash outflows include fees. These are hypothetical comparisons, not actual SPY holdings.
        </p>
        <p>
          <strong>Stocks and ETFs:</strong> Both measures exclude cash balances, separate brokerage fund-account
          positions and liability balances. Listed ETFs in the stock ledger, including VGT and GRNY, remain included.
          Dividends are net of withholding tax; returns deduct trading fees and financing interest. Account deposits and
          withdrawals are outside this measurement boundary; the results do not represent the entire brokerage account.
        </p>
      </>
    ),
    snapshotCopy: (asOf: string) => (
      <p>
        Updated monthly. Prices and market values reflect closing prices as of {asOf}, using the preceding trading close
        when markets are closed. They are not live quotes.
      </p>
    ),
  },
  "zh-tw": {
    title: (
      <>
        每月記錄
        <br />
        <em>決策與結果</em>
      </>
    ),
    intro: "這裡記錄投資組合每月的績效，也列出比較基準、股息與費用，說明報酬率怎麼算，並保留表現落後的月份。",
    timeWeightedReturn: "TWRR",
    twrNote: "時間加權報酬・重建值・累積",
    portfolioXirr: "投資組合 XIRR",
    portfolioNote: "資金加權報酬・年化",
    benchmarkNote: "基準比較・模擬・年化",
    chart: "績效圖表",
    measured: "以一致方式衡量",
    methodology: "計算方法",
    dataSources: "投資組合資料",
    methodologyCopy: (
      <>
        <p>
          <strong>累積重建 TWRR：</strong> 以收盤價算出各期報酬率，將各期的成長倍數連乘後減
          1，就是累積報酬率。這個數字沒有年化。含交易費用的買入成本及獲贈股票視為期初投入，淨股息與融資費用於期末結算。贈股按前一期收盤價估值，股票分割只調整股數，不產生現金流。非交易日沿用前一交易日收盤價。這些假設無法還原實際日內估值，也不代表符合
          GIPS 標準。
        </p>
        <p>
          <strong>年化 XIRR：</strong>{" "}
          按實際日期列入買入支出、稅後股息與融資利息，再以期末市值計算資金加權報酬率。圖上每個點都是從投資組合成立到該月底的年化報酬率，不是單月報酬率。期間不足
          30 天時不予年化。
        </p>
        <p>
          <strong>{portfolioSnapshot.benchmark} 比較：</strong> TWRR
          圖表採用同一資料批次的股息調整價格，自首次買入日期起計算，不額外扣除模擬交易費用。XIRR
          圖表按投資組合的買入日期模擬投資：以不含手續費的買入金額換算股數，現金流出則包含手續費。兩者均為假設性比較，並非實際持有
          SPY 的績效。
        </p>
        <p>
          <strong>股票與 ETF：</strong> 兩項指標均排除現金餘額、獨立基金帳戶持倉及負債餘額。股票交易紀錄內的上市
          ETF（包括 VGT 與
          GRNY）仍納入計算。股息按扣繳稅後金額計入，報酬則扣除交易費用與融資利息。帳戶出入金不屬於此計算範圍，結果並不代表整個證券帳戶的績效。
        </p>
      </>
    ),
    snapshotCopy: (asOf: string) => (
      <p>每月更新。價格與市場價值以 {asOf} 的收盤價為準；休市日採前一交易日收盤價，並非即時報價。</p>
    ),
  },
  "zh-cn": {
    title: (
      <>
        每月记录
        <br />
        <em>决策与结果</em>
      </>
    ),
    intro: "这里记录投资组合每月的表现，也列出比较基准、股息和费用，说明回报率怎么算，并保留表现落后的月份。",
    timeWeightedReturn: "TWRR",
    twrNote: "时间加权回报・重建值・累计",
    portfolioXirr: "投资组合 XIRR",
    portfolioNote: "资金加权回报・年化",
    benchmarkNote: "基准比较・模拟・年化",
    chart: "业绩图表",
    measured: "以一致方式衡量",
    methodology: "计算方法",
    dataSources: "投资组合数据",
    methodologyCopy: (
      <>
        <p>
          <strong>累计重建 TWRR：</strong> 按收盘价算出各期回报率，将各期的增长倍数连乘后减
          1，就是累计回报率。这个数字没有年化。含交易费用的买入成本及获赠股票视为期初投入，净股息与融资费用于期末结算。赠股按前一期收盘价估值，拆股只调整股数，不产生现金流。非交易日沿用前一交易日收盘价。这些假设无法还原实际日内估值，也不代表符合
          GIPS 标准。
        </p>
        <p>
          <strong>年化 XIRR：</strong>{" "}
          按实际日期计入买入支出、税后股息和融资利息，再用期末市值计算资金加权回报率。图中每个点都是从投资组合成立到该月末的年化回报率，不是单月回报率。期间不足
          30 天时不做年化。
        </p>
        <p>
          <strong>{portfolioSnapshot.benchmark} 比较：</strong> TWRR
          图表采用同一数据批次的股息调整价格，自首次买入日期起计算，不额外扣除模拟交易费用。XIRR
          图表按投资组合的买入日期模拟投资：按不含手续费的买入金额换算份额，现金流出则包含手续费。两者均为假设性比较，并非实际持有
          SPY 的业绩。
        </p>
        <p>
          <strong>股票与 ETF：</strong> 两项指标均排除现金余额、独立基金账户持仓及负债余额。股票交易记录内的上市
          ETF（包括 VGT 与
          GRNY）仍纳入计算。股息按扣缴税后金额计入，回报则扣除交易费用与融资利息。账户出入金不属于此计算范围，结果并不代表整个证券账户的业绩。
        </p>
      </>
    ),
    snapshotCopy: (asOf: string) => (
      <p>每月更新。价格与市场价值以 {asOf} 的收盘价为准；休市日采用前一交易日收盘价，并非实时报价。</p>
    ),
  },
} as const;

export function PerformancePageContent({ locale }: { locale: Locale }) {
  const text = copy[locale];
  const isChinese = locale !== "en";
  const asOf = formatDate(portfolioSnapshot.asOf, locale, locale === "en");

  return (
    <div className="performance-page">
      {/* Always-visible boundaries split hydration while preserving the initial HTML. */}
      <Activity mode="visible">
        <SiteHeader copy={getNavigationCopy(locale)} locale={locale} />
      </Activity>
      <main id="main-content" tabIndex={-1} className="@container/financial-summary">
        <PageHero
          variant="performance"
          title={<>{text.title}</>}
          intro={
            <>
              <p>{text.intro}</p>
              <small className={dateTextType}>
                {isChinese ? "截至 " : "As of "}
                <time dateTime={portfolioSnapshot.asOf}>{asOf}</time>
                {isChinese ? " · 每月更新" : " · Updated monthly"}
              </small>
            </>
          }
        >
          <dl className={appearance["performance-summary"]}>
            <PortfolioMetric
              locale={locale}
              tone="highlight"
              className=""
              label={<>{text.timeWeightedReturn}</>}
              value={<>{formatPercent(portfolioTwrSnapshot.portfolioTwr)}</>}
              note={<>{text.twrNote}</>}
            />
            <PortfolioMetric
              locale={locale}
              tone="brand"
              className=""
              label={<>{text.portfolioXirr}</>}
              value={<>{formatPercent(portfolioSnapshot.xirr)}</>}
              note={<>{text.portfolioNote}</>}
            />
            <PortfolioMetric
              locale={locale}
              tone="paper"
              className=""
              label={<>{portfolioSnapshot.benchmark} XIRR</>}
              value={<>{formatPercent(portfolioSnapshot.benchmarkXirr)}</>}
              note={<>{text.benchmarkNote}</>}
            />
          </dl>
        </PageHero>
        <section className={appearance["returns"] + " " + appearance["shell"]}>
          <div className={appearance["section-heading"]}>
            <p className={sectionNumberType}>{text.chart}</p>
            <h2>{text.measured}</h2>
          </div>
          <PerformanceChart locale={locale} />
          <PerformanceChart locale={locale} measure="xirr" />
        </section>
        <div className={appearance["section-gray"]}>
          <section className={appearance["methodology"] + " " + appearance["shell"]}>
            <h2 id="methodology">{text.methodology}</h2>
            <div className={appearance["methodology-content"]}>
              <div className={appearance["methodology-explanation"]}>{text.methodologyCopy}</div>
              <aside className={appearance["methodology-source"]}>
                <h3 className="mb-[var(--space-paragraph)] text-medium-title">{text.dataSources}</h3>
                {text.snapshotCopy(asOf)}
              </aside>
            </div>
          </section>
        </div>
      </main>
      <Activity mode="visible">
        <PageFooter locale={locale} />
      </Activity>
    </div>
  );
}
