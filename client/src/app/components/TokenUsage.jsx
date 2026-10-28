"use client";

import { useEffect, useState } from "react";

import api from "../services/api";
import {
    downloadUsageReport,
    downloadUsageCsv,
} from "../services/usageReport";

const RANGES = [
    { label: "7 days", value: 7 },
    { label: "14 days", value: 14 },
    { label: "30 days", value: 30 },
];

const formatNumber = (n) => Number(n || 0).toLocaleString("en-IN");

const formatUSD = (n) => {
    const value = Number(n || 0);
    return `$${value.toFixed(value > 0 && value < 1 ? 4 : 2)}`;
};

// Itemised costs. Six decimals so input cost + output cost = total cost exactly.
const formatCost = (n) => {
    const value = Number(n || 0);
    if (value === 0) return "$0.00";
    return `$${value.toFixed(value >= 1 ? 4 : 6)}`;
};

const formatCompact = (n) =>
    new Intl.NumberFormat("en-IN", {
        notation: "compact",
        maximumFractionDigits: 1,
    }).format(Number(n || 0));

const formatDay = (dateStr) => {
    const [y, m, d] = dateStr.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
    });
};

/* ---------- Small icon set (inline SVG, no packages) ---------- */

function Icon({ name, className = "h-5 w-5" }) {
    const common = {
        className,
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.8,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        viewBox: "0 0 24 24",
        "aria-hidden": true,
    };

    switch (name) {
        case "bolt":
            return (
                <svg {...common}>
                    <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />
                </svg>
            );
        case "chat":
            return (
                <svg {...common}>
                    <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" />
                </svg>
            );
        case "calendar":
            return (
                <svg {...common}>
                    <rect x="3" y="5" width="18" height="16" rx="3" />
                    <path d="M3 10h18M8 3v4M16 3v4" />
                </svg>
            );
        case "gauge":
            return (
                <svg {...common}>
                    <path d="M4 16a8 8 0 1 1 16 0" />
                    <path d="m12 16 4-5" />
                </svg>
            );
        case "refresh":
            return (
                <svg {...common}>
                    <path d="M20 11a8 8 0 0 0-14.5-4M4 4v4h4" />
                    <path d="M4 13a8 8 0 0 0 14.5 4M20 20v-4h-4" />
                </svg>
            );
        case "arrowDown":
            return (
                <svg {...common}>
                    <path d="M12 5v14M6 13l6 6 6-6" />
                </svg>
            );
        case "arrowUp":
            return (
                <svg {...common}>
                    <path d="M12 19V5M6 11l6-6 6 6" />
                </svg>
            );
        case "coin":
            return (
                <svg {...common}>
                    <circle cx="12" cy="12" r="9" />
                    <path d="M14.5 9.2c-.5-.8-1.4-1.2-2.5-1.2-1.4 0-2.5.7-2.5 1.8 0 2.5 5 1.2 5 3.7 0 1.1-1.1 1.8-2.5 1.8-1.1 0-2-.4-2.5-1.2M12 6.5V8M12 16v1.5" />
                </svg>
            );
        case "download":
            return (
                <svg {...common}>
                    <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />
                </svg>
            );
        default:
            return null;
    }
}

/* ---------- Pieces ---------- */

function StatCard({ title, value, hint, icon, tone }) {
    return (
        <div className="rounded-2xl border border-[#E8DDF0] bg-white p-5 shadow-sm transition hover:shadow-md">
            <div className="flex items-start justify-between">
                <p className="text-xs font-bold uppercase tracking-widest text-[#987DAA]">
                    {title}
                </p>
                <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}
                >
                    <Icon name={icon} />
                </span>
            </div>
            <p className="mt-4 text-3xl font-black tracking-tight text-[#2E1F3C]">
                {value}
            </p>
            <p className="mt-1 text-sm text-[#877792]">{hint}</p>
        </div>
    );
}

function SkeletonBlock({ className = "" }) {
    return (
        <div className={`animate-pulse rounded-2xl bg-[#EEE6F4] ${className}`} />
    );
}

function LoadingState() {
    return (
        <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[0, 1, 2, 3].map((i) => (
                    <SkeletonBlock key={i} className="h-36" />
                ))}
            </div>
            <div className="grid gap-6 lg:grid-cols-3">
                <SkeletonBlock className="h-80 lg:col-span-2" />
                <SkeletonBlock className="h-80" />
            </div>
            <SkeletonBlock className="h-64" />
        </div>
    );
}

/* ---------- Main component ---------- */

export default function TokenUsage() {
    const [data, setData] = useState(null);
    const [days, setDays] = useState(7);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [reloadKey, setReloadKey] = useState(0);
    const [exporting, setExporting] = useState(false);
    const [exportingCsv, setExportingCsv] = useState(false);

    useEffect(() => {
        let cancelled = false;

        const fetchUsage = async () => {
            try {
                setLoading(true);
                setError("");
                // api's baseURL is expected to already include /api
                const response = await api.get(`/chat/usage?days=${days}`);
                if (!cancelled) setData(response.data);
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.response?.data?.message ||
                            "Unable to load AI usage. Please try again."
                    );
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        fetchUsage();
        return () => {
            cancelled = true;
        };
    }, [days, reloadKey]);

    const handleDownload = async () => {
        if (!data || exporting) return;

        try {
            setExporting(true);
            await downloadUsageReport(data, days);
        } catch (err) {
            console.error("PDF export failed:", err);
            setError("Could not create the PDF. Please try again.");
        } finally {
            setExporting(false);
        }
    };

    const handleDownloadCsv = async () => {
        if (!data || exportingCsv) return;

        try {
            setExportingCsv(true);
            const response = await api.get("/chat/usage?export=1");
            downloadUsageCsv(response.data.rows || []);
        } catch (err) {
            console.error("CSV export failed:", err);
            setError("Could not create the CSV file. Please try again.");
        } finally {
            setExportingCsv(false);
        }
    };

    const totals = data?.totals;
    const today = data?.today;
    const budget = data?.budget;
    const daily = data?.daily || [];
    const recent = data?.recent || [];

    const maxTokens = Math.max(...daily.map((d) => d.totalTokens), 1);
    const labelEvery = Math.ceil(daily.length / 7) || 1;

    const inputShare = totals?.totalTokens
        ? Math.round((totals.inputTokens / totals.totalTokens) * 100)
        : 0;
    const outputShare = totals?.totalTokens ? 100 - inputShare : 0;

    return (
        <section className="space-y-6">
            {/* Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-xl font-extrabold text-[#2E1F3C]">
                        Token usage
                    </h2>
                    <p className="mt-1 text-sm text-[#877792]">
                        Tokens consumed by your project assistant.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <div
                        className="inline-flex rounded-full border border-[#E1D3EE] bg-white p-1 shadow-sm"
                        role="group"
                        aria-label="Time range"
                    >
                        {RANGES.map((range) => (
                            <button
                                key={range.value}
                                onClick={() => setDays(range.value)}
                                className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                                    days === range.value
                                        ? "bg-[#5B426F] text-white shadow-sm"
                                        : "text-[#7A6788] hover:bg-[#F3ECF9]"
                                }`}
                                aria-pressed={days === range.value}
                            >
                                {range.label}
                            </button>
                        ))}
                    </div>

                    <button
                        onClick={() => setReloadKey((k) => k + 1)}
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E1D3EE] bg-white text-[#7A6788] shadow-sm transition hover:bg-[#F3ECF9] active:scale-95"
                        aria-label="Refresh usage"
                        title="Refresh"
                    >
                        <Icon
                            name="refresh"
                            className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
                        />
                    </button>

                    <button
                        onClick={handleDownload}
                        disabled={!data || loading || exporting}
                        className="inline-flex h-10 items-center gap-2 rounded-full bg-[#5B426F] px-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#49345C] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Icon name="download" />
                        {exporting ? "Preparing..." : "Download PDF"}
                    </button>

                    <button
                        onClick={handleDownloadCsv}
                        disabled={!data || loading || exportingCsv}
                        className="inline-flex h-10 items-center gap-2 rounded-full border border-[#D6C4E5] bg-white px-4 text-sm font-bold text-[#644C78] shadow-sm transition hover:bg-[#F5EFFA] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Icon name="download" />
                        {exportingCsv ? "Preparing..." : "Download CSV"}
                    </button>
                </div>
            </div>

            {error && (
                <div
                    role="alert"
                    className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700"
                >
                    {error}
                </div>
            )}

            {loading && !data && <LoadingState />}

            {data && (
                <>
                    {/* Estimated credit balance */}
                    {budget && (
                        <div className="rounded-2xl border border-[#E8DDF0] bg-white p-6 shadow-sm">
                            <div className="flex flex-wrap items-start justify-between gap-4">
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-widest text-[#987DAA]">
                                        Estimated credit balance
                                    </p>
                                    <p className="mt-2 text-4xl font-black tracking-tight text-[#2E1F3C]">
                                        {formatUSD(budget.remaining)}
                                    </p>
                                    <p className="mt-1 text-sm text-[#877792]">
                                        remaining of {formatUSD(budget.total)} budget
                                    </p>
                                </div>

                                <div className="text-right">
                                    <p className="text-xs font-bold uppercase tracking-widest text-[#987DAA]">
                                        Spent
                                    </p>
                                    <p className="mt-2 text-2xl font-black text-[#7954A1]">
                                        {formatUSD(budget.spent)}
                                    </p>
                                    <p className="mt-1 text-sm text-[#877792]">
                                        Today: {formatCost(today.cost)}
                                    </p>
                                </div>
                            </div>

                            <div
                                className="mt-5 h-3 overflow-hidden rounded-full bg-[#EEE6F4]"
                                role="progressbar"
                                aria-label="Budget used"
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-valuenow={budget.percentUsed}
                            >
                                <div
                                    className={`h-full rounded-full transition-all duration-500 ${
                                        budget.percentUsed >= 90
                                            ? "bg-red-400"
                                            : budget.percentUsed >= 70
                                            ? "bg-[#E6A68A]"
                                            : "bg-gradient-to-r from-[#A58ACB] to-[#E6A68A]"
                                    }`}
                                    style={{
                                        width: `${Math.min(budget.percentUsed, 100)}%`,
                                    }}
                                />
                            </div>

                            <p className="mt-3 text-xs leading-5 text-[#9A88A5]">
                                {budget.percentUsed}% used. Estimated from tokens
                                tracked by this app at {formatUSD(data.pricing.inputPerMillion)}{" "}
                                / {formatUSD(data.pricing.outputPerMillion)} per million
                                input / output tokens. The exact balance is on the
                                Billing page of the Claude Console.
                            </p>
                        </div>
                    )}

                    {/* Summary */}
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <StatCard
                            title="Total tokens"
                            value={formatNumber(totals.totalTokens)}
                            hint="All time"
                            icon="bolt"
                            tone="bg-[#EDE0F8] text-[#7954A1]"
                        />
                        <StatCard
                            title="Requests"
                            value={formatNumber(totals.totalRequests)}
                            hint="Assistant questions asked"
                            icon="chat"
                            tone="bg-[#FFE9DE] text-[#B76E4C]"
                        />
                        <StatCard
                            title="Today"
                            value={formatNumber(today.totalTokens)}
                            hint={`${formatNumber(today.requests)} request${
                                today.requests === 1 ? "" : "s"
                            } today`}
                            icon="calendar"
                            tone="bg-[#E5F0FF] text-[#4775A9]"
                        />
                        <StatCard
                            title="Avg per request"
                            value={formatNumber(totals.averageTokensPerRequest)}
                            hint="Input + output"
                            icon="gauge"
                            tone="bg-[#E4F4E8] text-[#438154]"
                        />
                    </div>

                    {/* Cost breakdown */}
                    <div className="grid gap-4 sm:grid-cols-3">
                        <StatCard
                            title="Input cost"
                            value={formatCost(totals.inputCost)}
                            hint={`${formatNumber(totals.inputTokens)} tokens at ${formatUSD(
                                data.pricing.inputPerMillion
                            )} per million`}
                            icon="arrowDown"
                            tone="bg-[#EDE0F8] text-[#7954A1]"
                        />
                        <StatCard
                            title="Output cost"
                            value={formatCost(totals.outputCost)}
                            hint={`${formatNumber(totals.outputTokens)} tokens at ${formatUSD(
                                data.pricing.outputPerMillion
                            )} per million`}
                            icon="arrowUp"
                            tone="bg-[#FFE9DE] text-[#B76E4C]"
                        />
                        <StatCard
                            title="Total cost"
                            value={formatCost(totals.totalCost)}
                            hint="Input cost + output cost"
                            icon="coin"
                            tone="bg-[#E4F4E8] text-[#438154]"
                        />
                    </div>

                    {/* Chart + breakdown */}
                    <div className="grid gap-6 lg:grid-cols-3">
                        <div className="rounded-2xl border border-[#E8DDF0] bg-white p-6 shadow-sm lg:col-span-2">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <h3 className="text-base font-bold text-[#2E1F3C]">
                                        Daily usage
                                    </h3>
                                    <p className="text-sm text-[#877792]">
                                        Last {days} days
                                    </p>
                                </div>

                                <div className="flex items-center gap-4 text-xs font-semibold text-[#7A6788]">
                                    <span className="flex items-center gap-1.5">
                                        <span className="h-2.5 w-2.5 rounded-full bg-[#A58ACB]" />
                                        Input
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <span className="h-2.5 w-2.5 rounded-full bg-[#E6A68A]" />
                                        Output
                                    </span>
                                </div>
                            </div>

                            <div className="mt-6 flex gap-3">
                                {/* Y axis */}
                                <div className="flex h-56 flex-col justify-between text-right text-[11px] text-[#9A88A5]">
                                    <span>{formatCompact(maxTokens)}</span>
                                    <span>{formatCompact(maxTokens / 2)}</span>
                                    <span>0</span>
                                </div>

                                <div className="flex-1">
                                    <div className="relative h-56">
                                        {/* Grid lines */}
                                        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between">
                                            <div className="border-t border-dashed border-[#EEE6F4]" />
                                            <div className="border-t border-dashed border-[#EEE6F4]" />
                                            <div className="border-t border-[#E1D3EE]" />
                                        </div>

                                        {/* Bars */}
                                        <div className="relative flex h-full items-end gap-1.5 sm:gap-2">
                                            {daily.map((day) => {
                                                const inputH =
                                                    (day.inputTokens / maxTokens) * 100;
                                                const outputH =
                                                    (day.outputTokens / maxTokens) * 100;

                                                return (
                                                    <div
                                                        key={day.date}
                                                        className="group relative flex h-full flex-1 flex-col items-center justify-end"
                                                    >
                                                        {/* Tooltip */}
                                                        <div className="pointer-events-none absolute bottom-full z-10 mb-2 hidden w-44 rounded-xl bg-[#2E1F3C] px-3 py-2 text-xs text-white shadow-lg group-hover:block">
                                                            <p className="font-bold">
                                                                {formatDay(day.date)}
                                                            </p>
                                                            <p className="mt-1 text-[#D8C8E3]">
                                                                Total:{" "}
                                                                {formatNumber(day.totalTokens)}
                                                            </p>
                                                            <p className="text-[#D8C8E3]">
                                                                Input:{" "}
                                                                {formatNumber(day.inputTokens)}
                                                            </p>
                                                            <p className="text-[#D8C8E3]">
                                                                Output:{" "}
                                                                {formatNumber(day.outputTokens)}
                                                            </p>
                                                            <p className="text-[#D8C8E3]">
                                                                Requests: {day.requests}
                                                            </p>
                                                            <p className="mt-1 text-[#D8C8E3]">
                                                                Input cost:{" "}
                                                                {formatCost(day.inputCost)}
                                                            </p>
                                                            <p className="text-[#D8C8E3]">
                                                                Output cost:{" "}
                                                                {formatCost(day.outputCost)}
                                                            </p>
                                                            <p className="font-semibold">
                                                                Total cost:{" "}
                                                                {formatCost(day.cost)}
                                                            </p>
                                                        </div>

                                                        <div
                                                            className="flex w-full max-w-[44px] flex-col justify-end overflow-hidden rounded-t-md transition group-hover:opacity-80"
                                                            style={{
                                                                height: `${inputH + outputH}%`,
                                                            }}
                                                        >
                                                            <div
                                                                className="w-full bg-[#E6A68A]"
                                                                style={{
                                                                    height: `${
                                                                        inputH + outputH
                                                                            ? (outputH /
                                                                                  (inputH +
                                                                                      outputH)) *
                                                                              100
                                                                            : 0
                                                                    }%`,
                                                                }}
                                                            />
                                                            <div className="w-full flex-1 bg-[#A58ACB]" />
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* X axis labels */}
                                    <div className="mt-2 flex gap-1.5 sm:gap-2">
                                        {daily.map((day, i) => (
                                            <div
                                                key={day.date}
                                                className="flex-1 text-center text-[11px] text-[#9A88A5]"
                                            >
                                                {i % labelEvery === 0
                                                    ? formatDay(day.date)
                                                    : ""}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Breakdown */}
                        <div className="rounded-2xl border border-[#E8DDF0] bg-white p-6 shadow-sm">
                            <h3 className="text-base font-bold text-[#2E1F3C]">
                                Token breakdown
                            </h3>
                            <p className="text-sm text-[#877792]">
                                Input vs output tokens and cost, all time
                            </p>

                            <div className="mt-6 flex h-3 overflow-hidden rounded-full bg-[#EEE6F4]">
                                <div
                                    className="h-full bg-[#A58ACB] transition-all duration-500"
                                    style={{ width: `${inputShare}%` }}
                                />
                                <div
                                    className="h-full bg-[#E6A68A] transition-all duration-500"
                                    style={{ width: `${outputShare}%` }}
                                />
                            </div>

                            <dl className="mt-6 space-y-4">
                                <div className="flex items-center justify-between">
                                    <dt className="flex items-center gap-2 text-sm text-[#6F5C7E]">
                                        <span className="h-2.5 w-2.5 rounded-full bg-[#A58ACB]" />
                                        Input tokens
                                    </dt>
                                    <dd className="text-right">
                                        <span className="block text-sm font-bold text-[#2E1F3C]">
                                            {formatNumber(totals.inputTokens)}
                                        </span>
                                        <span className="text-xs text-[#9A88A5]">
                                            {inputShare}% · {formatCost(totals.inputCost)}
                                        </span>
                                    </dd>
                                </div>

                                <div className="flex items-center justify-between">
                                    <dt className="flex items-center gap-2 text-sm text-[#6F5C7E]">
                                        <span className="h-2.5 w-2.5 rounded-full bg-[#E6A68A]" />
                                        Output tokens
                                    </dt>
                                    <dd className="text-right">
                                        <span className="block text-sm font-bold text-[#2E1F3C]">
                                            {formatNumber(totals.outputTokens)}
                                        </span>
                                        <span className="text-xs text-[#9A88A5]">
                                            {outputShare}% · {formatCost(totals.outputCost)}
                                        </span>
                                    </dd>
                                </div>

                                <div className="flex items-center justify-between border-t border-[#EEE6F4] pt-4">
                                    <dt className="text-sm font-semibold text-[#6F5C7E]">
                                        Total
                                    </dt>
                                    <dd className="text-right">
                                        <span className="block text-sm font-black text-[#7954A1]">
                                            {formatNumber(totals.totalTokens)}
                                        </span>
                                        <span className="text-xs text-[#9A88A5]">
                                            {formatCost(totals.totalCost)}
                                        </span>
                                    </dd>
                                </div>
                            </dl>
                        </div>
                    </div>

                    {/* Recent requests */}
                    <div className="rounded-2xl border border-[#E8DDF0] bg-white shadow-sm">
                        <div className="border-b border-[#EEE6F4] px-6 py-5">
                            <h3 className="text-base font-bold text-[#2E1F3C]">
                                Recent requests
                            </h3>
                            <p className="text-sm text-[#877792]">
                                Your latest {Math.min(recent.length, 10) || 10}{" "}
                                assistant calls
                            </p>
                        </div>

                        {recent.length === 0 ? (
                            <div className="px-6 py-12 text-center">
                                <p className="text-sm font-semibold text-[#6F5C7E]">
                                    No usage yet
                                </p>
                                <p className="mt-1 text-sm text-[#9A88A5]">
                                    Ask the project assistant a question and it will
                                    show up here.
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[920px] text-left text-sm">
                                    <thead>
                                        <tr className="bg-[#FAF6FD] text-xs uppercase tracking-wider text-[#987DAA]">
                                            <th className="px-6 py-3 font-bold">Time</th>
                                            <th className="px-6 py-3 font-bold">Model</th>
                                            <th className="px-6 py-3 text-right font-bold">Input tokens</th>
                                            <th className="px-6 py-3 text-right font-bold">Output tokens</th>
                                            <th className="px-6 py-3 text-right font-bold">Total tokens</th>
                                            <th className="px-6 py-3 text-right font-bold">Input cost</th>
                                            <th className="px-6 py-3 text-right font-bold">Output cost</th>
                                            <th className="px-6 py-3 text-right font-bold">Total cost</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#F4EEF8] text-[#3B2A4A]">
                                        {recent.map((row, i) => (
                                            <tr
                                                key={i}
                                                className="transition hover:bg-[#FBF8FE]"
                                            >
                                                <td className="whitespace-nowrap px-6 py-3.5 text-[#6F5C7E]">
                                                    {new Date(
                                                        row.createdAt
                                                    ).toLocaleString("en-IN", {
                                                        day: "numeric",
                                                        month: "short",
                                                        hour: "2-digit",
                                                        minute: "2-digit",
                                                    })}
                                                </td>
                                                <td className="px-6 py-3.5">
                                                    <span className="rounded-full bg-[#F1E8F9] px-2.5 py-1 text-xs font-semibold text-[#6B4C86]">
                                                        {row.model}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-3.5 text-right tabular-nums">
                                                    {formatNumber(row.inputTokens)}
                                                </td>
                                                <td className="px-6 py-3.5 text-right tabular-nums">
                                                    {formatNumber(row.outputTokens)}
                                                </td>
                                                <td className="px-6 py-3.5 text-right font-bold tabular-nums text-[#7954A1]">
                                                    {formatNumber(row.totalTokens)}
                                                </td>
                                                <td className="px-6 py-3.5 text-right tabular-nums text-[#6F5C7E]">
                                                    {formatCost(row.inputCost)}
                                                </td>
                                                <td className="px-6 py-3.5 text-right tabular-nums text-[#6F5C7E]">
                                                    {formatCost(row.outputCost)}
                                                </td>
                                                <td className="px-6 py-3.5 text-right font-bold tabular-nums text-[#2E1F3C]">
                                                    {formatCost(row.cost)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </>
            )}
        </section>
    );
}