"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import * as RechartsPrimitive from "recharts";
import type { TooltipValueType } from "recharts";

const INITIAL_DIMENSION = { width: 320, height: 200 } as const;
type TooltipNameType = number | string;

export type ChartConfig = Record<string, { label?: React.ReactNode; color: string }>;

export function ChartContainer({
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  children: React.ComponentProps<typeof RechartsPrimitive.ResponsiveContainer>["children"];
}) {
  return (
    <div
      data-slot="chart"
      className={cn(
        "flex aspect-video justify-center text-small-body [&_.recharts-cartesian-axis-tick-value]:fill-muted-foreground [&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-border [&_.recharts-curve.recharts-tooltip-cursor]:stroke-border [&_.recharts-dot[stroke='#fff']]:stroke-transparent [&_.recharts-layer]:outline-hidden [&_.recharts-reference-line_[stroke='#ccc']]:stroke-border [&_.recharts-surface]:outline-hidden",
        className,
      )}
      {...props}
    >
      <RechartsPrimitive.ResponsiveContainer initialDimension={INITIAL_DIMENSION}>
        {children}
      </RechartsPrimitive.ResponsiveContainer>
    </div>
  );
}

export function ChartTooltipContent({
  config,
  active,
  payload,
  className,
  label,
  labelFormatter,
  formatter,
  color,
}: { config: ChartConfig } & React.ComponentProps<typeof RechartsPrimitive.Tooltip> &
  React.ComponentProps<"div"> &
  Omit<RechartsPrimitive.DefaultTooltipContentProps<TooltipValueType, TooltipNameType>, "accessibilityLayer">) {
  const tooltipLabel = React.useMemo(() => {
    if (!payload?.length) {
      return null;
    }

    const [item] = payload;
    const key = String(item?.dataKey ?? item?.name ?? "value");
    const itemConfig = config[key];
    const value = typeof label === "string" ? (config[label]?.label ?? label) : itemConfig?.label;

    if (labelFormatter) {
      return <div className="font-bold">{labelFormatter(value, payload)}</div>;
    }

    if (!value) {
      return null;
    }

    return <div className="font-bold">{value}</div>;
  }, [label, labelFormatter, payload, config]);

  if (!active || !payload?.length) {
    return null;
  }

  return (
    <div
      className={cn(
        "grid min-w-32 items-start gap-2 rounded-control border border-border bg-background px-2 py-2 text-small-body shadow-[var(--shadow-chart-tooltip)]",
        className,
      )}
    >
      {tooltipLabel}
      <div className="grid gap-2">
        {payload
          .filter((item) => item.type !== "none")
          .map((item, index) => {
            const key = String(item.name ?? item.dataKey ?? "value");
            const itemConfig = config[key];
            const original: unknown = item.payload;
            const fill =
              original && typeof original === "object" && "fill" in original && typeof original.fill === "string"
                ? original.fill
                : undefined;
            const indicatorColor = color ?? fill ?? item.color;

            return (
              <div
                key={index}
                className="flex w-full flex-wrap items-center gap-2 [&>svg]:h-2.5 [&>svg]:w-2.5 [&>svg]:text-muted-foreground"
              >
                {formatter && item?.value !== undefined && item.name ? (
                  formatter(item.value, item.name, item, index, payload)
                ) : (
                  <>
                    <div
                      data-slot="chart-indicator"
                      className="h-2.5 w-2.5 shrink-0 rounded-[var(--borderRadiusSmall)] border-(--color-border) bg-(--color-bg)"
                      style={
                        {
                          "--color-bg": indicatorColor,
                          "--color-border": indicatorColor,
                        } as React.CSSProperties
                      }
                    />
                    <div className="flex flex-1 items-center justify-between">
                      <div className="grid gap-2">
                        <span className="text-muted-foreground">{itemConfig?.label ?? item.name}</span>
                      </div>
                      {item.value != null && (
                        <span className="font-bold text-foreground tabular-nums">
                          {typeof item.value === "number" ? item.value.toLocaleString() : String(item.value)}
                        </span>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })}
      </div>
    </div>
  );
}
