import { containerAppearance } from "@/components/container";

export const appearance = {
  "memo-article":
    "memo-article [&_h1]:[margin:0_0_var(--space-24px)] [&_h1]:[text-transform:none] [&_h1]:[text-wrap:balance] [@media((max-width:_800px))]:[&_h1]:[overflow-wrap:anywhere] [@media((max-width:_800px))]:[&_h1]:[letter-spacing:var(--tracking-zero)]",
  "memo-article-header-band": "memo-article-header-band [background:var(--surface-secondary)]",
  "memo-article-header": "memo-article-header pt-[var(--space-section-padding)] compact:pt-[var(--space-32px)]",
  shell: containerAppearance,
  "article-meta":
    "article-meta @container/article-meta grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 py-2 [border-top:1px_solid_var(--border-strong)] [border-bottom:1px_solid_var(--border-subtle)] text-small-body [font-family:var(--font-ui)] [font-variant-numeric:tabular-nums]",
  "article-lead":
    "article-lead [margin:0_0_var(--space-related-content)] text-large-body [text-transform:none] [text-wrap:pretty]",
  "article-notes": "article-notes mb-[var(--space-heading-content)] text-medium-body [overflow-wrap:anywhere]",
  "article-disclaimer":
    "article-disclaimer mt-[var(--space-heading-content)] text-medium-body [overflow-wrap:anywhere] [&_p]:m-0",
} as const;
