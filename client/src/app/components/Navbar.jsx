"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import api from "../services/api";

export default function Navbar() {
    const router = useRouter();
    const pathname = usePathname();

    const [menuOpen, setMenuOpen] = useState(false);

   const handleLogout = async () => {
    try {
        // Tell the backend that the user is logging out
        await api.post("/auth/logout");
    } catch (error) {
        // Even if the backend request fails, clear local login data
        console.error("Logout request failed");
    } finally {
        // Remove login information from the browser
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        // Send the user back to login
        router.replace("/login");
    }
};

    const isActive = (path) => pathname === path;

    const closeMenu = () => {
        setMenuOpen(false);
    };

    return (
        <nav className="border-b bg-white">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

                <div className="flex h-16 items-center justify-between">

                    {/* Application name */}
                    <Link
                        href="/dashboard"
                        onClick={closeMenu}
                        className="text-xl font-bold text-gray-900"
                    >
                        Project Manager
                    </Link>

                    {/* Desktop navigation */}
                    <div className="hidden items-center gap-2 md:flex">

                        <NavLink
                            href="/dashboard"
                            active={isActive("/dashboard")}
                        >
                            Dashboard
                        </NavLink>

                        <NavLink
                            href="/projects"
                            active={isActive("/projects")}
                        >
                            Projects
                        </NavLink>

                        <NavLink
                            href="/tasks"
                            active={isActive("/tasks")}
                        >
                            Tasks
                        </NavLink>

                        <button
                            onClick={handleLogout}
                            className="rounded-md bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700"
                        >
                            Logout
                        </button>
                    </div>

                    {/* Mobile menu button */}
                    <button
                        onClick={() => setMenuOpen(!menuOpen)}
                        className="rounded-md p-2 text-gray-700 hover:bg-gray-100 md:hidden"
                        aria-label="Toggle navigation menu"
                    >
                        {menuOpen ? "✕" : "☰"}
                    </button>
                </div>

                {/* Mobile navigation */}
                {menuOpen && (
                    <div className="border-t py-3 md:hidden">

                        <div className="flex flex-col gap-1">

                            <MobileNavLink
                                href="/dashboard"
                                active={isActive("/dashboard")}
                                onClick={closeMenu}
                            >
                                Dashboard
                            </MobileNavLink>

                            <MobileNavLink
                                href="/projects"
                                active={isActive("/projects")}
                                onClick={closeMenu}
                            >
                                Projects
                            </MobileNavLink>

                            <MobileNavLink
                                href="/tasks"
                                active={isActive("/tasks")}
                                onClick={closeMenu}
                            >
                                Tasks
                            </MobileNavLink>

                            <button
                                onClick={handleLogout}
                                className="mt-2 rounded-md bg-red-600 px-3 py-2 text-left text-sm font-medium text-white hover:bg-red-700"
                            >
                                Logout
                            </button>

                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
}


// Desktop navigation link
function NavLink({ href, active, children }) {
    return (
        <Link
            href={href}
            className={`rounded-md px-3 py-2 text-sm font-medium ${
                active
                    ? "bg-blue-600 text-white"
                    : "text-gray-600 hover:bg-gray-100"
            }`}
        >
            {children}
        </Link>
    );
}


// Mobile navigation link
function MobileNavLink({
    href,
    active,
    onClick,
    children
}) {
    return (
        <Link
            href={href}
            onClick={onClick}
            className={`rounded-md px-3 py-2 text-sm font-medium ${
                active
                    ? "bg-blue-600 text-white"
                    : "text-gray-700 hover:bg-gray-100"
            }`}
        >
            {children}
        </Link>
    );
}