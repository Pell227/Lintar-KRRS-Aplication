'use client';

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";

function read(): string | null {
    try {
        const user = JSON.parse(localStorage.getItem("lintar-user") ?? "null");
        return typeof user?.NIM === "string" && user.NIM ? user.NIM : null;
    } catch {
        return null;
    }
}

function subscribe(onChange: () => void) {
    window.addEventListener("storage", onChange);
    return () => window.removeEventListener("storage", onChange);
}

export function useCurrentNim(): string | null | undefined {
    const router = useRouter();
    const nim = useSyncExternalStore<string | null | undefined>(subscribe, read, () => undefined);

    useEffect(() => {
        if (nim === null) router.replace("/auth/login");
    }, [nim, router]);

    return nim;
}