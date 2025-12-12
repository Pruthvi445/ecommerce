// src/app/profile/orders/page.js
"use client";

import React, { useState, useEffect } from 'react';
import { useFirebase } from '../../../FirebaseProvider'; 

const OrderStatusDisplay = ({ status }) => {
    let statusClasses = "text-sm font-semibold p-1 rounded-full px-3";
    let statusText = status;

    switch (status) {
        case 'Viewed':
            statusClasses += " bg-blue-100 text-blue-800";
            statusText = '👀 Viewed (देखा गया)';
            break;
        case 'Packed':
            statusClasses += " bg-yellow-100 text-yellow-800";
            statusText = '📦 Packed (पैक हो रहा है)';
            break;
        case 'Delivered':
            statusClasses += " bg-green-100 text-green-800";
            statusText = '✅ Delivered (डिलीवर हो गया)';
            break;
        default:
            statusClasses += " bg-gray-100 text-gray-800";
            statusText = '⏳ In Progress';
    }

    return <span className={statusClasses}>{statusText}</span>;
};

export default function UserOrdersPage() {
    const Firebase = useFirebase();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    // Firebase से यूज़र के ऑर्डर फ़ेच करें
    useEffect(() => {
        const fetchUserOrders = async () => {
            if (!Firebase || !Firebase.getOrdersByUserId || !Firebase.currentUser) {
                setLoading(false);
                return;
            }
            try {
                setLoading(true);
                // मान लीजिए कि यह फ़ंक्शन सभी ऑर्डर लौटाता है
                const userOrders = await Firebase.getOrdersByUserId(Firebase.currentUser.uid);
                userOrders.sort((a, b) => b.createdAt - a.createdAt); 
                setOrders(userOrders);
            } catch (error) {
                console.error("Failed to fetch user orders:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchUserOrders();
    }, [Firebase]);

    if (loading) return <div className="text-center mt-20 text-xl font-semibold text-red-600">Loading your orders...</div>;
    
    return (
        <div className="container mx-auto p-4 min-h-screen bg-gray-50">
            <h1 className="text-3xl font-bold text-gray-800 mb-6 border-b pb-2">🛍️ Your Orders (ऑर्डर ट्रैक करें)</h1>

            {orders.length === 0 ? (
                <div className="text-center p-10 bg-white rounded-lg shadow-md">
                    <p className="text-lg text-gray-600">You haven't placed any orders yet!</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {orders.map(order => (
                        <div key={order.id} className="bg-white p-4 rounded-xl shadow-lg border-l-4 border-red-500">
                            <div className="flex justify-between items-start mb-2">
                                <h2 className="text-xl font-bold text-gray-900">{order.product.title}</h2>
                                <OrderStatusDisplay status={order.status} />
                            </div>
                            
                            <p className="text-sm text-gray-500 mb-2">
                                Order ID: <span className="font-mono">{order.id}</span>
                            </p>
                            
                            <div className="text-sm text-gray-700 space-y-1">
                                <p>Quantity: <strong>x{order.product.quantity}</strong></p>
                                <p>Total: <strong className="text-red-600">Rs. {(order.product.price * order.product.quantity).toFixed(2)}</strong></p>
                                <p>Deliver To: {order.userAddress}</p>
                            </div>
                            
                            {/* Tracking Status Timeline */}
                            <div className="mt-3 pt-3 border-t">
                                <h3 className="text-md font-semibold mb-2">Order Status Timeline:</h3>
                                <div className="flex justify-between text-xs text-center">
                                    
                                    {/* Viewed Status */}
                                    <div className={`flex flex-col items-center w-1/3 ${order.status === 'Viewed' || order.status === 'Packed' || order.status === 'Delivered' ? 'text-red-600 font-bold' : 'text-gray-400'}`}>
                                        <div className={`w-3 h-3 rounded-full ${order.status !== 'Viewed' ? 'bg-red-600' : 'border-2 border-red-600'}`}></div>
                                        <span className="mt-1">Viewed</span>
                                    </div>
                                    {/* Line */}
                                    <div className="flex-grow border-t border-gray-300 mt-1.5 mx-1"></div>
                                    
                                    {/* Packed Status */}
                                    <div className={`flex flex-col items-center w-1/3 ${order.status === 'Packed' || order.status === 'Delivered' ? 'text-red-600 font-bold' : 'text-gray-400'}`}>
                                        <div className={`w-3 h-3 rounded-full ${order.status === 'Delivered' ? 'bg-red-600' : order.status === 'Packed' ? 'border-2 border-red-600' : 'bg-gray-300'}`}></div>
                                        <span className="mt-1">Packed</span>
                                    </div>
                                    {/* Line */}
                                    <div className="flex-grow border-t border-gray-300 mt-1.5 mx-1"></div>
                                    
                                    {/* Delivered Status */}
                                    <div className={`flex flex-col items-center w-1/3 ${order.status === 'Delivered' ? 'text-green-600 font-bold' : 'text-gray-400'}`}>
                                        <div className={`w-3 h-3 rounded-full ${order.status === 'Delivered' ? 'bg-green-600' : 'bg-gray-300'}`}></div>
                                        <span className="mt-1">Delivered</span>
                                    </div>
                                </div>
                            </div>

                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}