"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import AuthGuard from "../components/AuthGuard";
import Navbar from "../components/Navbar";
import api from "../services/api";
import { getApiErrorMessage } from "../services/errorHandler";

export default function TasksPage() {
    const router = useRouter();

    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);

    const [formData, setFormData] = useState({
        project_id: "",
        name: "",
        description: "",
        priority: "MEDIUM",
        status: "PENDING",
        due_date: ""
    });

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [priorityFilter, setPriorityFilter] = useState("");

    const [editingId, setEditingId] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    // Get projects for the project dropdown
    const fetchProjects = async () => {
        try {
            const response = await api.get("/projects");
            setProjects(response.data);
        } catch (error) {
            setError(
                error.response?.data?.message || "Failed to load projects"
            );
        }
    };

    // Get tasks using the selected filters
    const fetchTasks = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/tasks", {
                params: {
                    search: search || undefined,
                    status: statusFilter || undefined,
                    priority: priorityFilter || undefined
                }
            });

            setTasks(response.data);
        } catch (error) {
            setError(
                error.response?.data?.message || "Failed to load tasks"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, []);

    useEffect(() => {
        fetchTasks();
    }, [search, statusFilter, priorityFilter]);

    // Update form fields
    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Create or update a task
   const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    // A task must belong to a project
    if (!formData.project_id) {
        setError("Please select a project");
        return;
    }

    // Task name cannot be empty
    if (!formData.name.trim()) {
        setError("Task name is required");
        return;
    }

    try {
        setSaving(true);

        const data = {
            ...formData,
            project_id: Number(formData.project_id)
        };

        if (editingId) {
            await api.put(
                `/tasks/${editingId}`,
                data
            );
        } else {
            await api.post(
                "/tasks",
                data
            );
        }

        resetForm();
        fetchTasks();
    } catch (error) {
        setError(
            getApiErrorMessage(
                error,
                "Failed to save task"
            )
        );
    } finally {
        setSaving(false);
    }
};

    // Fill the form with the selected task
    const handleEdit = (task) => {
        setEditingId(task.id);

        setFormData({
            project_id: String(task.project_id),
            name: task.name,
            description: task.description || "",
            priority: task.priority,
            status: task.status,
            due_date: task.due_date
                ? task.due_date.substring(0, 10)
                : ""
        });

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    // Delete a task
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmed) {
            return;
        }

        try {
            setError("");

            await api.delete(`/tasks/${id}`);

            fetchTasks();
        } catch (error) {
    setError(
        getApiErrorMessage(
            error,
            "Failed to delete task"
        )
    );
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
                due_date: task.due_date
                    ? task.due_date.substring(0, 10)
                    : ""
            });

            fetchTasks();
        } catch (error) {
    setError(
        getApiErrorMessage(
            error,
            "Failed to complete task"
        )
    );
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
            due_date: ""
        });
    };

    // Find project name using project ID
    const getProjectName = (projectId) => {
        const project = projects.find(
            (item) => item.id === projectId
        );

        return project ? project.name : `Project #${projectId}`;
    };

    return (
        <AuthGuard>
            <Navbar />

            <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-6xl">

                    {/* Page heading */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900">
                            Tasks
                        </h1>

                        <p className="mt-1 text-gray-600">
                            Create and manage your project tasks.
                        </p>
                    </div>

                    {/* Error message */}
                    {error && (
                        <div className="mb-6 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    {/* Create / Edit form */}
                    <section className="mb-8 rounded-lg bg-white p-6 shadow-sm">
                        <div className="mb-5 flex items-center justify-between">
                            <h2 className="text-xl font-semibold text-gray-900">
                                {editingId
                                    ? "Edit Task"
                                    : "Create Task"}
                            </h2>

                            {editingId && (
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    className="text-sm text-gray-500 hover:text-gray-800"
                                >
                                    Cancel
                                </button>
                            )}
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="grid gap-5 md:grid-cols-2"
                        >
                            {/* Project */}
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    Project
                                </label>

                                <select
                                    name="project_id"
                                    value={formData.project_id}
                                    onChange={handleChange}
                                    className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                                >
                                    <option value="">
                                        Select project
                                    </option>

                                    {projects.map((project) => (
                                        <option
                                            key={project.id}
                                            value={project.id}
                                        >
                                            {project.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Task name */}
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    Task Name
                                </label>

                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Enter task name"
                                    className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                                />
                            </div>

                            {/* Description */}
                            <div className="md:col-span-2">
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    Description
                                </label>

                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Enter task description"
                                    rows="3"
                                    className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                                />
                            </div>

                            {/* Priority */}
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    Priority
                                </label>

                                <select
                                    name="priority"
                                    value={formData.priority}
                                    onChange={handleChange}
                                    className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                                >
                                    <option value="LOW">Low</option>
                                    <option value="MEDIUM">Medium</option>
                                    <option value="HIGH">High</option>
                                </select>
                            </div>

                            {/* Status */}
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    Status
                                </label>

                                <select
                                    name="status"
                                    value={formData.status}
                                    onChange={handleChange}
                                    className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                                >
                                    <option value="PENDING">
                                        Pending
                                    </option>
                                    <option value="IN_PROGRESS">
                                        In Progress
                                    </option>
                                    <option value="COMPLETED">
                                        Completed
                                    </option>
                                </select>
                            </div>

                            {/* Due date */}
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    Due Date
                                </label>

                                <input
                                    type="date"
                                    name="due_date"
                                    value={formData.due_date}
                                    onChange={handleChange}
                                    className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                                />
                            </div>

                            {/* Submit */}
                            <div className="flex items-end">
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="w-full rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingId
                                        ? "Update Task"
                                        : "Create Task"}
                                </button>
                            </div>
                        </form>
                    </section>

                    {/* Search and filters */}
                    <section className="mb-6 rounded-lg bg-white p-5 shadow-sm">
                        <div className="grid gap-4 md:grid-cols-3">

                            {/* Search */}
                            <input
                                type="text"
                                placeholder="Search tasks..."
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                className="rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                            />

                            {/* Status filter */}
                            <select
                                value={statusFilter}
                                onChange={(event) =>
                                    setStatusFilter(event.target.value)
                                }
                                className="rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                            >
                                <option value="">
                                    All Statuses
                                </option>
                                <option value="PENDING">
                                    Pending
                                </option>
                                <option value="IN_PROGRESS">
                                    In Progress
                                </option>
                                <option value="COMPLETED">
                                    Completed
                                </option>
                            </select>

                            {/* Priority filter */}
                            <select
                                value={priorityFilter}
                                onChange={(event) =>
                                    setPriorityFilter(event.target.value)
                                }
                                className="rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
                            >
                                <option value="">
                                    All Priorities
                                </option>
                                <option value="LOW">Low</option>
                                <option value="MEDIUM">Medium</option>
                                <option value="HIGH">High</option>
                            </select>
                        </div>
                    </section>

                    {/* Task list */}
                    {loading ? (
                        <div className="rounded-lg bg-white p-8 text-center">
                            <p className="text-gray-500">
                                Loading tasks...
                            </p>
                        </div>
                    ) : tasks.length === 0 ? (
                        <div className="rounded-lg bg-white p-8 text-center">
                            <p className="text-gray-500">
                                No tasks found.
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-5 md:grid-cols-2">
                            {tasks.map((task) => (
                                <TaskCard
                                    key={task.id}
                                    task={task}
                                    projectName={getProjectName(
                                        task.project_id
                                    )}
                                    onEdit={handleEdit}
                                    onDelete={handleDelete}
                                    onComplete={handleComplete}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </main>
        </AuthGuard>
    );
}


// Reusable task card
function TaskCard({
    task,
    projectName,
    onEdit,
    onDelete,
    onComplete
}) {
    const formatStatus = (status) => {
        return status.replace("_", " ");
    };

    return (
        <div className="rounded-lg bg-white p-5 shadow-sm">

            <div className="mb-3 flex items-start justify-between gap-4">
                <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                        {task.name}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                        {projectName}
                    </p>
                </div>

                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium">
                    {task.priority}
                </span>
            </div>

            <p className="mb-4 text-sm text-gray-600">
                {task.description || "No description"}
            </p>

            <div className="mb-4 space-y-1 text-sm">
                <p>
                    <span className="font-medium">Status:</span>{" "}
                    {formatStatus(task.status)}
                </p>

                <p>
                    <span className="font-medium">Due Date:</span>{" "}
                    {task.due_date
                        ? task.due_date.substring(0, 10)
                        : "No due date"}
                </p>
            </div>

            <div className="flex flex-wrap gap-2">
                <button
                    onClick={() => onEdit(task)}
                    className="rounded-md border border-gray-300 px-3 py-2 text-sm hover:bg-gray-50"
                >
                    Edit
                </button>

                {task.status !== "COMPLETED" && (
                    <button
                        onClick={() => onComplete(task)}
                        className="rounded-md bg-green-600 px-3 py-2 text-sm text-white hover:bg-green-700"
                    >
                        Complete
                    </button>
                )}

                <button
                    onClick={() => onDelete(task.id)}
                    className="rounded-md bg-red-600 px-3 py-2 text-sm text-white hover:bg-red-700"
                >
                    Delete
                </button>
            </div>
        </div>
    );
}