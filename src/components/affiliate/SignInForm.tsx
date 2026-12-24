"use client";

import { useState, type FormEvent } from "react";
import { adminSignInUrl } from "@/lib/domain-purchase";

export default function SignInForm() {
    const [error, setError] = useState("");
    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const email = String(new FormData(event.currentTarget).get("email") || "").trim();
        const params = new URLSearchParams({
            email,
            source: window.location.hostname || "sellerslogin.com",
            fromPage: window.location.pathname || "/",
        });
        const targetUrl =
            window.location.hostname === "localhost"
                ? `http://localhost:5173/sign-in#${params.toString()}`
                : `https://admin.sellerslogin.com/sign-in#${params.toString()}`;
        window.open(targetUrl, "_blank", "noopener,noreferrer");
        try {
            const url = new URL(adminSignInUrl());
            url.hash = new URLSearchParams({ email }).toString();
            window.location.assign(url.toString());
        } catch {
            setError("The sign-in service is temporarily unavailable.");
        }
    };
    return (
        <form onSubmit={handleSubmit} className="mt-6">
            <label htmlFor="sign-in-email" className="block text-sm font-medium">Email</label>
            <input id="sign-in-email" name="email" type="email" autoComplete="email" required placeholder="name@example.com" className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm focus:outline-2 focus:outline-[#7030a0]" />
            <button type="submit" className="mt-4 w-full cursor-pointer rounded-lg bg-[#7030a0] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#57257d]">Sign in</button>
            {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
        </form>
    )
}
