"use client";

import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { useChat } from "./ChatProvider";

const SUGGESTIONS = [
    "Summarize my project progress",
    "Which projects are overdue?",
    "What tasks are due this week?",
    "Which project needs the most attention?",
];

/* ---------- Icons (inline SVG, no packages) ---------- */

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
        case "send":
            return (
                <svg {...common} strokeWidth={2}>
                    <path d="m22 2-7 20-4-9-9-4Z" />
                    <path d="M22 2 11 13" />
                </svg>
            );
        case "sparkle":
            return (
                <svg {...common}>
                    <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
                    <path d="M19 16v4M17 18h4" />
                </svg>
            );
        default:
            return null;
    }
}

/* ---------- Markdown styling for assistant replies ---------- */

const markdownComponents = {
    h1: ({ children }) => (
        <h1 className="mb-2 text-lg font-bold leading-6 text-[#2E1F3C]">
            {children}
        </h1>
    ),
    h2: ({ children }) => (
        <h2 className="mb-2 mt-3 text-base font-bold leading-6 text-[#2E1F3C] first:mt-0">
            {children}
        </h2>
    ),
    h3: ({ children }) => (
        <h3 className="mb-1 mt-2 font-semibold text-[#2E1F3C] first:mt-0">
            {children}
        </h3>
    ),
    p: ({ children }) => (
        <p className="mb-2 leading-6 last:mb-0">{children}</p>
    ),
    ul: ({ children }) => (
        <ul className="mb-2 list-disc space-y-1 pl-5 last:mb-0">{children}</ul>
    ),
    ol: ({ children }) => (
        <ol className="mb-2 list-decimal space-y-1 pl-5 last:mb-0">
            {children}
        </ol>
    ),
    li: ({ children }) => <li className="pl-0.5">{children}</li>,
    strong: ({ children }) => (
        <strong className="font-semibold text-[#2E1F3C]">{children}</strong>
    ),
    blockquote: ({ children }) => (
        <blockquote className="my-2 border-l-2 border-[#D6C4E5] pl-3 text-[#877792]">
            {children}
        </blockquote>
    ),
    code: ({ children }) => (
        <code className="rounded bg-[#F3ECF9] px-1.5 py-0.5 text-[0.85em] text-[#5B426F]">
            {children}
        </code>
    ),
    table: ({ children }) => (
        <div className="my-3 max-w-full overflow-x-auto rounded-xl border border-[#E8DDF0]">
            <table className="w-full border-collapse text-left text-xs">
                {children}
            </table>
        </div>
    ),
    thead: ({ children }) => (
        <thead className="bg-[#F3ECF9] text-[#6F5C7E]">{children}</thead>
    ),
    th: ({ children }) => (
        <th className="border-b border-r border-[#E8DDF0] px-2.5 py-2 font-semibold last:border-r-0">
            {children}
        </th>
    ),
    td: ({ children }) => (
        <td className="border-b border-r border-[#EEE6F4] px-2.5 py-2 align-top last:border-r-0">
            {children}
        </td>
    ),
    hr: () => <hr className="my-3 border-[#EEE6F4]" />,
    a: ({ children, href }) => (
        <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="break-all font-medium text-[#7954A1] underline"
        >
            {children}
        </a>
    ),
};

/* ---------- Pieces ---------- */

function AssistantAvatar() {
    return (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EDE0F8] text-[#7954A1]">
            <Icon name="sparkle" className="h-4 w-4" />
        </span>
    );
}

function MessageBubble({ item }) {
    if (item.role === "user") {
        return (
            <div className="flex justify-end">
                <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-[#5B426F] px-4 py-2.5 text-sm leading-6 text-white shadow-sm">
                    {item.content}
                </div>
            </div>
        );
    }

    return (
        <div className="flex items-start gap-2.5">
            <AssistantAvatar />

            <div className="max-w-[88%] break-words rounded-2xl rounded-tl-md border border-[#E8DDF0] bg-white px-4 py-3 text-sm leading-6 text-[#40334C] shadow-sm">
                <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={markdownComponents}
                >
                    {item.content}
                </ReactMarkdown>
            </div>
        </div>
    );
}

function TypingIndicator() {
    return (
        <div className="flex items-start gap-2.5">
            <AssistantAvatar />

            <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-md border border-[#E8DDF0] bg-white px-4 py-3.5 shadow-sm">
                <span className="h-2 w-2 animate-bounce rounded-full bg-[#A58ACB] [animation-delay:-0.3s]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-[#A58ACB] [animation-delay:-0.15s]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-[#A58ACB]" />
                <span className="sr-only">Assistant is thinking</span>
            </div>
        </div>
    );
}

/* ---------- Chat panel (shared by the popup and the page) ---------- */

export default function ChatPanel() {
    const { messages, loading, error, sendMessage } = useChat();
    const [draft, setDraft] = useState("");

    const scrollRef = useRef(null);
    const inputRef = useRef(null);

    // Scroll to the newest message inside the chat only (not the page).
    useEffect(() => {
        const el = scrollRef.current;
        if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }, [messages, loading]);

    // Focus the input when the chat appears.
    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    // Grow the textarea with its content, up to a limit.
    useEffect(() => {
        const el = inputRef.current;
        if (!el) return;
        el.style.height = "auto";
        el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
    }, [draft]);

    const submit = async (text) => {
        const value = text.trim();
        if (!value || loading) return;

        setDraft("");
        await sendMessage(value);
        inputRef.current?.focus();
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        submit(draft);
    };

    const showSuggestions = messages.length === 1 && !loading;

    return (
        <div className="flex h-full min-h-0 flex-col bg-white">
            {/* Conversation */}
            <div
                ref={scrollRef}
                className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-[#FAF6FD] p-4 sm:p-5"
                aria-live="polite"
                aria-relevant="additions"
            >
                {messages.map((item, index) => (
                    <MessageBubble key={`${index}-${item.role}`} item={item} />
                ))}

                {showSuggestions && (
                    <div className="flex flex-wrap gap-2 pl-10">
                        {SUGGESTIONS.map((suggestion) => (
                            <button
                                key={suggestion}
                                type="button"
                                onClick={() => submit(suggestion)}
                                className="rounded-full border border-[#D6C4E5] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#644C78] transition hover:border-[#A58ACB] hover:bg-[#F5EFFA]"
                            >
                                {suggestion}
                            </button>
                        ))}
                    </div>
                )}

                {loading && <TypingIndicator />}
            </div>

            {/* Error */}
            {error && (
                <div
                    role="alert"
                    className="shrink-0 border-t border-red-100 bg-red-50 px-4 py-2 text-xs font-medium leading-5 text-red-700"
                >
                    {error}
                </div>
            )}

            {/* Message input */}
            <form
                onSubmit={handleSubmit}
                className="flex shrink-0 items-end gap-2 border-t border-[#EEE6F4] bg-white p-3"
            >
                <textarea
                    ref={inputRef}
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    onKeyDown={(event) => {
                        if (
                            event.key === "Enter" &&
                            !event.shiftKey &&
                            !event.nativeEvent.isComposing
                        ) {
                            event.preventDefault();
                            event.currentTarget.form?.requestSubmit();
                        }
                    }}
                    placeholder="Ask about your projects..."
                    rows={1}
                    aria-label="Your message"
                    className="max-h-[120px] min-h-11 min-w-0 flex-1 resize-none rounded-2xl border border-[#E1D3EE] bg-[#FCFAFE] px-4 py-3 text-sm leading-5 text-[#30203D] outline-none transition placeholder:text-[#A596B0] focus:border-[#A58ACB] focus:ring-2 focus:ring-[#EDE2F5]"
                />

                <button
                    type="submit"
                    disabled={!draft.trim() || loading}
                    aria-label="Send message"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#5B426F] text-white transition hover:bg-[#49345C] focus:outline-none focus:ring-2 focus:ring-[#A58ACB] disabled:cursor-not-allowed disabled:opacity-40"
                >
                    <Icon name="send" className="h-5 w-5" />
                </button>
            </form>
        </div>
    );
}