// src/app/signup/page.js
"use client";
import React, { useState } from "react";
// 🔥 पाथ को ठीक किया गया: '../FirebaseProvider' से '../../FirebaseProvider'
import { useFirebase } from "../../FirebaseProvider";

export default function Signup() {
    const Firebase = useFirebase();
    const [Email, setEmail] = useState("");
    const [Password, setPassword] = useState("");

    const handleSignup = async () => {
        if (!Firebase || !Firebase.sign) {
            alert("❌ Firebase context not available. Check provider wrapping.");
            return;
        }
        
        try {
            const res = await Firebase.sign(Email, Password);

            alert("Account created successfully!");
            console.log("User created:", res.user);
        } catch (error) {
            console.log("Signup error:", error);

            switch (error.code) {
                case "auth/invalid-email":
                    alert("❌ Invalid email format!");
                    break;
                case "auth/missing-email":
                    alert("❌ Please enter an email.");
                    break;
                case "auth/weak-password":
                    alert("❌ Password must be at least 6 characters.");
                    break;
                case "auth/email-already-in-use":
                    alert("❌ This email is already registered!");
                    break;
                default:
                    alert("❌ Signup failed. Try again.");
            }
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
            <h1 className="text-2xl font-bold mb-6">Create Account</h1>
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
                onClick={handleSignup}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded transition"
            >
                Create Account
            </button>
        </div>
    );
}