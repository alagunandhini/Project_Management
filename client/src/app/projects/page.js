"use client";

import AuthGuard from "../components/AuthGuard";

export default function ProjectsPage() {
    return (
        <AuthGuard>
            <main className="p-8">
                <h1 className="text-3xl font-bold">
                    Projects
                </h1>

                <p className="mt-2 text-gray-600">
                    Your projects will appear here.
                </p>
            </main>
        </AuthGuard>
    );
}