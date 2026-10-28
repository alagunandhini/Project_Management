
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/app/services/api";
import { getApiErrorMessage } from "../services/errorHandler";

export default function RegisterPage() {
    const router = useRouter();

    const [formData, setFormData] = useState({
        full_name: "",
        email: "",
        password: "",
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    // Update the form when the user types.
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        if (!formData.full_name.trim()) {
            setError("Full name is required.");
            return;
        }

        if (!formData.email.trim()) {
            setError("Email is required.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
            setError("Please enter a valid email address.");
            return;
        }

        if (!formData.password) {
            setError("Password is required.");
            return;
        }

        if (formData.password.length < 6) {
            setError("Password must be at least 6 characters.");
            return;
        }

        try {
            setLoading(true);

            await api.post("/auth/register", {
                ...formData,
                full_name: formData.full_name.trim(),
                email: formData.email.trim(),
            });

            router.push("/login");
        } catch (error) {
            setError(
                getApiErrorMessage(
                    error,
                    "Registration failed. Please try again."
                )
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="relative flex h-dvh min-h-0 items-center justify-center overflow-hidden bg-gradient-to-br from-[#F8F3FC] via-[#F2EAFB] to-[#FFF0E6] px-3 py-3 text-[#382847] sm:px-5">

            {/* Soft background decorations */}
            <div className="pointer-events-none absolute -left-24 -top-20 h-72 w-72 rounded-full bg-[#E3D1F7]/60 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -right-20 h-80 w-80 rounded-full bg-[#F8DCCB]/60 blur-3xl" />
            <div className="pointer-events-none absolute right-1/4 top-10 h-24 w-24 rounded-full bg-white/50 blur-2xl" />

            {/* Main registration card */}
            <div className="relative z-10 grid max-h-full w-full max-w-5xl overflow-y-auto rounded-[1.5rem] border border-white/80 bg-white/75 shadow-[0_20px_60px_rgba(91,66,111,0.14)] backdrop-blur-xl md:grid-cols-2 md:overflow-hidden">

                {/* Left welcome panel */}
                <section className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#E9DDF7] via-[#F1E7FA] to-[#FFF0E6] p-5 sm:p-7 md:p-8 lg:p-10">

                    <div className="pointer-events-none absolute -right-12 top-10 h-36 w-36 rounded-full bg-white/50 blur-2xl" />
                    <div className="pointer-events-none absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-[#D5BEEB]/50 blur-2xl" />

                    <div className="relative">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-3 rounded-full border border-white/80 bg-white/60 px-3 py-2 shadow-sm transition hover:bg-white"
                        >
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#5B426F] text-xl shadow-sm">
                                🌙
                            </span>

                            <span>
                                <span className="block text-lg font-extrabold tracking-tight text-[#382847]">
                                    Moonlight
                                </span>
                                <span className="block text-xs text-[#806D8D]">
                                    Projects & dreams ✨
                                </span>
                            </span>
                        </Link>

                        <div className="mt-6 sm:mt-8">
                            <span className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/60 px-3 py-1.5 text-[10px] font-bold tracking-wide text-[#795F91] sm:text-xs">
                                ✨ YOUR JOURNEY STARTS HERE
                            </span>

                            <h1 className="mt-4 text-3xl font-black leading-tight tracking-tight text-[#30213F] sm:text-4xl lg:text-[2.7rem]">
                                Small steps.
                                <br />
                                Big dreams.
                            </h1>

                            <p className="mt-3 max-w-sm text-sm leading-6 text-[#74627F]">
                                Create your account, organize your projects,
                                and turn your plans into progress — one little
                                step at a time.
                            </p>
                        </div>
                    </div>

                    {/* Compact moon illustration */}
                    <div className="relative mt-4 flex min-h-28 items-center justify-center sm:min-h-36">
                        <div className="absolute h-28 w-28 rounded-full bg-white/60 blur-xl sm:h-36 sm:w-36" />

                        <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-white/80 bg-gradient-to-br from-white/90 to-[#E4D2F5] shadow-[0_12px_30px_rgba(121,84,161,0.18)] sm:h-28 sm:w-28">
                            <span className="text-6xl drop-shadow-md">
                                🌙
                            </span>
                        </div>

                        <span className="absolute left-[12%] top-4 text-xl text-[#A58ACB]">
                            ✧
                        </span>
                        <span className="absolute right-[15%] top-2 text-lg text-[#C58E7B]">
                            ✦
                        </span>
                        <span className="absolute bottom-3 left-[25%] text-base text-[#B49ACB]">
                            ✦
                        </span>
                        <span className="absolute bottom-3 right-[23%] text-xl text-[#D69B85]">
                            ✧
                        </span>
                    </div>

                    <p className="relative mt-3 text-center text-[10px] font-medium tracking-wide text-[#917DA0]">
                        MADE FOR LITTLE STEPS AND BIG DREAMS ♡
                    </p>
                </section>

                {/* Registration form */}
                <section className="flex items-center justify-center bg-white/80 p-5 sm:p-7 md:p-8 lg:p-10">
                    <div className="w-full max-w-md">

                        <div className="mb-5">
                            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-[#E6D9F0] bg-[#F3EAFB] text-xl shadow-sm">
                                ✨
                            </div>

                            <h2 className="text-2xl font-black tracking-tight text-[#30213F] sm:text-3xl">
                                Create account
                            </h2>

                            <p className="mt-1 text-sm leading-5 text-[#877792]">
                                Start building something wonderful today.
                            </p>
                        </div>

                        {error && (
                            <div
                                role="alert"
                                className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-5 text-red-700"
                            >
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-3">

                            {/* Full name */}
                            <div>
                                <label
                                    htmlFor="full_name"
                                    className="mb-1.5 block text-sm font-bold text-[#554363]"
                                >
                                    Full name
                                </label>

                                <input
                                    id="full_name"
                                    type="text"
                                    name="full_name"
                                    autoComplete="name"
                                    value={formData.full_name}
                                    onChange={handleChange}
                                    placeholder="Enter your full name"
                                    disabled={loading}
                                    className="w-full rounded-xl border border-[#E5D8EE] bg-[#FCFAFE] px-4 py-2.5 text-sm text-[#382847] outline-none transition placeholder:text-[#B1A3BC] hover:border-[#CDB7E0] focus:border-[#9B7BC0] focus:bg-white focus:ring-4 focus:ring-[#E9DDF7]/50 disabled:opacity-60"
                                />
                            </div>

                            {/* Email */}
                            <div>
                                <label
                                    htmlFor="email"
                                    className="mb-1.5 block text-sm font-bold text-[#554363]"
                                >
                                    Email address
                                </label>

                                <input
                                    id="email"
                                    type="email"
                                    name="email"
                                    autoComplete="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="you@example.com"
                                    disabled={loading}
                                    className="w-full rounded-xl border border-[#E5D8EE] bg-[#FCFAFE] px-4 py-2.5 text-sm text-[#382847] outline-none transition placeholder:text-[#B1A3BC] hover:border-[#CDB7E0] focus:border-[#9B7BC0] focus:bg-white focus:ring-4 focus:ring-[#E9DDF7]/50 disabled:opacity-60"
                                />
                            </div>

                            {/* Password */}
                            <div>
                                <label
                                    htmlFor="password"
                                    className="mb-1.5 block text-sm font-bold text-[#554363]"
                                >
                                    Password
                                </label>

                                <div className="relative">
                                    <input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        name="password"
                                        autoComplete="new-password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="At least 6 characters"
                                        disabled={loading}
                                        className="w-full rounded-xl border border-[#E5D8EE] bg-[#FCFAFE] px-4 py-2.5 pr-16 text-sm text-[#382847] outline-none transition placeholder:text-[#B1A3BC] hover:border-[#CDB7E0] focus:border-[#9B7BC0] focus:bg-white focus:ring-4 focus:ring-[#E9DDF7]/50 disabled:opacity-60"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                        className="absolute inset-y-0 right-2 my-auto h-8 rounded-lg px-2 text-xs font-bold text-[#7954A1] transition hover:bg-[#F1E7FA]"
                                    >
                                        {showPassword ? "Hide" : "Show"}
                                    </button>
                                </div>

                                <p className="mt-1.5 text-xs text-[#9A88A5]">
                                    Use at least 6 characters.
                                </p>
                            </div>

                            {/* Submit */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="group mt-2 flex w-full items-center justify-center gap-3 rounded-xl bg-[#5B426F] px-5 py-3 font-bold text-white shadow-[0_3px_0_#3F2D4F] transition hover:-translate-y-0.5 hover:bg-[#49345C] active:translate-y-0 active:shadow-none disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading ? (
                                    <>
                                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                                        Creating account...
                                    </>
                                ) : (
                                    <>
                                        Create my account
                                        <span className="transition-transform group-hover:translate-x-1">
                                            →
                                        </span>
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="my-4 flex items-center gap-3">
                            <div className="h-px flex-1 bg-[#EEE5F4]" />
                            <span className="text-[10px] font-medium tracking-wide text-[#A191AD]">
                                ALREADY WITH US?
                            </span>
                            <div className="h-px flex-1 bg-[#EEE5F4]" />
                        </div>

                        <p className="text-center text-sm text-[#806D8D]">
                            Already have an account?{" "}
                            <Link
                                href="/login"
                                className="font-bold text-[#7954A1] transition hover:text-[#5B426F] hover:underline"
                            >
                                Sign in
                            </Link>
                        </p>

                        <p className="mt-4 text-center text-xs leading-5 text-[#A191AD]">
                            Your next little step starts with Moonlight. ♡
                        </p>
                    </div>
                </section>
            </div>
        </main>
    );
}
