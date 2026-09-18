"use client";

import { useEffect, useState } from "react";

import AuthGuard from "../components/AuthGuard";
import Navbar from "../components/Navbar";
import api from "../services/api";

export default function DashboardPage() {
    const [stats, setStats] = useState({
        total_projects: 0,
        projects_in_progress: 0,
        total_tasks: 0,
        completed_tasks: 0,
        pending_tasks: 0
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboardStats = async () => {
            try {
                setLoading(true);

                // Get dashboard statistics for the logged-in user
                const response = await api.get("/dashboard/stats");

                setStats(response.data);
            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    "Failed to load dashboard"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardStats();
    }, []);

    return (
        <AuthGuard>
            <div className="min-h-screen bg-gray-100">
                <Navbar />

                <main className="mx-auto max-w-7xl p-6 md:p-8">
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900">
                            Dashboard
                        </h1>

                        <p className="mt-1 text-gray-600">
                            Overview of your projects and tasks
                        </p>
                    </div>

                    {error && (
                        <div className="mb-6 rounded-md bg-red-100 p-4 text-red-700">
                            {error}
                        </div>
                    )}

                    {loading ? (
                        <div className="rounded-lg bg-white p-8 text-center shadow-sm">
                            <p className="text-gray-500">
                                Loading dashboard...
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            <StatCard
                                title="Total Projects"
                                value={stats.total_projects}
                            />

                            <StatCard
                                title="Projects In Progress"
                                value={stats.projects_in_progress}
                            />

                            <StatCard
                                title="Total Tasks"
                                value={stats.total_tasks}
                            />

                            <StatCard
                                title="Completed Tasks"
                                value={stats.completed_tasks}
                            />

                            <StatCard
                                title="Pending Tasks"
                                value={stats.pending_tasks}
                            />
                        </div>
                    )}
                </main>
            </div>
        </AuthGuard>
    );
}

// Reusable card for displaying one dashboard statistic
function StatCard({ title, value }) {
    return (
        <div className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-gray-500">
                {title}
            </p>

            <p className="mt-3 text-3xl font-bold text-gray-900">
                {value}
            </p>
        </div>
    );
}