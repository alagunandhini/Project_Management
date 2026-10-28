"use client";

import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useState,
} from "react";

import api from "../services/api";

const WELCOME_MESSAGE = {
    role: "assistant",
    content:
        "Hi! I'm your AI project assistant. Ask me about your projects, tasks, deadlines, or progress.",
};

const ChatContext = createContext(null);

// Holds the conversation so the floating chat and the /assistant page
// show the same messages and stay in sync.
export function ChatProvider({ children }) {
    const [messages, setMessages] = useState([WELCOME_MESSAGE]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const sendMessage = useCallback(
        async (text) => {
            const trimmed = text.trim();

            if (!trimmed || loading) return false;

            setMessages((previous) => [
                ...previous,
                { role: "user", content: trimmed },
            ]);

            setError("");
            setLoading(true);

            try {
                // The shared Axios service attaches the JWT token.
                const response = await api.post("/chat", {
                    message: trimmed,
                });

                setMessages((previous) => [
                    ...previous,
                    {
                        role: "assistant",
                        content:
                            response.data.answer ||
                            "I couldn't generate a response. Please try again.",
                    },
                ]);

                return true;
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                        "Unable to get a response. Please try again."
                );
                return false;
            } finally {
                setLoading(false);
            }
        },
        [loading]
    );

    const clearChat = useCallback(() => {
        setMessages([WELCOME_MESSAGE]);
        setError("");
    }, []);

    const value = useMemo(
        () => ({ messages, loading, error, sendMessage, clearChat }),
        [messages, loading, error, sendMessage, clearChat]
    );

    return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat() {
    const context = useContext(ChatContext);

    if (!context) {
        throw new Error("useChat must be used inside <ChatProvider>");
    }

    return context;
}