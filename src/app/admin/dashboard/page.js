// src/app/admin/dashboard/page.js
"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useFirebase } from "../../../FirebaseProvider"; 
import { useRouter } from 'next/navigation';

export default function AdminDashboard() {
    const Firebase = useFirebase();
    const router = useRouter();

    // State Declarations
    const [productTitle, setProductTitle] = useState("");
    const [productPrice, setProductPrice] = useState("");
    const [productAbout, setProductAbout] = useState("");
    const [productImgURL, setProductImgURL] = useState(""); 
    const [heroImgURL, setHeroImgURL] = useState("");
    
    const [loading, setLoading] = useState(false);
    const [activeSection, setActiveSection] = useState('add_product'); 
    
    // State for Products List in Delete Section
    const [productList, setProductList] = useState([]);
    const [listLoading, setListLoading] = useState(false); 

    // 🆕 State for Orders List
    const [orderList, setOrderList] = useState([]);
    const [orderListLoading, setOrderListLoading] = useState(false); 

    // -----------------------------
    // --- Product Logic (Unchanged) ---
    // -----------------------------

    const fetchProducts = useCallback(async () => {
        if (!Firebase || !Firebase.getProducts) return;
        setListLoading(true);
        try {
            const products = await Firebase.getProducts();
            products.sort((a, b) => (a.id > b.id) ? 1 : -1); 
            setProductList(products);
        } catch (error) {
            console.error("Error fetching products:", error);
        } finally {
            setListLoading(false);
        }
    }, [Firebase]);

    useEffect(() => {
        if (activeSection === 'delete_product') {
            fetchProducts();
        }
    }, [activeSection, fetchProducts]);

    const handleDeleteProduct = async (productId, productTitle) => {
        if (!Firebase || !Firebase.deleteProduct) {
            alert("Firebase service not available.");
            return;
        }

        if (!window.confirm(`Are you sure you want to delete the product: "${productTitle}"? This action cannot be undone.`)) {
            return;
        }

        setLoading(true);
        try {
            await Firebase.deleteProduct(productId);
            alert(`Product "${productTitle}" deleted successfully!`);
            setProductList(prevList => prevList.filter(p => p.id !== productId));
        } catch (error) {
            console.error("Error deleting product:", error);
            alert("Failed to delete product. Check Firebase Security Rules.");
        } finally {
            setLoading(false);
        }
    };

    // ------------------------------------
    // 🆕 --- Order Fetch Logic (Unchanged) ---
    // ------------------------------------
    
    const fetchOrders = useCallback(async () => {
        if (!Firebase || !Firebase.getOrders) return;
        setOrderListLoading(true);
        try {
            const orders = await Firebase.getOrders();
            orders.sort((a, b) => b.orderDate - a.orderDate); 
            setOrderList(orders);
        } catch (error) {
            console.error("Error fetching orders:", error);
        } finally {
            setOrderListLoading(false);
        }
    }, [Firebase]);

    useEffect(() => {
        if (activeSection === 'view_orders') {
            fetchOrders();
        }
    }, [activeSection, fetchOrders]);


    // -------------------------------------------
    // ✅ --- PRODUCT UPLOAD FUNCTION (Fixed) ---
    // -------------------------------------------
    
    const handleProductUpload = async (e) => {
        e.preventDefault();
        if (!productTitle || !productPrice || !productAbout || !productImgURL) {
            alert("Please fill all product fields and provide an Image URL.");
            return;
        }
        if (!Firebase || !Firebase.addProduct) {
            alert("Firebase service not available.");
            return;
        }

        setLoading(true);
        try {
            await Firebase.addProduct(productTitle, productPrice, productAbout, productImgURL); 
            
            alert("Product added successfully!");
            // Clear form after success
            setProductTitle("");
            setProductPrice("");
            setProductAbout("");
            setProductImgURL("");
            
        } catch (error) {
            console.error("Error adding product:", error);
            alert("Failed to add product.");
        } finally {
            setLoading(false);
        }
    };

    // ---------------------------------------------
    // ✅ --- HERO BANNER UPLOAD FUNCTION (Fixed) ---
    // ---------------------------------------------

    const handleHeroBannerUpload = async (e) => {
        e.preventDefault();
        if (!heroImgURL) {
            alert("Please provide an Image URL for the Hero Banner.");
            return;
        }
        if (!Firebase || !Firebase.uploadHeroBanner) {
            alert("Firebase service not available.");
            return;
        }

        setLoading(true);
        try {
            await Firebase.uploadHeroBanner(heroImgURL); 
            
            alert("Hero Banner URL updated successfully!");
            setHeroImgURL("");
        } catch (error) {
            console.error("Error uploading hero banner:", error);
            alert("Failed to upload Hero Banner.");
        } finally {
            setLoading(false);
        }
    };

    // -----------------------------
    // --- Render Sections (Updated with full forms) ---
    // -----------------------------

    const renderContent = () => {
        switch (activeSection) {
            case 'add_product':
                return (
                    <div className="bg-white p-6 rounded-lg shadow-xl border-l-4 border-green-500">
                        <h2 className="text-2xl font-semibold mb-6 text-green-600">➕ Add New Product</h2>
                        <form onSubmit={handleProductUpload} className="space-y-4">
                            <input type="text" placeholder="Product Title" value={productTitle} onChange={(e) => setProductTitle(e.target.value)} className="w-full border p-3 rounded focus:ring-green-500 focus:border-green-500" required />
                            <input type="number" placeholder="Price (Rs.)" value={productPrice} onChange={(e) => setProductPrice(e.target.value)} className="w-full border p-3 rounded focus:ring-green-500 focus:border-green-500" required />
                            <textarea placeholder="Product Description (About)" value={productAbout} onChange={(e) => setProductAbout(e.target.value)} className="w-full border p-3 rounded h-24 focus:ring-green-500 focus:border-green-500" required />
                            <input type="text" placeholder="Product Image URL" value={productImgURL} onChange={(e) => setProductImgURL(e.target.value)} className="w-full border p-3 rounded focus:ring-green-500 focus:border-green-500" required />
                            {productImgURL && (
                                <div className="mt-4"><p className="text-sm text-gray-600 mb-2">Image Preview:</p><img src={productImgURL} alt="Product Preview" className="h-24 w-auto object-cover rounded shadow-md"/></div>
                            )}
                            <button type="submit" disabled={loading} className="w-full bg-green-600 text-white font-bold py-3 rounded-lg hover:bg-green-700 transition duration-200 disabled:opacity-50">
                                {loading ? 'Adding Product...' : 'Add Product'}
                            </button>
                        </form>
                    </div>
                );

            case 'delete_product':
                // ... (Delete Product logic remains the same)
                return (
                    // ... Delete Product List rendering ...
                    <div className="bg-white p-6 rounded-lg shadow-xl border-l-4 border-red-500">
                        <h2 className="text-2xl font-semibold mb-6 text-red-600">🗑️ Delete Product</h2>
                        
                        {listLoading ? (
                            <div className="text-center p-4">Loading Products...</div>
                        ) : productList.length === 0 ? (
                            <div className="text-center p-4 bg-gray-100 rounded">No products found to delete.</div>
                        ) : (
                            <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                                {productList.map((product) => (
                                    <div key={product.id} className="flex items-center justify-between p-3 border-b last:border-b-0 hover:bg-red-50 transition">
                                        <div className="flex items-center space-x-4">
                                            <img 
                                                src={product.imgURL || 'https://via.placeholder.com/50'} 
                                                alt={product.title} 
                                                className="w-12 h-12 object-cover rounded"
                                            />
                                            <div>
                                                <p className="font-semibold">{product.title}</p>
                                                <p className="text-sm text-gray-600">Rs. {product.price}</p>
                                            </div>
                                        </div>
                                        
                                        <button
                                            onClick={() => handleDeleteProduct(product.id, product.title)}
                                            disabled={loading}
                                            className="bg-red-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-red-700 transition disabled:opacity-50"
                                        >
                                            {loading ? 'Deleting...' : 'Delete'}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                );
            
            case 'hero_banner':
                return (
                    <div className="bg-white p-6 rounded-lg shadow-xl border-l-4 border-blue-500">
                        <h2 className="text-2xl font-semibold mb-6 text-blue-600">🖼️ Update Hero Banner</h2>
                        <form onSubmit={handleHeroBannerUpload} className="space-y-4">
                            <input type="text" placeholder="Hero Banner Image URL" value={heroImgURL} onChange={(e) => setHeroImgURL(e.target.value)} className="w-full border p-3 rounded focus:ring-blue-500 focus:border-blue-500" required />
                            {heroImgURL && (
                                <div className="mt-4"><p className="text-sm text-gray-600 mb-2">Image Preview:</p><img src={heroImgURL} alt="Hero Preview" className="h-24 w-auto object-cover rounded shadow-md"/></div>
                            )}
                            <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition duration-200 disabled:opacity-50">
                                {loading ? 'Updating Banner...' : 'Update Hero Banner'}
                            </button>
                        </form>
                    </div>
                );

            case 'view_orders':
                // ... (View Orders logic remains the same)
                return (
                    <div className="bg-white p-6 rounded-lg shadow-xl border-l-4 border-purple-500">
                        <h2 className="text-2xl font-semibold mb-6 text-purple-600">📋 All Customer Orders</h2>
                        
                        {orderListLoading ? (
                            <div className="text-center p-4">Loading Orders...</div>
                        ) : orderList.length === 0 ? (
                            <div className="text-center p-4 bg-gray-100 rounded">No orders found.</div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer Email</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Qty/Total</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {orderList.map((order) => (
                                            <tr key={order.id}>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{order.id ? order.id.substring(0, 6) : 'N/A'}...</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{order.userEmail}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{order.productTitle}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{order.quantity} / Rs. {order.totalAmount}</td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                                        order.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                                                        order.status === 'Shipped' ? 'bg-blue-100 text-blue-800' :
                                                        order.status === 'Delivered' ? 'bg-green-100 text-green-800' :
                                                        'bg-gray-100 text-gray-800'
                                                    }`}>
                                                        {order.status || 'N/A'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {order.orderDate ? new Date(order.orderDate).toLocaleDateString() : 'N/A'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                );
            
            default:
                return null;
        }
    };


    return (
        <div className="flex min-h-screen bg-gray-100">
            {/* --- Side Dashboard Navigation --- */}
            <div className="w-64 bg-gray-800 text-white flex flex-col p-4 shadow-2xl">
                <h1 className="text-3xl font-extrabold mb-8 border-b border-gray-700 pb-4 text-red-400">Admin Panel</h1>
                
                <nav className="flex-grow space-y-2">
                    <NavItem label="Add Product" icon="➕" onClick={() => setActiveSection('add_product')} isActive={activeSection === 'add_product'}/>
                    <NavItem label="Delete Product" icon="🗑️" onClick={() => setActiveSection('delete_product')} isActive={activeSection === 'delete_product'}/>
                    <NavItem label="Update Banner" icon="🖼️" onClick={() => setActiveSection('hero_banner')} isActive={activeSection === 'hero_banner'}/>
                    <div className="pt-4 border-t border-gray-700 mt-4">
                        <NavItem label="View Orders" icon="📋" onClick={() => setActiveSection('view_orders')} isActive={activeSection === 'view_orders'}/> 
                        <NavItem label="Go Home" icon="🏠" onClick={() => router.push('/')} />
                    </div>
                </nav>
            </div>

            {/* --- Main Content Area --- */}
            <div className="flex-1 p-10">
                <h1 className="text-4xl font-bold mb-10 text-gray-800">
                    {activeSection === 'add_product' || activeSection === 'delete_product' ? 'Product Management' : 
                     activeSection === 'view_orders' ? 'Order Management' :
                     'Site Settings'}
                </h1>
                {renderContent()}
            </div>
        </div>
    );
}

// Helper Component for Navigation Items
const NavItem = ({ label, icon, onClick, isActive }) => (
    <button 
        onClick={onClick}
        className={`w-full text-left flex items-center space-x-3 p-3 rounded-lg transition duration-200 ${
            isActive ? 'bg-red-600 text-white font-bold' : 'text-gray-300 hover:bg-gray-700 hover:text-white'
        }`}
    >
        <span className="text-xl">{icon}</span>
        <span className="text-lg">{label}</span>
    </button>
);