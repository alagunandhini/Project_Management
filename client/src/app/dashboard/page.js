"use client";

import AuthGuard from "../components/AuthGuard";
import Navbar from "../components/Navbar";

export default function DashboardPage() {
    return (
        <AuthGuard>
            <div className="min-h-screen bg-gray-100">
                <Navbar />

                <main className="p-8">
                    <h1 className="text-3xl font-bold">
                        Dashboard
                    </h1>

                    <p className="mt-2 text-gray-600">
                        Welcome to your project dashboard.
                    </p>
                </main>
            </div>
        </AuthGuard>
    );
}