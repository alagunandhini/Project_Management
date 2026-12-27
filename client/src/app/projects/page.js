"use client";

import { useEffect, useState } from "react";

import api from "../services/api";
import { getApiErrorMessage } from "../services/errorHandler";

/* ---------- Small icon set (inline SVG, no packages) ---------- */

function Icon({ name, className = "h-4 w-4" }) {
    const common = {
        className,
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.8,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        viewBox: "0 0 24 24",
        "aria-hidden": true,
    };

    switch (name) {
        case "plus":
            return (
                <svg {...common}>
                    <path d="M12 5v14M5 12h14" />
                </svg>
            );
        case "search":
            return (
                <svg {...common}>
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" />
                </svg>
            );
        case "folder":
            return (
                <svg {...common}>
                    <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
                </svg>
            );
        case "edit":
            return (
                <svg {...common}>
                    <path d="m14 5 5 5M4 20l4.5-1 11-11a2.1 2.1 0 0 0-3-3l-11 11L4 20Z" />
                </svg>
            );
        case "trash":
            return (
                <svg {...common}>
                    <path d="M4 7h16M10 11v6M14 11v6M5.5 7l1 13h11l1-13M9 7V4h6v3" />
                </svg>
            );
        case "close":
            return (
                <svg {...common}>
                    <path d="m18 6-12 12M6 6l12 12" />
                </svg>
            );
        case "calendar":
            return (
                <svg {...common}>
                    <rect x="3" y="5" width="18" height="16" rx="3" />
                    <path d="M3 10h18M8 3v4M16 3v4" />
                </svg>
            );
        default:
            return null;
    }
}

/* ---------- Shared style helpers ---------- */

const inputClass =
    "w-full rounded-xl border border-[#E4D8EC] bg-[#FCFAFE] px-4 py-3 text-sm text-[#30203D] outline-none transition placeholder:text-[#A596B0] focus:border-[#A58ACB] focus:ring-2 focus:ring-[#EDE2F5]";

const STATUS_STYLES = {
    COMPLETED: { badge: "bg-[#E4F4E8] text-[#438154]", dot: "bg-[#5FA06F]" },
    IN_PROGRESS: { badge: "bg-[#FFE9DE] text-[#B76E4C]", dot: "bg-[#E6A68A]" },
    NOT_STARTED: { badge: "bg-[#EDE0F8] text-[#7954A1]", dot: "bg-[#A58ACB]" },
};

const getStatusStyle = (status) =>
    STATUS_STYLES[status] || STATUS_STYLES.NOT_STARTED;

/* ---------- Page ---------- */

export default function ProjectsPage() {
    const [projects, setProjects] = useState([]);

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        status: "NOT_STARTED",
        start_date: "",
        end_date: "",
    });

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [editingId, setEditingId] = useState(null);

    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    // Load projects from the backend
    const [reloadCount, setReloadCount] = useState(0);

// Call this after create / update / delete to refresh the list
const reloadProjects = () => {
    setLoading(true);
    setReloadCount((count) => count + 1);
};

// Load projects from the backend
useEffect(() => {
    let ignore = false;

    api
        .get("/projects", {
            params: {
                search: search || undefined,
                status: statusFilter || undefined,
            },
        })
        .then((response) => {
            if (ignore) return;
            setProjects(response.data);
            setError("");
        })
        .catch((error) => {
            if (ignore) return;
            setError(getApiErrorMessage(error, "Failed to load projects"));
        })
        .finally(() => {
            if (!ignore) setLoading(false);
        });

    return () => {
        ignore = true;
    };
}, [search, statusFilter, reloadCount]);

    // Update the form as the user types
    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // Open a fresh form when adding a project
    const handleAddProject = () => {
        resetForm();
        setError("");
        setShowForm(true);
    };

    // Create or update a project
    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        if (!formData.name.trim()) {
            setError("Project name is required");
            return;
        }

        if (
            formData.start_date &&
            formData.end_date &&
            new Date(formData.end_date) < new Date(formData.start_date)
        ) {
            setError("End date cannot be before start date");
            return;
        }

        try {
            setSaving(true);

            if (editingId) {
                await api.put(`/projects/${editingId}`, formData);
            } else {
                await api.post("/projects", formData);
            }

            // Close the form after saving
            resetForm();
            setShowForm(false);

            reloadProjects();;
        } catch (error) {
            setError(getApiErrorMessage(error, "Failed to save project"));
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
            end_date: project.end_date ? project.end_date.substring(0, 10) : "",
        });

        setError("");
        setShowForm(true);

        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    // Delete a project
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this project?"
        );

        if (!confirmed) return;

        try {
            setError("");
            await api.delete(`/projects/${id}`);
           reloadProjects();
        } catch (error) {
            setError(getApiErrorMessage(error, "Failed to delete project"));
        }
    };

    // Clear the form and exit edit mode
    const resetForm = () => {
        setEditingId(null);

        setFormData({
            name: "",
            description: "",
            status: "NOT_STARTED",
            start_date: "",
            end_date: "",
        });
    };

    const handleCancel = () => {
        resetForm();
        setShowForm(false);
        setError("");
    };

    const hasFilters = Boolean(search || statusFilter);

    return (
        <>
            <div className="min-h-screen bg-[#F8F3FC] text-[#332541]">
              

                {/* Page banner */}
                <header className="relative overflow-hidden border-b border-[#E6D9F0] bg-gradient-to-r from-[#E9DDF7] via-[#FFF0E6] to-[#F5E9FF]">
                    <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/70 blur-3xl" />

                    <div className="relative mx-auto flex max-w-7xl flex-col justify-between gap-5 px-5 py-8 sm:flex-row sm:items-center md:px-8 md:py-10">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-widest text-[#8A6FA3]">
                                Workspace
                            </p>

                            <h1 className="mt-2 text-3xl font-black tracking-tight text-[#30213F] sm:text-4xl">
                                Projects
                            </h1>

                            <p className="mt-2 max-w-xl text-base leading-7 text-[#74627F]">
                                Organize your work, one idea at a time.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={handleAddProject}
                            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#5B426F] px-5 py-2.5 text-sm font-bold text-white shadow-[0_3px_0_#3F2D4F] transition hover:-translate-y-0.5 hover:bg-[#49345C] active:translate-y-0 active:shadow-none"
                        >
                            <Icon name="plus" />
                            Add project
                        </button>
                    </div>
                </header>

                <main className="mx-auto max-w-7xl px-5 py-8 md:px-8 md:py-10">
                    {/* Error message */}
                    {error && (
                        <div
                            role="alert"
                            className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700"
                        >
                            {error}
                        </div>
                    )}

                    {/* Add/Edit project popup */}
                    {showForm && (
                        <div
                            className="fixed inset-0 z-50 flex items-center justify-center bg-[#21152D]/60 p-4 backdrop-blur-sm"
                            onClick={handleCancel}
                        >
                            <div
                                className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#E6DCEC] bg-white shadow-2xl"
                                onClick={(event) => event.stopPropagation()}
                            >
                                {/* Popup heading */}
                                <div className="flex items-center justify-between border-b border-[#EEE7F3] bg-[#FAF7FC] px-6 py-5">
                                    <div>
                                        <h2 className="text-lg font-bold text-[#2E1F3C]">
                                            {editingId
                                                ? "Edit project"
                                                : "New project"}
                                        </h2>
                                        <p className="mt-0.5 text-sm text-[#877792]">
                                            {editingId
                                                ? "Update the details below."
                                                : "Fill in the details to get started."}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleCancel}
                                        disabled={saving}
                                        className="rounded-lg p-2 text-[#82738F] transition hover:bg-[#EEE5F5] hover:text-[#6D4B8D] disabled:opacity-50"
                                        aria-label="Close popup"
                                    >
                                        <Icon name="close" className="h-5 w-5" />
                                    </button>
                                </div>

                                {/* Form fields */}
                                <form
                                    onSubmit={handleSubmit}
                                    className="max-h-[75vh] space-y-5 overflow-y-auto p-6"
                                >
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-[#493755]">
                                            Project name{" "}
                                            <span className="text-[#B64E5D]">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            placeholder="Enter project name"
                                            required
                                            className={inputClass}
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-[#493755]">
                                            Description
                                        </label>
                                        <textarea
                                            name="description"
                                            value={formData.description}
                                            onChange={handleChange}
                                            placeholder="Describe your project..."
                                            rows="3"
                                            className={inputClass}
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-[#493755]">
                                            Status
                                        </label>
                                        <select
                                            name="status"
                                            value={formData.status}
                                            onChange={handleChange}
                                            className={inputClass}
                                        >
                                            <option value="NOT_STARTED">Not started</option>
                                            <option value="IN_PROGRESS">In progress</option>
                                            <option value="COMPLETED">Completed</option>
                                        </select>
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div>
                                            <label className="mb-2 block text-sm font-semibold text-[#493755]">
                                                Start date
                                            </label>
                                            <input
                                                type="date"
                                                name="start_date"
                                                value={formData.start_date}
                                                onChange={handleChange}
                                                className={inputClass}
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-semibold text-[#493755]">
                                                End date
                                            </label>
                                            <input
                                                type="date"
                                                name="end_date"
                                                value={formData.end_date}
                                                onChange={handleChange}
                                                min={formData.start_date || undefined}
                                                className={inputClass}
                                            />
                                        </div>
                                    </div>

                                    {/* Form actions */}
                                    <div className="flex justify-end gap-3 border-t border-[#EEE7F3] pt-5">
                                        <button
                                            type="button"
                                            onClick={handleCancel}
                                            disabled={saving}
                                            className="rounded-full border border-[#D6C4E5] bg-white px-5 py-2.5 text-sm font-bold text-[#644C78] transition hover:bg-[#F8F3FC] disabled:opacity-50"
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            type="submit"
                                            disabled={saving}
                                            className="rounded-full bg-[#5B426F] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#49345C] disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            {saving
                                                ? "Saving..."
                                                : editingId
                                                ? "Update project"
                                                : "Create project"}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}

                    {/* Search and status filter */}
                    <div className="mb-8 grid gap-3 md:grid-cols-[1fr_220px]">
                        <div className="relative">
                            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#A596B0]">
                                <Icon name="search" className="h-4 w-4" />
                            </span>

                            <input
                                type="text"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search projects"
                                aria-label="Search projects"
                                className="w-full rounded-full border border-[#E1D3EE] bg-white py-3 pl-11 pr-4 text-sm text-[#30203D] shadow-sm outline-none transition placeholder:text-[#A596B0] focus:border-[#A58ACB] focus:ring-2 focus:ring-[#EDE2F5]"
                            />
                        </div>

                        <select
                            value={statusFilter}
                            onChange={(event) => setStatusFilter(event.target.value)}
                            aria-label="Filter by status"
                            className="rounded-full border border-[#E1D3EE] bg-white px-4 py-3 text-sm font-medium text-[#493755] shadow-sm outline-none transition focus:border-[#A58ACB] focus:ring-2 focus:ring-[#EDE2F5]"
                        >
                            <option value="">All statuses</option>
                            <option value="NOT_STARTED">Not started</option>
                            <option value="IN_PROGRESS">In progress</option>
                            <option value="COMPLETED">Completed</option>
                        </select>
                    </div>

                    {/* List heading */}
                    <div className="mb-5 flex items-center justify-between">
                        <h2 className="text-xl font-extrabold text-[#2E1F3C]">
                            Your projects
                        </h2>

                        <span className="rounded-full bg-[#EDE2F5] px-3 py-1 text-sm font-semibold text-[#6D4B8D]">
                            {projects.length}{" "}
                            {projects.length === 1 ? "project" : "projects"}
                        </span>
                    </div>

                    {loading ? (
                        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                            {[0, 1, 2].map((i) => (
                                <div
                                    key={i}
                                    className="h-64 animate-pulse rounded-2xl bg-[#EEE6F4]"
                                />
                            ))}
                        </div>
                    ) : projects.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-[#D8C6E7] bg-white px-6 py-14 text-center">
                            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EDE0F8] text-[#7954A1]">
                                <Icon name="folder" className="h-7 w-7" />
                            </span>

                            <h3 className="mt-5 text-lg font-bold text-[#2E1F3C]">
                                {hasFilters ? "No matching projects" : "No projects yet"}
                            </h3>

                            <p className="mx-auto mt-2 max-w-md text-sm text-[#877792]">
                                {hasFilters
                                    ? "Try a different search or clear the status filter."
                                    : "Create your first project to start organizing your work."}
                            </p>

                            {!hasFilters && (
                                <button
                                    type="button"
                                    onClick={handleAddProject}
                                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#5B426F] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#49345C]"
                                >
                                    <Icon name="plus" />
                                    Create your first project
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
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
        </>
    );
}

/* ---------- Project card ---------- */

function ProjectCard({ project, onEdit, onDelete }) {
    const formatDate = (date) => {
        if (!date) return "Not set";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return String(date).substring(0, 10);
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            timeZone: "UTC",
        });
    };

    const status = project.status || "NOT_STARTED";
    const style = getStatusStyle(status);

    return (
        <div className="flex h-full flex-col rounded-2xl border border-[#E8DDF0] bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#D6C4E5] hover:shadow-md">
            {/* Name and icon */}
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <h3 className="break-words text-lg font-bold text-[#2E1F3C]">
                        {project.name}
                    </h3>

                    <p className="mt-2 min-h-[40px] whitespace-pre-wrap break-words text-sm leading-5 text-[#877792]">
                        {project.description || "No description provided."}
                    </p>
                </div>

                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EDE0F8] text-[#7954A1]">
                    <Icon name="folder" className="h-5 w-5" />
                </span>
            </div>

            {/* Status badge */}
            <div className="mt-4">
                <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold capitalize ${style.badge}`}
                >
                    <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                    {status.replaceAll("_", " ").toLowerCase()}
                </span>
            </div>

            {/* Dates */}
            <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-[#FAF6FD] p-3.5">
                <div>
                    <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#987DAA]">
                        <Icon name="calendar" className="h-3 w-3" />
                        Start
                    </p>
                    <p className="mt-1 break-words text-sm font-semibold text-[#40334C]">
                        {formatDate(project.start_date)}
                    </p>
                </div>

                <div>
                    <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#987DAA]">
                        <Icon name="calendar" className="h-3 w-3" />
                        End
                    </p>
                    <p className="mt-1 break-words text-sm font-semibold text-[#40334C]">
                        {formatDate(project.end_date)}
                    </p>
                </div>
            </div>

            {/* Actions */}
            <div className="mt-auto flex gap-3 pt-5">
                <button
                    type="button"
                    onClick={() => onEdit(project)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-full border border-[#D6C4E5] px-3 py-2.5 text-sm font-bold text-[#644C78] transition hover:bg-[#F5EFFA]"
                >
                    <Icon name="edit" />
                    Edit
                </button>

                <button
                    type="button"
                    onClick={() => onDelete(project.id)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#FBECEE] px-3 py-2.5 text-sm font-bold text-[#B64E5D] transition hover:bg-[#F7DDE1]"
                >
                    <Icon name="trash" />
                    Delete
                </button>
            </div>
        </div>
    );
}