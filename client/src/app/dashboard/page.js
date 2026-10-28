"use client";

import { useEffect, useState } from "react";
import Link from "next/link";


import api from "../services/api";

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
        case "folder":
            return (
                <svg {...common}>
                    <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
                </svg>
            );
        case "spark":
            return (
                <svg {...common}>
                    <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" />
                </svg>
            );
        case "list":
            return (
                <svg {...common}>
                    <path d="M9 6h11M9 12h11M9 18h11" />
                    <path d="M4 6h.01M4 12h.01M4 18h.01" />
                </svg>
            );
        case "check":
            return (
                <svg {...common}>
                    <circle cx="12" cy="12" r="9" />
                    <path d="m8.5 12.5 2.5 2.5 4.5-5" />
                </svg>
            );
        case "clock":
            return (
                <svg {...common}>
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 2" />
                </svg>
            );
        case "chart":
            return (
                <svg {...common}>
                    <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
                </svg>
            );
        case "arrow":
            return (
                <svg {...common}>
                    <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
            );
        default:
            return null;
    }
}

/* ---------- Pieces ---------- */

function StatCard({ title, value, icon, tone }) {
    return (
        <div className="rounded-2xl border border-[#E8DDF0] bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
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
            <p className="mt-4 text-4xl font-black tracking-tight text-[#2E1F3C]">
                {value}
            </p>
        </div>
    );
}

function QuickLink({ href, icon, tone, title, text }) {
    return (
        <Link
            href={href}
            className="group flex items-center gap-4 rounded-xl border border-[#EEE6F4] bg-[#FDFBFE] p-3.5 transition hover:border-[#D6C4E5] hover:bg-white hover:shadow-sm"
        >
            <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tone}`}
            >
                <Icon name={icon} />
            </span>

            <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-[#2E1F3C]">
                    {title}
                </span>
                <span className="block truncate text-xs text-[#877792]">
                    {text}
                </span>
            </span>

            <Icon
                name="arrow"
                className="h-4 w-4 text-[#B49ACB] transition group-hover:translate-x-0.5 group-hover:text-[#7954A1]"
            />
        </Link>
    );
}

function LegendRow({ color, label, value }) {
    return (
        <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 text-[#6F5C7E]">
                <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
                {label}
            </span>
            <span className="font-bold text-[#2E1F3C]">{value}</span>
        </div>
    );
}

function SkeletonBlock({ className = "" }) {
    return (
        <div className={`animate-pulse rounded-2xl bg-[#EEE6F4] ${className}`} />
    );
}

/* ---------- Page ---------- */

export default function DashboardPage() {
    const [stats, setStats] = useState({
        total_projects: 0,
        projects_in_progress: 0,
        total_tasks: 0,
        completed_tasks: 0,
        pending_tasks: 0,
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboardStats = async () => {
            try {
                setError("");
                const response = await api.get("/dashboard/stats");
                setStats(response.data);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                        "Unable to load your dashboard. Please try again."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardStats();
    }, []);

    const cards = [
        {
            title: "Total projects",
            value: stats.total_projects,
            icon: "folder",
            tone: "bg-[#EDE0F8] text-[#7954A1]",
        },
        {
            title: "In progress",
            value: stats.projects_in_progress,
            icon: "spark",
            tone: "bg-[#FFE9DE] text-[#B76E4C]",
        },
        {
            title: "Total tasks",
            value: stats.total_tasks,
            icon: "list",
            tone: "bg-[#E5F0FF] text-[#4775A9]",
        },
        {
            title: "Completed",
            value: stats.completed_tasks,
            icon: "check",
            tone: "bg-[#E4F4E8] text-[#438154]",
        },
        {
            title: "Pending",
            value: stats.pending_tasks,
            icon: "clock",
            tone: "bg-[#FFF0D8] text-[#A77B32]",
        },
    ];

    const total = stats.total_tasks;
    const completed = stats.completed_tasks;
    const pending = stats.pending_tasks;
    const other = Math.max(total - completed - pending, 0);

    const completion = total > 0 ? Math.round((completed / total) * 100) : 0;
    const pct = (n) => (total > 0 ? (n / total) * 100 : 0);

    // Progress ring
    const radius = 52;
    const circumference = 2 * Math.PI * radius;

    return (
        <>
            <div className="min-h-screen bg-[#F8F3FC] text-[#332541]">
               

                {/* Welcome banner */}
                <header className="relative overflow-hidden border-b border-[#E6D9F0] bg-gradient-to-r from-[#E9DDF7] via-[#FFF0E6] to-[#F5E9FF]">
                    <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/70 blur-3xl" />
                    <div className="pointer-events-none absolute bottom-0 left-1/3 h-36 w-56 rounded-full bg-[#D4C0EC]/50 blur-3xl" />

                    <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-10 md:px-8 md:py-12">
                        <div className="max-w-2xl">
                            <p className="text-xs font-bold uppercase tracking-widest text-[#8A6FA3]">
                                Dashboard
                            </p>

                            <h1 className="mt-3 text-3xl font-black tracking-tight text-[#30213F] sm:text-4xl">
                                Welcome back
                            </h1>

                            <p className="mt-3 max-w-xl text-base leading-7 text-[#74627F]">
                                Here&apos;s a quick look at your projects and tasks.
                                Every little step brings you closer to your goals.
                            </p>

                            <div className="mt-6 flex flex-wrap gap-3">
                                <Link
                                    href="/projects"
                                    className="inline-flex items-center gap-2 rounded-full bg-[#5B426F] px-5 py-2.5 text-sm font-bold text-white shadow-[0_3px_0_#3F2D4F] transition hover:-translate-y-0.5 hover:bg-[#49345C] active:translate-y-0 active:shadow-none"
                                >
                                    View projects
                                    <Icon name="arrow" className="h-4 w-4" />
                                </Link>

                                <Link
                                    href="/tasks"
                                    className="inline-flex items-center rounded-full border border-[#D6C4E5] bg-white/80 px-5 py-2.5 text-sm font-bold text-[#644C78] transition hover:bg-white"
                                >
                                    View tasks
                                </Link>
                            </div>
                        </div>

                        <img
                            src="/girl.png"
                            alt=""
                            className="hidden h-40 w-40 shrink-0 object-contain md:block lg:h-48 lg:w-48"
                            onError={(e) => {
                                e.currentTarget.style.display = "none";
                            }}
                        />
                    </div>
                </header>

                <main className="mx-auto max-w-7xl space-y-8 px-5 py-8 md:px-8 md:py-10">
                    {error && (
                        <div
                            role="alert"
                            className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700"
                        >
                            {error}
                        </div>
                    )}

                    {/* Overview */}
                    <section>
                        <div className="mb-5">
                            <h2 className="text-xl font-extrabold text-[#2E1F3C]">
                                Overview
                            </h2>
                            <p className="mt-1 text-sm text-[#877792]">
                                A snapshot of where things stand.
                            </p>
                        </div>

                        {loading ? (
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                                {[0, 1, 2, 3, 4].map((i) => (
                                    <SkeletonBlock key={i} className="h-32" />
                                ))}
                            </div>
                        ) : (
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                                {cards.map((card) => (
                                    <StatCard key={card.title} {...card} />
                                ))}
                            </div>
                        )}
                    </section>

                    {/* Progress + quick links */}
                    {loading ? (
                        <section className="grid gap-6 lg:grid-cols-5">
                            <SkeletonBlock className="h-72 lg:col-span-3" />
                            <SkeletonBlock className="h-72 lg:col-span-2" />
                        </section>
                    ) : (
                        <section className="grid gap-6 lg:grid-cols-5">
                            {/* Task progress */}
                            <div className="rounded-2xl border border-[#E8DDF0] bg-white p-6 shadow-sm sm:p-8 lg:col-span-3">
                                <h3 className="text-base font-bold text-[#2E1F3C]">
                                    Task progress
                                </h3>
                                <p className="mt-1 text-sm text-[#877792]">
                                    {completed} of {total} tasks completed
                                </p>

                                <div className="mt-6 flex flex-col items-center gap-8 sm:flex-row">
                                    {/* Ring */}
                                    <div className="relative h-36 w-36 shrink-0">
                                        <svg
                                            viewBox="0 0 120 120"
                                            className="h-full w-full -rotate-90"
                                            role="progressbar"
                                            aria-label="Task completion"
                                            aria-valuemin={0}
                                            aria-valuemax={100}
                                            aria-valuenow={completion}
                                        >
                                            <circle
                                                cx="60"
                                                cy="60"
                                                r={radius}
                                                fill="none"
                                                stroke="#EEE6F4"
                                                strokeWidth="10"
                                            />
                                            <circle
                                                cx="60"
                                                cy="60"
                                                r={radius}
                                                fill="none"
                                                stroke="#A58ACB"
                                                strokeWidth="10"
                                                strokeLinecap="round"
                                                strokeDasharray={`${
                                                    (circumference * completion) / 100
                                                } ${circumference}`}
                                                className="transition-all duration-700"
                                            />
                                        </svg>

                                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                                            <span className="text-3xl font-black text-[#2E1F3C]">
                                                {completion}%
                                            </span>
                                            <span className="text-xs text-[#877792]">
                                                done
                                            </span>
                                        </div>
                                    </div>

                                    {/* Breakdown */}
                                    <div className="w-full flex-1">
                                        <div className="flex h-3 overflow-hidden rounded-full bg-[#EEE6F4]">
                                            <div
                                                className="h-full bg-[#7FB08B] transition-all duration-500"
                                                style={{ width: `${pct(completed)}%` }}
                                            />
                                            <div
                                                className="h-full bg-[#E6A68A] transition-all duration-500"
                                                style={{ width: `${pct(other)}%` }}
                                            />
                                            <div
                                                className="h-full bg-[#E3C77F] transition-all duration-500"
                                                style={{ width: `${pct(pending)}%` }}
                                            />
                                        </div>

                                        <div className="mt-5 space-y-3">
                                            <LegendRow
                                                color="bg-[#7FB08B]"
                                                label="Completed"
                                                value={completed}
                                            />
                                            <LegendRow
                                                color="bg-[#E6A68A]"
                                                label="In progress"
                                                value={other}
                                            />
                                            <LegendRow
                                                color="bg-[#E3C77F]"
                                                label="Pending"
                                                value={pending}
                                            />
                                        </div>

                                        {total === 0 && (
                                            <p className="mt-5 rounded-xl bg-[#F8F3FC] px-4 py-3 text-sm text-[#806D8D]">
                                                No tasks yet. Add one to start tracking
                                                progress.
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Quick links */}
                            <div className="rounded-2xl border border-[#E8DDF0] bg-white p-6 shadow-sm sm:p-8 lg:col-span-2">
                                <h3 className="text-base font-bold text-[#2E1F3C]">
                                    Quick access
                                </h3>
                                <p className="mt-1 text-sm text-[#877792]">
                                    Jump back into your work.
                                </p>

                                <div className="mt-5 space-y-3">
                                    <QuickLink
                                        href="/projects"
                                        icon="folder"
                                        tone="bg-[#EDE0F8] text-[#7954A1]"
                                        title="Projects"
                                        text="Browse and manage your projects"
                                    />
                                    <QuickLink
                                        href="/tasks"
                                        icon="list"
                                        tone="bg-[#E5F0FF] text-[#4775A9]"
                                        title="Tasks"
                                        text="See what needs doing next"
                                    />
                                    <QuickLink
                                        href="/usage"
                                        icon="chart"
                                        tone="bg-[#FFE9DE] text-[#B76E4C]"
                                        title="AI usage"
                                        text="Tokens and estimated cost"
                                    />
                                </div>
                            </div>
                        </section>
                    )}

                    <footer className="pb-3 text-center text-sm text-[#9A88A5]">
                        Made for little steps and big dreams
                    </footer>
                </main>
            </div>
        </>
    );
}