"use client";

import TokenUsage from "../components/TokenUsage";

export default function UsagePage() {
    return (
        <>
            <div className="min-h-screen bg-[#F8F3FC] text-[#332541]">
               

                <header className="relative overflow-hidden border-b border-[#E6D9F0] bg-gradient-to-r from-[#E9DDF7] via-[#FFF0E6] to-[#F5E9FF]">
                    <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/70 blur-3xl" />

                    <div className="relative mx-auto max-w-7xl px-5 py-8 md:px-8 md:py-10">
                       
                        <h1 className="mt-4 text-3xl font-black tracking-tight text-[#30213F] sm:text-4xl">
                            AI Usage
                        </h1>

                        <p className="mt-2 max-w-xl text-base leading-7 text-[#74627F]">
                            See how many tokens your project assistant has used.
                        </p>
                    </div>
                </header>

                <main className="mx-auto max-w-7xl px-5 py-8 md:px-8 md:py-10">
                    <TokenUsage />
                </main>
            </div>
        </>
    );
}