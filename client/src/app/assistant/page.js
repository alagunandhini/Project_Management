"use client";

import ChatPanel from "../components/ChatPanel";
import { useChat } from "../components/ChatProvider";

export default function AssistantPage() {
    const { messages, clearChat } = useChat();

    return (
        <main className="mx-auto flex h-[calc(100dvh-72px)] max-w-4xl flex-col px-5 py-6 md:px-8 md:py-8">
            {/* Heading */}
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-[#8A6FA3]">
                        Assistant
                    </p>

                    <h1 className="mt-1.5 text-2xl font-black tracking-tight text-[#30213F] sm:text-3xl">
                        Ask about your work
                    </h1>

                    <p className="mt-1 text-sm text-[#877792]">
                        Get answers about your projects, tasks and deadlines.
                    </p>
                </div>

                {messages.length > 1 && (
                    <button
                        type="button"
                        onClick={clearChat}
                        className="rounded-full border border-[#D6C4E5] bg-white px-4 py-2 text-sm font-bold text-[#644C78] transition hover:bg-[#F5EFFA]"
                    >
                        New chat
                    </button>
                )}
            </div>

            {/* Chat card */}
            <div className="min-h-0 flex-1 overflow-hidden rounded-2xl border border-[#E8DDF0] bg-white shadow-sm">
                <ChatPanel />
            </div>
        </main>
    );
}