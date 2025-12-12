// src/app/cart/page.js
"use client";

import React, { useEffect, useState } from 'react';
import { useFirebase } from '../../FirebaseProvider'; 
import { useRouter } from 'next/navigation';

export default function CartPage() {
    const Firebase = useFirebase();
    const router = useRouter();
    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const { currentUser, getCartItems, placeOrder, updateCartQuantity, removeCartItem, clearCart } = Firebase || {};
    
    // कार्ट आइटम को Firebase से लोड करना
    useEffect(() => {
        const fetchCart = async () => {
            if (!currentUser || !getCartItems) {
                setCartItems([]);
                setLoading(false);
                return;
            }

            setLoading(true);
            try {
                const items = await getCartItems();
                setCartItems(items);
            } catch (e) {
                console.error("Error loading cart from Firebase:", e);
            } finally {
                setLoading(false);
            }
        };

        if (Firebase) {
             fetchCart();
        }
        // Dependency array: Firebase, currentUser, और getCartItems पर निर्भर करता है
    }, [Firebase, currentUser, getCartItems]); 

    // कार्ट से आइटम की मात्रा अपडेट करना (Firebase का उपयोग करके)
    const handleUpdateQuantity = async (productId, newQuantity) => {
        const quantityToSet = Math.max(1, newQuantity);
        if (!updateCartQuantity || loading) return;

        setLoading(true);
        try {
            await updateCartQuantity(productId, quantityToSet);
            // सफलतापूर्वक अपडेट होने पर कार्ट को री-फ़ेच करें (या local state को अपडेट करें)
            const updatedItems = cartItems.map(item =>
                item.id === productId ? { ...item, quantity: quantityToSet } : item
            );
            setCartItems(updatedItems);
        } catch (error) {
            console.error("Failed to update quantity:", error);
        } finally {
            setLoading(false);
        }
    };

    // कार्ट से आइटम हटाना (Firebase का उपयोग करके)
    const handleRemoveItem = async (productId) => {
        if (!removeCartItem || loading) return;

        setLoading(true);
        try {
            await removeCartItem(productId);
            // UI से आइटम हटाएँ
            const updatedItems = cartItems.filter(item => item.id !== productId);
            setCartItems(updatedItems);
        } catch (error) {
            console.error("Failed to remove item:", error);
        } finally {
            setLoading(false);
        }
    };


    // 'Buy All' (Checkout) लॉजिक 
    const handleCheckout = async () => {
        if (!currentUser) {
            alert("❌ Please log in to complete your purchase.");
            router.push('/login');
            return;
        }
        if (cartItems.length === 0 || !placeOrder || !clearCart) {
            alert("Your cart is empty!");
            return;
        }
        
        try {
            setLoading(true);
            
            // 1. हर आइटम के लिए ऑर्डर प्लेस करें
            for (const item of cartItems) {
                await placeOrder(item, item.quantity);
            }

            // 2. कार्ट साफ़ करें (Firebase में)
            await clearCart();

            alert(`🎉 Successfully placed order for ${cartItems.length} items! Your cart is now empty.`);
            setCartItems([]); // UI को अपडेट करें
            router.push('/profile/orders'); 
        } catch (error) {
            console.error("Checkout failed:", error);
            alert("❌ Checkout failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };
    
    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

    if (loading && cartItems.length === 0) return <div className="text-center mt-20">Loading Cart...</div>;

    if (!currentUser) {
        return (
            <div className="container mx-auto p-4 text-center min-h-screen flex flex-col justify-center items-center">
                <h1 className="text-3xl font-bold mb-4">You are Logged Out</h1>
                <p className="text-gray-600 mb-6">Please log in to view your personalized cart items.</p>
                <button 
                    onClick={() => router.push('/login')}
                    className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition"
                >
                    Login Now
                </button>
            </div>
        );
    }

    return (
        <div className="container mx-auto p-4 bg-gray-50 min-h-screen">
            <h1 className="text-3xl font-bold mb-8 text-center">🛒 Your Shopping Cart ({totalItems} items)</h1>
            
            {cartItems.length === 0 ? (
                <div className="text-center p-10 bg-white rounded-lg shadow-md">
                    <p className="text-2xl font-semibold text-gray-700">Your cart is empty!</p>
                    <button 
                        onClick={() => router.push('/all')}
                        className="mt-4 bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition"
                    >
                        Start Shopping
                    </button>
                </div>
            ) : (
                <div className="md:flex md:space-x-6">
                    {/* Cart Items List */}
                    <div className="md:w-3/4 space-y-4">
                        {cartItems.map((item) => (
                            <div key={item.id} className="bg-white p-4 rounded-lg shadow-md flex items-center space-x-4">
                                <img src={item.imgURL} alt={item.productTitle} className="w-20 h-20 object-cover rounded"/>
                                <div className="flex-grow">
                                    <p className="font-semibold text-lg">{item.productTitle}</p>
                                    <p className="text-red-600 font-bold">Rs. {item.price}</p>
                                    <div className="flex items-center mt-2 space-x-2">
                                        <button 
                                            onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                                            className="bg-gray-200 text-sm font-bold w-6 h-6 rounded"
                                            disabled={loading}
                                        >-</button>
                                        <span className="text-sm">{item.quantity}</span>
                                        <button 
                                            onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                                            className="bg-gray-200 text-sm font-bold w-6 h-6 rounded"
                                            disabled={loading}
                                        >+</button>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold text-xl">Rs. {(item.price * item.quantity).toFixed(2)}</p>
                                    <button 
                                        onClick={() => handleRemoveItem(item.id)}
                                        className="text-red-500 hover:text-red-700 text-sm mt-1"
                                        disabled={loading}
                                    >
                                        Remove
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Cart Summary */}
                    <div className="md:w-1/4 mt-6 md:mt-0 sticky top-4">
                        <div className="bg-white p-6 rounded-lg shadow-md">
                            <h2 className="text-xl font-bold mb-4 border-b pb-2">Order Summary</h2>
                            <div className="flex justify-between mb-2">
                                <span>Subtotal ({totalItems} items):</span>
                                <span className="font-semibold">Rs. {subtotal.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between mb-4">
                                <span>Shipping:</span>
                                <span className="text-green-600">FREE</span>
                            </div>
                            <div className="flex justify-between pt-2 border-t border-dashed">
                                <span className="text-2xl font-bold">Total:</span>
                                <span className="text-2xl font-bold text-red-600">Rs. {subtotal.toFixed(2)}</span>
                            </div>
                            
                            <button
                                onClick={handleCheckout}
                                disabled={loading || cartItems.length === 0}
                                className="w-full mt-6 bg-red-600 text-white font-bold py-3 rounded-lg hover:bg-red-700 transition disabled:opacity-50"
                            >
                                {loading ? 'Processing...' : 'Proceed to Checkout'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}