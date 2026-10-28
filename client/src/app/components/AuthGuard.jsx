
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";


export default function AuthGuard({ children }) {
    const router = useRouter();
    const [checking, setChecking] = useState(true);

    useEffect(() => {
        // Check whether the user has a saved JWT token.
        const token = localStorage.getItem("token");

        if (!token) {
            router.replace("/login");
            return;
        }

        setChecking(false);
    }, [router]);

    // Avoid showing protected content before checking authentication.
    if (checking) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <p className="text-gray-500">
                    Checking authentication...
                </p>
            </div>
        );
    }

    return (
        <>
            {children}
           
        </>
    );
}
