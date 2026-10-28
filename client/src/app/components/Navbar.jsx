"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import api from "../services/api";

const NAV_ITEMS = [
    { href: "/dashboard", label: "Dashboard", icon: "home" },
    { href: "/projects", label: "Projects", icon: "folder" },
    { href: "/tasks", label: "Tasks", icon: "list" },
    { href: "/assistant", label: "Assistant", icon: "sparkle" },
    { href: "/usage", label: "AI Usage", icon: "chart" },
];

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
        case "moon":
            return (
                <svg {...common}>
                    <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
                </svg>
            );
        case "home":
            return (
                <svg {...common}>
                    <path d="m3 11 9-7 9 7v8a2 2 0 0 1-2 2h-4v-6H9v6H5a2 2 0 0 1-2-2v-8Z" />
                </svg>
            );
        case "folder":
            return (
                <svg {...common}>
                    <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
                </svg>
            );
        case "list":
            return (
                <svg {...common}>
                    <path d="M9 6h11M9 12h11M9 18h11" />
                    <path d="M4 6h.01M4 12h.01M4 18h.01" />
                </svg>
            );
        case "chart":
            return (
                <svg {...common}>
                    <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
                </svg>
            );
        case "sparkle":
            return (
                <svg {...common}>
                    <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
                    <path d="M19 16v4M17 18h4" />
                </svg>
            );
        case "logout":
            return (
                <svg {...common}>
                    <path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3" />
                    <path d="M16 8l4 4-4 4M20 12H9" />
                </svg>
            );
        case "menu":
            return (
                <svg {...common} className="h-5 w-5">
                    <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
            );
        case "close":
            return (
                <svg {...common} className="h-5 w-5">
                    <path d="M6 6l12 12M18 6 6 18" />
                </svg>
            );
        default:
            return null;
    }
}

export default function Navbar() {
    const router = useRouter();
    const pathname = usePathname();
    const [menuOpen, setMenuOpen] = useState(false);

    const handleLogout = async () => {
        try {
            // Ask the backend to log out
            await api.post("/auth/logout");
        } catch (error) {
            console.error("Logout request failed");
        } finally {
            // Clear login data even if the request fails
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            router.replace("/login");
        }
    };

    // Also highlights the link on nested pages like /projects/12
    const isActive = (path) =>
        pathname === path || pathname?.startsWith(`${path}/`);

    const closeMenu = () => setMenuOpen(false);

    return (
        <nav className="sticky top-0 z-50 border-b border-[#4C385D] bg-[#21152D] shadow-lg">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex h-[72px] items-center justify-between">
                    {/* Brand */}
                    <Link
                        href="/dashboard"
                        onClick={closeMenu}
                        className="flex items-center gap-3"
                    >
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#665174] bg-[#392844] text-[#E9DDF7] shadow-inner">
                            <Icon name="moon" className="h-5 w-5" />
                        </span>

                        <span className="leading-tight">
                            <span className="block text-lg font-black tracking-tight text-[#F7EFFF]">
                                Moonlight
                            </span>
                            <span className="hidden text-xs font-medium text-[#C6B1D5] sm:block">
                                Projects &amp; dreams
                            </span>
                        </span>
                    </Link>

                    {/* Desktop navigation */}
                    <div className="hidden items-center gap-1.5 md:flex">
                        {NAV_ITEMS.map((item) => (
                            <NavLink
                                key={item.href}
                                href={item.href}
                                icon={item.icon}
                                active={isActive(item.href)}
                            >
                                {item.label}
                            </NavLink>
                        ))}

                        <span
                            className="mx-2 h-6 w-px bg-[#4C385D]"
                            aria-hidden="true"
                        />

                        <button
                            onClick={handleLogout}
                            className="inline-flex items-center gap-2 rounded-full border border-[#79536C] bg-[#513044] px-4 py-2 text-sm font-bold text-[#FFE8E7] transition hover:border-[#D99B99] hover:bg-[#673B4C] active:scale-95"
                        >
                            <Icon name="logout" />
                            Logout
                        </button>
                    </div>

                    {/* Mobile menu button */}
                    <button
                        onClick={() => setMenuOpen(!menuOpen)}
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#665174] bg-[#392844] text-[#F7EFFF] transition hover:bg-[#4B355A] md:hidden"
                        aria-label={
                            menuOpen
                                ? "Close navigation menu"
                                : "Open navigation menu"
                        }
                        aria-expanded={menuOpen}
                    >
                        <Icon name={menuOpen ? "close" : "menu"} />
                    </button>
                </div>

                {/* Mobile navigation */}
                {menuOpen && (
                    <div className="border-t border-[#4C385D] py-3 md:hidden">
                        <div className="flex flex-col gap-2">
                            {NAV_ITEMS.map((item) => (
                                <MobileNavLink
                                    key={item.href}
                                    href={item.href}
                                    icon={item.icon}
                                    active={isActive(item.href)}
                                    onClick={closeMenu}
                                >
                                    {item.label}
                                </MobileNavLink>
                            ))}

                            <button
                                onClick={handleLogout}
                                className="mt-1 flex items-center gap-3 rounded-xl border border-[#79536C] bg-[#513044] px-4 py-3 text-left text-sm font-bold text-[#FFE8E7] hover:bg-[#673B4C]"
                            >
                                <Icon name="logout" />
                                Logout
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
}

// Shared style for desktop navigation links
function NavLink({ href, icon, active, children }) {
    return (
        <Link
            href={href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-bold transition ${
                active
                    ? "border-[#D9C1F0] bg-[#EDE0F8] text-[#49345B] shadow-sm"
                    : "border-transparent text-[#D8C8E3] hover:border-[#665174] hover:bg-[#392844] hover:text-white"
            }`}
        >
            <Icon name={icon} />
            {children}
        </Link>
    );
}

// Shared style for mobile navigation links
function MobileNavLink({ href, icon, active, onClick, children }) {
    return (
        <Link
            href={href}
            onClick={onClick}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-bold transition ${
                active
                    ? "border-[#D9C1F0] bg-[#EDE0F8] text-[#49345B]"
                    : "border-[#4C385D] bg-[#2D2039] text-[#E5D9EF] hover:bg-[#392844]"
            }`}
        >
            <Icon name={icon} />
            {children}
        </Link>
    );
}