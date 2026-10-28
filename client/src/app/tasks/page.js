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
        case "list":
            return (
                <svg {...common}>
                    <path d="M9 6h11M9 12h11M9 18h11" />
                    <path d="M4 6h.01M4 12h.01M4 18h.01" />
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
        case "check":
            return (
                <svg {...common}>
                    <circle cx="12" cy="12" r="9" />
                    <path d="m8.5 12.5 2.5 2.5 4.5-5" />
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

const labelClass = "mb-2 block text-sm font-semibold text-[#493755]";

const STATUS_STYLES = {
    PENDING: { badge: "bg-[#EDE0F8] text-[#7954A1]", dot: "bg-[#A58ACB]" },
    IN_PROGRESS: { badge: "bg-[#FFE9DE] text-[#B76E4C]", dot: "bg-[#E6A68A]" },
    COMPLETED: { badge: "bg-[#E4F4E8] text-[#438154]", dot: "bg-[#5FA06F]" },
};

const PRIORITY_STYLES = {
    LOW: { badge: "bg-[#E5F0FF] text-[#4775A9]", dot: "bg-[#6C9AD1]" },
    MEDIUM: { badge: "bg-[#FFF0D8] text-[#A77B32]", dot: "bg-[#E3B558]" },
    HIGH: { badge: "bg-[#FBECEE] text-[#B64E5D]", dot: "bg-[#D9707E]" },
};

/* ---------- Page ---------- */

export default function TasksPage() {
    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);

    const [formData, setFormData] = useState({
        project_id: "",
        name: "",
        description: "",
        priority: "MEDIUM",
        status: "PENDING",
        due_date: "",
    });

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [priorityFilter, setPriorityFilter] = useState("");

    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

  const [reloadCount, setReloadCount] = useState(0);

// Call this after create / update / delete / complete to refresh the list
const reloadTasks = () => {
    setError("");
    setLoading(true);
    setReloadCount((count) => count + 1);
};

// Get projects for the project dropdown (runs once)
useEffect(() => {
    let ignore = false;

    api
        .get("/projects")
        .then((response) => {
            if (!ignore) setProjects(response.data);
        })
        .catch((error) => {
            if (!ignore) {
                setError(getApiErrorMessage(error, "Failed to load projects"));
            }
        });

    return () => {
        ignore = true;
    };
}, []);

// Get tasks using the selected filters
useEffect(() => {
    let ignore = false;

    api
        .get("/tasks", {
            params: {
                search: search || undefined,
                status: statusFilter || undefined,
                priority: priorityFilter || undefined,
            },
        })
        .then((response) => {
            if (!ignore) setTasks(response.data);
        })
        .catch((error) => {
            if (!ignore) {
                setError(getApiErrorMessage(error, "Failed to load tasks"));
            }
        })
        .finally(() => {
            if (!ignore) setLoading(false);
        });

    return () => {
        ignore = true;
    };
}, [search, statusFilter, priorityFilter, reloadCount]);

    // Update form fields
    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // Open a fresh form to add a task
    const handleAddTask = () => {
        resetForm();
        setError("");
        setShowForm(true);
    };

    // Close the popup
    const handleCancel = () => {
        resetForm();
        setShowForm(false);
        setError("");
    };

    // Create or update a task
    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        if (!formData.project_id) {
            setError("Please select a project");
            return;
        }

        if (!formData.name.trim()) {
            setError("Task name is required");
            return;
        }

        try {
            setSaving(true);

            const data = {
                ...formData,
                name: formData.name.trim(),
                project_id: Number(formData.project_id),
            };

            if (editingId) {
                await api.put(`/tasks/${editingId}`, data);
            } else {
                await api.post("/tasks", data);
            }

            resetForm();
            setShowForm(false);

            reloadTasks();
        } catch (error) {
            setError(getApiErrorMessage(error, "Failed to save task"));
        } finally {
            setSaving(false);
        }
    };

    // Fill the form with the selected task
    const handleEdit = (task) => {
        setEditingId(task.id);

        setFormData({
            project_id: String(task.project_id),
            name: task.name || "",
            description: task.description || "",
            priority: task.priority || "MEDIUM",
            status: task.status || "PENDING",
            due_date: task.due_date ? task.due_date.substring(0, 10) : "",
        });

        setError("");
        setShowForm(true);
    };

    // Delete a task
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmed) return;

        try {
            setError("");
            await api.delete(`/tasks/${id}`);
         reloadTasks();
        } catch (error) {
            setError(getApiErrorMessage(error, "Failed to delete task"));
        }
    };

    // Mark a task as completed
    const handleComplete = async (task) => {
        try {
            setError("");

            await api.put(`/tasks/${task.id}`, {
                project_id: task.project_id,
                name: task.name,
                description: task.description || "",
                priority: task.priority,
                status: "COMPLETED",
                due_date: task.due_date ? task.due_date.substring(0, 10) : "",
            });
reloadTasks();
        } catch (error) {
            setError(getApiErrorMessage(error, "Failed to complete task"));
        }
    };

    // Clear the form
    const resetForm = () => {
        setEditingId(null);

        setFormData({
            project_id: "",
            name: "",
            description: "",
            priority: "MEDIUM",
            status: "PENDING",
            due_date: "",
        });
    };

    // Find project name using project ID
    const getProjectName = (projectId) => {
        const project = projects.find(
            (item) => Number(item.id) === Number(projectId)
        );

        return project ? project.name : `Project #${projectId}`;
    };

    const hasFilters = Boolean(search || statusFilter || priorityFilter);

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
                                Tasks
                            </h1>

                            <p className="mt-2 max-w-xl text-base leading-7 text-[#74627F]">
                                Make progress, one task at a time.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={handleAddTask}
                            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#5B426F] px-5 py-2.5 text-sm font-bold text-white shadow-[0_3px_0_#3F2D4F] transition hover:-translate-y-0.5 hover:bg-[#49345C] active:translate-y-0 active:shadow-none"
                        >
                            <Icon name="plus" />
                            Add task
                        </button>
                    </div>
                </header>

                <main className="mx-auto max-w-7xl px-5 py-8 md:px-8 md:py-10">
                    {/* Error message */}
                    {error && (
                        <div
                            role="alert"
                            className="mb-6 flex items-start justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700"
                        >
                            <p>{error}</p>

                            <button
                                type="button"
                                onClick={() => setError("")}
                                className="shrink-0 rounded-md p-0.5 transition hover:bg-red-100"
                                aria-label="Dismiss error"
                            >
                                <Icon name="close" />
                            </button>
                        </div>
                    )}

                    {/* Add/Edit task popup */}
                    {showForm && (
                        <div
                            className="fixed inset-0 z-50 flex items-center justify-center bg-[#21152D]/60 p-4 backdrop-blur-sm"
                            onClick={handleCancel}
                        >
                            <div
                                role="dialog"
                                aria-modal="true"
                                aria-labelledby="task-form-title"
                                className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#E6DCEC] bg-white shadow-2xl"
                                onClick={(event) => event.stopPropagation()}
                            >
                                {/* Popup heading */}
                                <div className="flex items-center justify-between border-b border-[#EEE7F3] bg-[#FAF7FC] px-6 py-5">
                                    <div>
                                        <h2
                                            id="task-form-title"
                                            className="text-lg font-bold text-[#2E1F3C]"
                                        >
                                            {editingId ? "Edit task" : "New task"}
                                        </h2>

                                        <p className="mt-0.5 text-sm text-[#877792]">
                                            {editingId
                                                ? "Update the details below."
                                                : "Plan your next step."}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleCancel}
                                        disabled={saving}
                                        aria-label="Close popup"
                                        className="rounded-lg p-2 text-[#82738F] transition hover:bg-[#EEE5F5] hover:text-[#6D4B8D] disabled:opacity-50"
                                    >
                                        <Icon name="close" className="h-5 w-5" />
                                    </button>
                                </div>

                                {/* Task form */}
                                <form
                                    onSubmit={handleSubmit}
                                    className="max-h-[75vh] space-y-5 overflow-y-auto p-6"
                                >
                                    <div>
                                        <label className={labelClass}>
                                            Project{" "}
                                            <span className="text-[#B64E5D]">*</span>
                                        </label>

                                        <select
                                            name="project_id"
                                            value={formData.project_id}
                                            onChange={handleChange}
                                            required
                                            className={inputClass}
                                        >
                                            <option value="">Select project</option>

                                            {projects.map((project) => (
                                                <option
                                                    key={project.id}
                                                    value={project.id}
                                                >
                                                    {project.name}
                                                </option>
                                            ))}
                                        </select>

                                        {projects.length === 0 && (
                                            <p className="mt-2 text-xs text-[#877792]">
                                                Create a project first to assign a task.
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className={labelClass}>
                                            Task name{" "}
                                            <span className="text-[#B64E5D]">*</span>
                                        </label>

                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            placeholder="Enter task name"
                                            required
                                            className={inputClass}
                                        />
                                    </div>

                                    <div>
                                        <label className={labelClass}>
                                            Description
                                        </label>

                                        <textarea
                                            name="description"
                                            value={formData.description}
                                            onChange={handleChange}
                                            placeholder="Describe this task..."
                                            rows="3"
                                            className={inputClass}
                                        />
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div>
                                            <label className={labelClass}>
                                                Priority
                                            </label>

                                            <select
                                                name="priority"
                                                value={formData.priority}
                                                onChange={handleChange}
                                                className={inputClass}
                                            >
                                                <option value="LOW">Low</option>
                                                <option value="MEDIUM">Medium</option>
                                                <option value="HIGH">High</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className={labelClass}>
                                                Status
                                            </label>

                                            <select
                                                name="status"
                                                value={formData.status}
                                                onChange={handleChange}
                                                className={inputClass}
                                            >
                                                <option value="PENDING">Pending</option>
                                                <option value="IN_PROGRESS">
                                                    In progress
                                                </option>
                                                <option value="COMPLETED">Completed</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div>
                                        <label className={labelClass}>Due date</label>

                                        <input
                                            type="date"
                                            name="due_date"
                                            value={formData.due_date}
                                            onChange={handleChange}
                                            className={inputClass}
                                        />
                                    </div>

                                    {/* Form buttons */}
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
                                            disabled={saving || projects.length === 0}
                                            className="rounded-full bg-[#5B426F] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#49345C] disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            {saving
                                                ? "Saving..."
                                                : editingId
                                                ? "Update task"
                                                : "Create task"}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}

                    {/* Search and filters */}
                    <div className="mb-8 grid gap-3 md:grid-cols-[1fr_200px_200px]">
                        <div className="relative">
                            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#A596B0]">
                                <Icon name="search" />
                            </span>

                            <input
                                type="text"
                                placeholder="Search tasks"
                                aria-label="Search tasks"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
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
                            <option value="PENDING">Pending</option>
                            <option value="IN_PROGRESS">In progress</option>
                            <option value="COMPLETED">Completed</option>
                        </select>

                        <select
                            value={priorityFilter}
                            onChange={(event) => setPriorityFilter(event.target.value)}
                            aria-label="Filter by priority"
                            className="rounded-full border border-[#E1D3EE] bg-white px-4 py-3 text-sm font-medium text-[#493755] shadow-sm outline-none transition focus:border-[#A58ACB] focus:ring-2 focus:ring-[#EDE2F5]"
                        >
                            <option value="">All priorities</option>
                            <option value="LOW">Low</option>
                            <option value="MEDIUM">Medium</option>
                            <option value="HIGH">High</option>
                        </select>
                    </div>

                    {/* List heading */}
                    <div className="mb-5 flex items-center justify-between">
                        <h2 className="text-xl font-extrabold text-[#2E1F3C]">
                            Your tasks
                        </h2>

                        <span className="rounded-full bg-[#EDE2F5] px-3 py-1 text-sm font-semibold text-[#6D4B8D]">
                            {tasks.length} {tasks.length === 1 ? "task" : "tasks"}
                        </span>
                    </div>

                    {/* Task list */}
                    {loading ? (
                        <div className="grid gap-5 md:grid-cols-2">
                            {[0, 1].map((i) => (
                                <div
                                    key={i}
                                    className="h-64 animate-pulse rounded-2xl bg-[#EEE6F4]"
                                />
                            ))}
                        </div>
                    ) : tasks.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-[#D8C6E7] bg-white px-6 py-14 text-center">
                            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E5F0FF] text-[#4775A9]">
                                <Icon name="list" className="h-7 w-7" />
                            </span>

                            <h3 className="mt-5 text-lg font-bold text-[#2E1F3C]">
                                {hasFilters ? "No matching tasks" : "No tasks yet"}
                            </h3>

                            <p className="mx-auto mt-2 max-w-md text-sm text-[#877792]">
                                {hasFilters
                                    ? "Try a different search or clear the filters."
                                    : "Add a task to start organizing your work."}
                            </p>

                            {!hasFilters && (
                                <button
                                    type="button"
                                    onClick={handleAddTask}
                                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#5B426F] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#49345C]"
                                >
                                    <Icon name="plus" />
                                    Add your first task
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="grid gap-5 md:grid-cols-2">
                            {tasks.map((task) => (
                                <TaskCard
                                    key={task.id}
                                    task={task}
                                    projectName={getProjectName(task.project_id)}
                                    onEdit={handleEdit}
                                    onDelete={handleDelete}
                                    onComplete={handleComplete}
                                />
                            ))}
                        </div>
                    )}
                </main>
            </div>
        </>
    );
}

/* ---------- Task card ---------- */

function TaskCard({ task, projectName, onEdit, onDelete, onComplete }) {
    const formatDate = (date) => {
        if (!date) return "No due date";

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

    const status = task.status || "PENDING";
    const priority = task.priority || "MEDIUM";

    const statusStyle = STATUS_STYLES[status] || STATUS_STYLES.PENDING;
    const priorityStyle = PRIORITY_STYLES[priority] || PRIORITY_STYLES.MEDIUM;

    return (
        <div className="flex h-full flex-col rounded-2xl border border-[#E8DDF0] bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#D6C4E5] hover:shadow-md">
            {/* Title and priority */}
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <h3 className="break-words text-lg font-bold text-[#2E1F3C]">
                        {task.name}
                    </h3>

                    <p className="mt-1.5 flex items-center gap-1.5 text-sm text-[#877792]">
                        <Icon name="folder" className="h-3.5 w-3.5 shrink-0" />
                        <span className="break-words">{projectName}</span>
                    </p>
                </div>

                <span
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold capitalize ${priorityStyle.badge}`}
                >
                    <span className={`h-1.5 w-1.5 rounded-full ${priorityStyle.dot}`} />
                    {priority.toLowerCase()}
                </span>
            </div>

            {/* Description */}
            <p className="mt-4 min-h-10 whitespace-pre-wrap break-words text-sm leading-5 text-[#877792]">
                {task.description || "No description provided."}
            </p>

            {/* Status and due date */}
            <div className="mt-4 space-y-3 rounded-xl bg-[#FAF6FD] p-3.5">
                <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#987DAA]">
                        Status
                    </span>

                    <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold capitalize ${statusStyle.badge}`}
                    >
                        <span className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`} />
                        {status.replaceAll("_", " ").toLowerCase()}
                    </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#987DAA]">
                        <Icon name="calendar" className="h-3 w-3" />
                        Due
                    </span>

                    <span className="text-right text-sm font-semibold text-[#40334C]">
                        {formatDate(task.due_date)}
                    </span>
                </div>
            </div>

            {/* Actions */}
            <div className="mt-auto flex flex-wrap gap-2 pt-5">
                <button
                    type="button"
                    onClick={() => onEdit(task)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-full border border-[#D6C4E5] px-3 py-2.5 text-sm font-bold text-[#644C78] transition hover:bg-[#F5EFFA]"
                >
                    <Icon name="edit" />
                    Edit
                </button>

                {status !== "COMPLETED" && (
                    <button
                        type="button"
                        onClick={() => onComplete(task)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#E4F4E8] px-3 py-2.5 text-sm font-bold text-[#2F7A47] transition hover:bg-[#D3EEDC]"
                    >
                        <Icon name="check" />
                        Complete
                    </button>
                )}

                <button
                    type="button"
                    onClick={() => onDelete(task.id)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#FBECEE] px-3 py-2.5 text-sm font-bold text-[#B64E5D] transition hover:bg-[#F7DDE1]"
                >
                    <Icon name="trash" />
                    Delete
                </button>
            </div>
        </div>
    );
}