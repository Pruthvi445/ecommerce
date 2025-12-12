// src/app/login/page.js
"use client";
import React, { useState } from "react";
// 🔥 पाथ को ठीक किया गया: '../../../FirebaseProvider' से '../../FirebaseProvider' में बदला गया है
import { useFirebase } from "../../FirebaseProvider";

export default function Login() {
    const Firebase = useFirebase();
    const [Email, setEmail] = useState("");
    const [Password, setPassword] = useState("");

    const handleLogin = async () => {
        if (!Firebase || !Firebase.login) {
            alert("❌ Firebase context not available. Check provider wrapping.");
            return;
        }

        try {
            const res = await Firebase.login(Email, Password);

            alert("Login successful!");
            console.log("User logged in:", res.user);
        } catch (error) {
            console.log("Login error:", error);

            switch (error.code) {
                case "auth/invalid-email":
                    alert("❌ Invalid email format!");
                    break;
                case "auth/missing-email":
                    alert("❌ Enter your email.");
                    break;
                case "auth/wrong-password":
                case "auth/invalid-credential": 
                    alert("❌ Invalid credentials. Check email and password.");
                    break;
                case "auth/user-not-found":
                    alert("❌ No user found with this email.");
                    break;
                default:
                    alert("❌ Login failed.");
            }
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
            <h1 className="text-2xl font-bold mb-6">Login</h1>
            <input
                type="email"
                value={Email}
                placeholder="Enter Email"
                className="border p-2 rounded w-64 mb-4"
                onChange={(e) => setEmail(e.target.value)}
            />
            <input
                type="password"
                value={Password}
                placeholder="Enter Password"
                className="border p-2 rounded w-64 mb-4"
                onChange={(e) => setPassword(e.target.value)}
            />
            <button
                onClick={handleLogin}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded transition"
            >
                Login
            </button>
        </div>
    );
}