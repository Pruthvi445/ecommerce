"use client";

import Link from 'next/link';

export default function IntroPage() {
    return (
        <div className="flex flex-col items-center justify-start min-h-screen bg-white text-center p-4 pt-16">
            <div className="mb-10">
                {/* Dribbble UI: Left Side Image Grid (Using placeholder for simplicity) */}
                <div className="grid grid-cols-3 gap-2 w-72 mx-auto mb-8">
                    <div className="h-16 bg-red-100 rounded"></div>
                    <div className="h-16 bg-red-100 rounded"></div>
                    <div className="h-16 bg-red-100 rounded"></div>
                    <div className="h-16 bg-gray-200 rounded"></div>
                    <div className="h-16 bg-red-400 rounded"></div>
                    <div className="h-16 bg-gray-200 rounded"></div>
                    <div className="h-16 bg-gray-200 rounded"></div>
                    <div className="h-16 bg-red-200 rounded"></div>
                    <div className="h-16 bg-gray-200 rounded"></div>
                </div>

                <h1 className="text-3xl font-extrabold text-gray-800 mb-4">
                    Your Shopping Destination <br/> for Everything
                </h1>
                <p className="text-sm text-gray-500 max-w-xs mx-auto">
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt.
                </p>
            </div>
            
            {/* Action Buttons */}
            <div className="w-full max-w-xs fixed bottom-8 px-4">
                <Link href="/hero" legacyBehavior>
                    <a className="block w-full bg-red-600 hover:bg-red-700 text-white text-lg font-semibold py-3 rounded-xl shadow-lg mb-4 transition">
                        Let's Get Started
                    </a>
                </Link>
                <div className="text-sm text-gray-600">
                    Already have an account? <Link href="/login" className="text-red-600 font-semibold">Sign In</Link>
                </div>
            </div>
        </div>
    );
}