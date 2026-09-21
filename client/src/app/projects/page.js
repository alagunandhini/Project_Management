"use client";

import { useEffect, useState } from "react";

import AuthGuard from "../components/AuthGuard";
import Navbar from "../components/Navbar";
import api from "../services/api";
import { getApiErrorMessage } from "../services/errorHandler";

export default function ProjectsPage() {
    const [projects, setProjects] = useState([]);

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        status: "NOT_STARTED",
        start_date: "",
        end_date: ""
    });

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");

    const [editingId, setEditingId] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    // Load projects from the backend
    const fetchProjects = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/projects", {
                params: {
                    search: search || undefined,
                    status: statusFilter || undefined
                }
            });

            setProjects(response.data);
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to load projects"
            );
        } finally {
            setLoading(false);
        }
    };

    // Load projects when search or filter changes
    useEffect(() => {
        fetchProjects();
    }, [search, statusFilter]);

    // Update form fields
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // Create or update a project
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    // Validate project name
    if (!formData.name.trim()) {
        setError("Project name is required");
        return;
    }

    // Validate date range
    if (
        formData.start_date &&
        formData.end_date &&
        new Date(formData.end_date) <
            new Date(formData.start_date)
    ) {
        setError("End date cannot be before start date");
        return;
    }

    try {
        setSaving(true);

        if (editingId) {
            await api.put(
                `/projects/${editingId}`,
                formData
            );
        } else {
            await api.post(
                "/projects",
                formData
            );
        }

        resetForm();
        fetchProjects();
    } catch (error) {
        setError(
            getApiErrorMessage(
                error,
                "Failed to save project"
            )
        );
    } finally {
        setSaving(false);
    }
};
    // Fill the form with an existing project
    const handleEdit = (project) => {
        setEditingId(project.id);

        setFormData({
            name: project.name || "",
            description: project.description || "",
            status: project.status || "NOT_STARTED",
            start_date: project.start_date
                ? project.start_date.substring(0, 10)
                : "",
            end_date: project.end_date
                ? project.end_date.substring(0, 10)
                : ""
        });

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    // Delete a project
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this project?"
        );

        if (!confirmed) {
            return;
        }

        try {
            setError("");

            await api.delete(`/projects/${id}`);

            fetchProjects();
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to delete project"
            );
        }
    };

    // Clear the form and leave edit mode
    const resetForm = () => {
        setEditingId(null);

        setFormData({
            name: "",
            description: "",
            status: "NOT_STARTED",
            start_date: "",
            end_date: ""
        });
    };

    return (
        <AuthGuard>
            <div className="min-h-screen bg-gray-100">
                <Navbar />

                <main className="mx-auto max-w-7xl p-6 md:p-8">

                    {/* Page heading */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900">
                            Projects
                        </h1>

                        <p className="mt-1 text-gray-600">
                            Create and manage your projects
                        </p>
                    </div>

                    {/* Error message */}
                    {error && (
                        <div className="mb-6 rounded-md bg-red-100 p-4 text-red-700">
                            {error}
                        </div>
                    )}

                    {/* Project form */}
                    <div className="mb-8 rounded-xl bg-white p-6 shadow-sm">
                        <h2 className="mb-5 text-xl font-semibold">
                            {editingId
                                ? "Edit Project"
                                : "Create Project"}
                        </h2>

                        <form
                            onSubmit={handleSubmit}
                            className="grid gap-4 md:grid-cols-2"
                        >
                            <div className="md:col-span-2">
                                <label className="mb-1 block text-sm font-medium">
                                    Project Name
                                </label>

                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Enter project name"
                                    className="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className="mb-1 block text-sm font-medium">
                                    Description
                                </label>

                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Enter project description"
                                    rows="3"
                                    className="w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    Status
                                </label>

                                <select
                                    name="status"
                                    value={formData.status}
                                    onChange={handleChange}
                                    className="w-full rounded-md border px-3 py-2"
                                >
                                    <option value="NOT_STARTED">
                                        Not Started
                                    </option>

                                    <option value="IN_PROGRESS">
                                        In Progress
                                    </option>

                                    <option value="COMPLETED">
                                        Completed
                                    </option>
                                </select>
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    Start Date
                                </label>

                                <input
                                    type="date"
                                    name="start_date"
                                    value={formData.start_date}
                                    onChange={handleChange}
                                    className="w-full rounded-md border px-3 py-2"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    End Date
                                </label>

                                <input
                                    type="date"
                                    name="end_date"
                                    value={formData.end_date}
                                    onChange={handleChange}
                                    className="w-full rounded-md border px-3 py-2"
                                />
                            </div>

                            <div className="flex items-end gap-3">
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="rounded-md bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingId
                                            ? "Update Project"
                                            : "Create Project"}
                                </button>

                                {editingId && (
                                    <button
                                        type="button"
                                        onClick={resetForm}
                                        className="rounded-md border px-5 py-2.5 font-medium hover:bg-gray-50"
                                    >
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>

                    {/* Search and filter */}
                    <div className="mb-6 grid gap-4 md:grid-cols-2">
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search projects..."
                            className="rounded-md border bg-white px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                        />

                        <select
                            value={statusFilter}
                            onChange={(e) =>
                                setStatusFilter(e.target.value)
                            }
                            className="rounded-md border bg-white px-4 py-2.5"
                        >
                            <option value="">
                                All Statuses
                            </option>

                            <option value="NOT_STARTED">
                                Not Started
                            </option>

                            <option value="IN_PROGRESS">
                                In Progress
                            </option>

                            <option value="COMPLETED">
                                Completed
                            </option>
                        </select>
                    </div>

                    {/* Project list */}
                    {loading ? (
                        <div className="rounded-xl bg-white p-8 text-center shadow-sm">
                            <p className="text-gray-500">
                                Loading projects...
                            </p>
                        </div>
                    ) : projects.length === 0 ? (
                        <div className="rounded-xl bg-white p-8 text-center shadow-sm">
                            <p className="text-gray-500">
                                No projects found.
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-5 md:grid-cols-2">
                            {projects.map((project) => (
                                <ProjectCard
                                    key={project.id}
                                    project={project}
                                    onEdit={handleEdit}
                                    onDelete={handleDelete}
                                />
                            ))}
                        </div>
                    )}
                </main>
            </div>
        </AuthGuard>
    );
}

// Reusable project card
function ProjectCard({
    project,
    onEdit,
    onDelete
}) {
    return (
        <div className="rounded-xl bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h3 className="text-xl font-semibold text-gray-900">
                        {project.name}
                    </h3>

                    <p className="mt-2 text-sm text-gray-600">
                        {project.description || "No description"}
                    </p>
                </div>

                <span className="whitespace-nowrap rounded-full bg-gray-100 px-3 py-1 text-xs font-medium">
                    {project.status.replace("_", " ")}
                </span>
            </div>

            <div className="mt-5 space-y-1 text-sm text-gray-500">
                <p>
                    Start: {project.start_date || "Not set"}
                </p>

                <p>
                    End: {project.end_date || "Not set"}
                </p>
            </div>

            <div className="mt-5 flex gap-3">
                <button
                    onClick={() => onEdit(project)}
                    className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-gray-50"
                >
                    Edit
                </button>

                <button
                    onClick={() => onDelete(project.id)}
                    className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
                >
                    Delete
                </button>
            </div>
        </div>
    );
}