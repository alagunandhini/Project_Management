"use client";

import { useRouter } from "next/navigation";

export default function Home() {
    const router = useRouter();

    return (
        <main className="relative h-dvh min-h-[600px] overflow-hidden bg-[#100b22] text-white">

            {/* Background atmosphere */}
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_75%_45%,rgba(126,91,190,0.25),transparent_45%),radial-gradient(ellipse_at_15%_90%,rgba(232,153,130,0.10),transparent_40%)]" />

            <div className="absolute right-[12%] top-[12%] h-64 w-64 rounded-full bg-violet-500/10 blur-3xl" />

            {/* Stars */}
            <div className="absolute left-[8%] top-[25%] animate-twinkle text-sm text-orange-200">✦</div>
            <div className="absolute left-[42%] top-[18%] animate-twinkle text-xs text-purple-200">✧</div>
            <div className="absolute right-[12%] top-[28%] animate-twinkle text-lg text-orange-200">✦</div>
            <div className="absolute bottom-[20%] left-[45%] animate-twinkle text-sm text-purple-200">✧</div>
            <div className="absolute bottom-[12%] right-[10%] animate-twinkle text-xs text-orange-200">✦</div>

            {/* Header */}
            <header className="absolute inset-x-0 top-0 z-30 flex items-center justify-between px-6 py-5 sm:px-10 lg:px-16">
                <button
                    onClick={() => router.push("/")}
                    className="flex items-center gap-3"
                    aria-label="Moonlight home"
                >
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06] text-2xl text-orange-200">
                        ☾
                    </span>
                    <span className="text-sm font-semibold tracking-[0.28em]">
                        MOONLIGHT
                    </span>
                </button>

                <button
                    onClick={() => router.push("/login")}
                    className="rounded-full border border-white/15 bg-white/[0.05] px-5 py-2.5 text-sm text-purple-100 backdrop-blur-md transition hover:border-purple-300/50 hover:bg-white/10"
                >
                    Sign in <span className="ml-2">↗</span>
                </button>
            </header>

            {/* Main layout */}
            <div className="relative mx-auto grid h-full max-w-[1600px] grid-cols-1 items-center px-6 pb-8 pt-24 sm:px-10 md:grid-cols-[0.85fr_1.15fr] md:px-12 lg:px-16">
{/* Left: Cartoon-style content */}
<section className="relative z-20 flex flex-col items-center text-center md:items-start md:text-left">

   
    {/* Playful heading */}
    <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-[#ffcba8]">
        Welcome to Moonlight
    </p>

    <h1 className="max-w-lg text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
        Let’s make
        <span className="mt-1 block text-[#d8baff]">
            things happen!
        </span>
        <span className="mt-2 block text-2xl font-semibold text-white/90 sm:text-3xl">
            One dream at a time <span className="text-orange-200">♡</span>
        </span>
    </h1>

   

    

    {/* Main button */}
    <button
        onClick={() => router.push("/login")}
        className="group mt-8 inline-flex items-center gap-3 rounded-2xl bg-gradient-to-r from-[#d9baff] to-[#f5c5d7] px-7 py-3.5 font-bold text-[#28163e] shadow-lg shadow-purple-400/20 transition duration-300 hover:-translate-y-1 hover:scale-[1.02] hover:shadow-purple-300/30 focus:outline-none focus:ring-2 focus:ring-purple-200"
    >
      
        Get Started
        <span className="transition-transform group-hover:translate-x-1">→</span>
    </button>

    {/* Friendly footer message */}
    <div className="mt-7 flex items-center gap-2 text-xs text-purple-200/60">
        <span className="text-orange-200">♡</span>
        Every little progress is worth celebrating.
    </div>

</section>

                {/* Right: Illustration stage */}
                <section className="pointer-events-none absolute inset-x-0 bottom-0 top-[35%] flex items-center justify-center md:relative md:inset-auto md:h-full md:min-h-0">

                    {/* Decorative orbit */}
                    <div className="absolute left-1/2 top-1/2 aspect-square w-[75%] max-w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.07]" />
                    <div className="absolute left-1/2 top-1/2 aspect-square w-[60%] max-w-[410px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-purple-200/10" />

                    {/* Moon glow */}
                    <div className="absolute right-[20%] top-[8%] h-24 w-24 rounded-full bg-[#f8d7a0]/15 blur-2xl sm:h-40 sm:w-40" />
                    <div className="absolute right-[23%] top-[9%] text-5xl text-[#f5d6a3]/90 sm:text-6xl">
                        ☾
                    </div>

                    {/* Girl illustration */}
                    <img
                        src="girl1.png"
                        alt="Dreamy girl in a peach dress"
                        className="relative z-10 max-h-[34dvh] w-auto max-w-[90%] animate-float object-contain drop-shadow-[0_15px_45px_rgba(191,155,255,0.18)] sm:max-h-[40dvh] md:max-h-[76dvh] md:max-w-full"
                    />

                  

                    {/* Floating note */}
                    <div className="absolute right-[5%] top-[12%] z-20 rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 shadow-xl backdrop-blur-xl sm:right-[4%] md:right-[-1%]">
                        <p className="text-xs text-orange-100">✦ A fresh start</p>
                        <p className="mt-1 text-[10px] text-white/50">Your ideas belong here.</p>
                    </div>
                </section>
            </div>

            {/* Footer */}
            <footer className="absolute bottom-0 left-0 right-0 z-20 flex items-center justify-between border-t border-white/[0.06] px-6 py-4 text-[9px] tracking-[0.18em] text-purple-100/35 sm:px-10 md:px-16">
                <span>MADE FOR YOUR NEXT CHAPTER</span>
                <span>✦ &nbsp; DREAM AT YOUR OWN PACE</span>
            </footer>

            <style jsx>{`
                @keyframes float {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-12px); }
                }

                @keyframes twinkle {
                    0%, 100% { opacity: 0.35; transform: scale(0.85); }
                    50% { opacity: 1; transform: scale(1.15); }
                }

                .animate-float {
                    animation: float 5s ease-in-out infinite;
                }

                .animate-twinkle {
                    animation: twinkle 3s ease-in-out infinite;
                }

                @media (max-width: 767px) {
                    main {
                        overflow-y: auto;
                    }
                }

                @media (prefers-reduced-motion: reduce) {
                    .animate-float,
                    .animate-twinkle {
                        animation: none;
                    }
                }
            `}</style>
        </main>
    );
}