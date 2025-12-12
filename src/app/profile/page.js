// src/app/profile/page.js
"use client";
import React, { useState, useEffect } from 'react';
import { useFirebase } from '../../FirebaseProvider'; 
import { useRouter } from 'next/navigation';
import { LogOut, ShoppingBag, CreditCard, Settings, ChevronRight } from 'lucide-react'; // Lucide icons

// Helper Component for Profile Links (✅ Updated to handle routing)
const ProfileLink = ({ icon: Icon, text, href }) => {
    const router = useRouter();
    return (
        <div 
            onClick={() => href && router.push(href)}
            className="flex items-center justify-between py-3 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition px-2 rounded-md"
        >
            <span className="flex items-center space-x-3 text-gray-700">
                <Icon className="w-5 h-5 text-red-500" /> 
                <span className="font-medium">{text}</span>
            </span>
            <ChevronRight className="w-5 h-5 text-gray-400" />
        </div>
    );
};

export default function ProfilePage() {
    const Firebase = useFirebase();
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // --- Authentication Check ---
    useEffect(() => {
        // Firebase Auth state observer (मान लें कि FirebaseProvider में onAuthStateChanged सेट है)
        if (Firebase && Firebase.onAuthStateChange) {
            const unsubscribe = Firebase.onAuthStateChange((currentUser) => {
                setUser(currentUser);
                setLoading(false);
                // यदि currentUser null है, तो हम इसे लॉगआउट स्टेट में छोड़ देंगे,
                // जिससे 'Go to Login' बटन दिखेगा।
            });
            return () => unsubscribe(); // Cleanup subscription
        } else {
             // Fallback/Initial load check
             setTimeout(() => {
                 setUser(Firebase ? Firebase.currentUser : null);
                 setLoading(false);
             }, 500); 
        }
    }, [Firebase]);

    // --- Logout Handler (✅ Updated to call Firebase logout) ---
    const handleLogout = async () => {
        if (!Firebase || !Firebase.logout) {
            alert("Logout function is not available.");
            return;
        }
        
        try {
            await Firebase.logout();
            // Logout successful, router will push to login/hero page after state update
            router.push('/hero'); 
        } catch (error) {
            console.error("Logout failed:", error);
            alert("Logout failed. Please try again.");
        }
    };

    // --- Loading State ---
    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <p className="text-xl text-red-600">Loading user profile...</p>
            </div>
        );
    }

    // --- Logged Out State ---
    if (!user) {
        return (
            <div className="text-center p-8 min-h-screen bg-gray-50">
                <div className="bg-white p-10 rounded-xl shadow-lg mt-10">
                    <h1 className="text-2xl font-bold mb-4 text-gray-800">You are not logged in.</h1>
                    <p className="text-gray-600 mb-6">Login to view your orders and details.</p>
                    <button 
                        onClick={() => router.push('/login')}
                        className="bg-red-600 text-white px-8 py-3 rounded-full hover:bg-red-700 transition font-semibold shadow-md"
                    >
                        Go to Login
                    </button>
                </div>
            </div>
        );
    }

    // --- Logged In State ---
    return (
        <div className="min-h-screen bg-gray-50 p-4">
            <h1 className="text-3xl font-bold mb-8 text-center text-gray-800 border-b pb-2">👤 My Profile</h1>
            
            <div className="bg-white p-6 rounded-xl shadow-lg space-y-4">
                {/* User Info Card */}
                <div className="flex items-center space-x-4 border-b pb-4">
                    <img 
                        src={user.photoURL || `https://via.placeholder.com/100/DC2626/FFFFFF?text=${user.email.charAt(0).toUpperCase()}`} 
                        alt="Profile" 
                        className="w-16 h-16 rounded-full border-3 border-red-500 object-cover"
                    />
                    <div>
                        <p className="text-xl font-semibold text-gray-900">{user.displayName || user.email.split('@')[0] || 'Guest User'}</p>
                        <p className="text-sm text-gray-500">{user.email}</p>
                    </div>
                </div>

                {/* Account Details */}
                <div className="space-y-3 pt-4">
                    <div className="flex justify-between p-3 bg-gray-100 rounded-lg">
                        <span className="font-medium text-gray-700">User ID:</span>
                        <span className="text-gray-600 text-sm truncate max-w-[60%]">{user.uid}</span>
                    </div>
                </div>

                {/* Profile Links Section */}
                <div className="pt-2 border-t mt-4">
                    <h2 className="text-lg font-bold text-gray-800 mb-2">Account Options</h2>
                    
                    {/* My Orders Link (✅ Updated: Linking to /profile/orders) */}
                    <ProfileLink 
                        icon={ShoppingBag} 
                        text="My Orders" 
                        href="/profile/orders" 
                    />
                    
                    <ProfileLink 
                        icon={CreditCard} 
                        text="Payment Methods" 
                        href="/profile/payments" 
                    />
                    <ProfileLink 
                        icon={Settings} 
                        text="Settings" 
                        href="/profile/settings" 
                    />
                </div>
            </div>

            {/* Logout Button */}
            <div className="mt-8">
                <button
                    onClick={handleLogout}
                    className="flex items-center justify-center space-x-2 bg-white text-red-600 font-semibold px-6 py-3 rounded-xl hover:bg-red-50 transition w-full shadow-lg border border-gray-200"
                >
                    <LogOut className="w-5 h-5" />
                    <span>Logout</span>
                </button>
            </div>
        </div>
    );
}