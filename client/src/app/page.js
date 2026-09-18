"use client";

import { useRouter } from "next/navigation";

export default function Home() {
    const router = useRouter();

    return (
        <main className="flex min-h-screen items-center justify-center bg-gray-100">
            <div className="rounded-lg bg-white p-8 text-center shadow-md">
                <h1 className="mb-3 text-2xl font-bold">
                    Project Management System
                </h1>

                <p className="mb-6 text-gray-600">
                    Manage your projects and tasks in one place.
                </p>

                <button
                    onClick={() => router.push("/login")}
                    className="rounded-md bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
                >
                    Get Started
                </button>
            </div>
        </main>
    );
}