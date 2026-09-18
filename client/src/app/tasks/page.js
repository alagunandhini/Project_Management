"use client";

import AuthGuard from "../components/AuthGuard";

export default function TasksPage() {
    return (
        <AuthGuard>
            <main className="p-8">
                <h1 className="text-3xl font-bold">
                    Tasks
                </h1>

                <p className="mt-2 text-gray-600">
                    Your tasks will appear here.
                </p>
            </main>
        </AuthGuard>
    );
}