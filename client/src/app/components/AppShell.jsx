"use client";

import { usePathname } from "next/navigation";

import AuthGuard from "./AuthGuard";
import { ChatProvider } from "./ChatProvider";
import FloatingChatbot from "./FloatingChatbot";
import Navbar from "./Navbar";

// Pages that should NOT show the navbar, the chatbot, or require login
const PUBLIC_PATHS = ["/", "/login", "/register"];

// Lives in the root layout, so it stays mounted while you move between
// pages. The navbar, login check and chat are built once, not on every click.
export default function AppShell({ children }) {
    const pathname = usePathname();

    if (PUBLIC_PATHS.includes(pathname)) {
        return children;
    }

    return (
        <AuthGuard>
            <ChatProvider>
                <div className="min-h-screen bg-[#F8F3FC] text-[#332541]">
                    <Navbar />
                    {children}
                </div>

                <FloatingChatbot />
            </ChatProvider>
        </AuthGuard>
    );
}