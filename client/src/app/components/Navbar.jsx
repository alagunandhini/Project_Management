"use client";

import { useRouter } from "next/navigation";

export default function Navbar() {
    const router = useRouter();

    const handleLogout = () => {
        // Remove login information from the browser
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        // Send the user back to login
        router.replace("/login");
    };

    return (
        <nav className="flex items-center justify-between border-b bg-white px-6 py-4">
            <h1 className="text-xl font-bold">
                Project Manager
            </h1>

            <button
                onClick={handleLogout}
                className="rounded-md bg-red-600 px-4 py-2 text-white hover:bg-red-700"
            >
                Logout
            </button>
        </nav>
    );
}