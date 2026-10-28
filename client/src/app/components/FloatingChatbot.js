"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import ChatPanel from "./ChatPanel";
import { useChat } from "./ChatProvider";

function Icon({ name, className = "h-4 w-4" }) {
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
        case "chat":
            return (
                <svg {...common}>
                    <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" />
                    <path d="M8.5 11h7M8.5 14.5H13" />
                </svg>
            );
        case "sparkle":
            return (
                <svg {...common}>
                    <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
                    <path d="M19 16v4M17 18h4" />
                </svg>
            );
        case "expand":
            return (
                <svg {...common}>
                    <path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" />
                </svg>
            );
        case "reset":
            return (
                <svg {...common}>
                    <path d="M20 11a8 8 0 0 0-14.5-4M4 4v4h4" />
                    <path d="M4 13a8 8 0 0 0 14.5 4M20 20v-4h-4" />
                </svg>
            );
        case "close":
            return (
                <svg {...common}>
                    <path d="m18 6-12 12M6 6l12 12" />
                </svg>
            );
        default:
            return null;
    }
}

export default function FloatingChatbot() {
    const pathname = usePathname();
    const { messages, clearChat } = useChat();
    const [isOpen, setIsOpen] = useState(false);

    const onAssistantPage = pathname === "/assistant";

    // Close the popup when you go to the full page, so it isn't left open
    // behind you when you come back.
    useEffect(() => {
        if (onAssistantPage) setIsOpen(false);
    }, [onAssistantPage]);

    // Press Escape to close.
    useEffect(() => {
        if (!isOpen) return;

        const onKeyDown = (event) => {
            if (event.key === "Escape") setIsOpen(false);
        };

        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isOpen]);

    // The full page already shows the chat.
    if (onAssistantPage) return null;

    return (
        <div className="fixed bottom-5 right-5 z-40">
            {/* Floating button */}
            {!isOpen && (
                <button
                    type="button"
                    onClick={() => setIsOpen(true)}
                    aria-label="Open AI project assistant"
                    className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#7954A1] to-[#5B426F] text-white shadow-[0_8px_24px_rgba(91,66,111,0.4)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(91,66,111,0.5)] focus:outline-none focus:ring-4 focus:ring-[#D9C4EF]"
                >
                    <Icon name="chat" className="h-6 w-6" />
                </button>
            )}

            {/* Chat window */}
            {isOpen && (
                <section
                    aria-label="AI project assistant chat"
                    className="flex h-[min(560px,calc(100dvh-110px))] w-[min(400px,calc(100vw-24px))] flex-col overflow-hidden rounded-2xl border border-[#E1D3EE] bg-white shadow-[0_20px_60px_rgba(46,31,60,0.3)]"
                >
                    {/* Header */}
                    <div className="relative flex shrink-0 items-center justify-between overflow-hidden border-b border-[#E6D9F0] bg-gradient-to-r from-[#E9DDF7] via-[#FFF0E6] to-[#F5E9FF] px-4 py-3.5">
                        <div className="flex min-w-0 items-center gap-3">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/80 text-[#7954A1] shadow-sm">
                                <Icon name="sparkle" className="h-5 w-5" />
                            </span>

                            <div className="min-w-0">
                                <h2 className="truncate text-sm font-bold text-[#30213F]">
                                    Project assistant
                                </h2>
                                <p className="text-xs text-[#74627F]">
                                    Powered by Claude
                                </p>
                            </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-0.5 text-[#644C78]">
                            {messages.length > 1 && (
                                <button
                                    type="button"
                                    onClick={clearChat}
                                    aria-label="Start a new chat"
                                    title="New chat"
                                    className="flex h-8 w-8 items-center justify-center rounded-lg transition hover:bg-white/70"
                                >
                                    <Icon name="reset" />
                                </button>
                            )}

                            <Link
                                href="/assistant"
                                aria-label="Open full page"
                                title="Open full page"
                                className="flex h-8 w-8 items-center justify-center rounded-lg transition hover:bg-white/70"
                            >
                                <Icon name="expand" />
                            </Link>

                            <button
                                type="button"
                                onClick={() => setIsOpen(false)}
                                aria-label="Close chatbot"
                                title="Close"
                                className="flex h-8 w-8 items-center justify-center rounded-lg transition hover:bg-white/70"
                            >
                                <Icon name="close" className="h-[18px] w-[18px]" />
                            </button>
                        </div>
                    </div>

                    <div className="min-h-0 flex-1">
                        <ChatPanel />
                    </div>
                </section>
            )}
        </div>
    );
}