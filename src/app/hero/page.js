// src/app/hero/page.js
"use client";

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { useFirebase } from '../../FirebaseProvider';
import { ShoppingCart, Search, Home, User, MessageSquare } from 'lucide-react'; 

const PRODUCTS_PER_LOAD = 30;

// Helper Component for Bottom Navigation Items (Unchanged)
const BottomNavItem = ({ icon: Icon, label, href, isActive }) => (
    <Link href={href} className={`flex flex-col items-center p-2 rounded-xl transition duration-300 ${isActive ? 'text-red-600' : 'text-gray-500 hover:text-red-500'}`}>
        <Icon className="w-6 h-6" />
        <span className={`text-xs mt-1 ${isActive ? 'font-bold' : 'font-medium'}`}>{label}</span>
    </Link>
);


export default function HeroPage() {
    const Firebase = useFirebase();
    const [heroImage, setHeroImage] = useState(null);
    const [pageLoading, setPageLoading] = useState(true);
    
    // --- Product Pagination State ---
    const [allProducts, setAllProducts] = useState([]);
    const [visibleCount, setVisibleCount] = useState(PRODUCTS_PER_LOAD);
    const [listLoading, setListLoading] = useState(false);

    const visibleProducts = useMemo(() => {
        return allProducts.slice(0, visibleCount);
    }, [allProducts, visibleCount]);

    const hasMore = allProducts.length > visibleCount;

    // --- Data Fetching Logic (Unchanged) ---
    useEffect(() => {
        const fetchHeroData = async () => {
            if (!Firebase || !Firebase.getHeroBanner) return;
            const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1587903273413-580a133ac0e2?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D";
            try {
                const heroUrl = await Firebase.getHeroBanner(); 
                setHeroImage(heroUrl || FALLBACK_IMAGE);
            } catch (error) {
                console.error("Failed to fetch hero data:", error);
                setHeroImage(FALLBACK_IMAGE);
            } finally {
                setPageLoading(false);
            }
        };
        fetchHeroData();
    }, [Firebase]);

    const fetchAllProducts = useCallback(async () => {
        if (!Firebase || !Firebase.getProducts) return;
        setListLoading(true);
        try {
            const products = await Firebase.getProducts(); 
            products.sort((a, b) => b.createdAt - a.createdAt); 
            setAllProducts(products);
            setVisibleCount(PRODUCTS_PER_LOAD);
        } catch (error) {
            console.error("Error fetching all products:", error);
        } finally {
            setListLoading(false);
        }
    }, [Firebase]);
    
    useEffect(() => {
        fetchAllProducts();
    }, [fetchAllProducts]);

    const loadMore = () => {
        setVisibleCount(prevCount => prevCount + PRODUCTS_PER_LOAD);
    };

    // --- Other Static Data (Unchanged) ---
    const categories = [
        { name: 'Clothes', icon: '👕', slug: 'clothes' },
        { name: 'Electronics', icon: '💻', slug: 'electronics' },
        { name: 'Shoes', icon: '👟', slug: 'shoes' },
        { name: 'Watch', icon: '⌚', slug: 'watch' },
    ];
    
    if (pageLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <p className="text-xl font-semibold text-red-600">🛒 Loading Store...</p> 
            </div>
        );
    }


    // --- Product Card Component (✅ FIXED LINK AND IMAGE ASPECT RATIO) ---
    const ProductCard = ({ product }) => {
        const productLink = product.id ? `/product/${product.id}` : '/all'; 
        
        return (
            <Link 
                // ✅ फिक्स: यूनिक प्रोडक्ट ID के साथ लिंक
                href={productLink} 
                className="bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 block border border-gray-100"
            >
                {/* ✅ फिक्स: इमेज का आस्पेक्ट रेशियो (aspect-square / 4:3) */}
                <div className="w-full aspect-square md:aspect-[4/3] overflow-hidden rounded-t-xl bg-gray-100">
                    <img 
                        src={product.imgURL || "https://via.placeholder.com/300"} 
                        alt={product.title} 
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-105" 
                    />
                </div>
                <div className="p-4">
                    <h3 className="text-md font-bold text-gray-800 truncate mb-1">{product.title}</h3>
                    <p className="text-lg font-extrabold text-red-600">
                        Rs. {product.price ? product.price.toFixed(2) : 'N/A'}
                    </p>
                    <button className="w-full mt-3 bg-red-500 text-white text-sm font-semibold py-2 rounded-lg hover:bg-red-600 transition">
                        View Details
                    </button>
                </div>
            </Link>
        );
    };

    // --- Main Render ---
    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header: Location & Search Bar (Unchanged) */}
            <div className="bg-red-600 p-4 pt-8 rounded-b-3xl shadow-xl text-white">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <span className="text-sm opacity-80">Deliver to</span>
                        <p className="font-bold text-xl flex items-center">
                            India 🇮🇳
                            <span className="ml-2 text-xs opacity-70">▼</span>
                        </p>
                    </div>
                    <div className="p-3 rounded-full bg-white bg-opacity-20 cursor-pointer hover:bg-opacity-30 transition">🔔</div>
                </div>

                {/* Search Bar (Unchanged) */}
                <Link href="/search" legacyBehavior>
                    <div className="flex items-center bg-white rounded-2xl p-3 text-gray-500 cursor-pointer shadow-lg hover:shadow-xl transition">
                        <Search className="h-5 w-5 text-red-500 mr-3"/>
                        <input
                            type="text"
                            placeholder="Search Products, Categories..."
                            readOnly
                            className="flex-grow bg-transparent outline-none text-gray-800 placeholder-gray-400"
                        />
                    </div>
                </Link>
            </div>

            <div className="p-4">
                
                {/* Special Offer / Hero Banner (Unchanged) */}
                <div className="mb-8 mt-[-30px] relative z-10"> 
                    <div className="relative w-full aspect-[16/9] max-h-56 bg-gray-200 rounded-2xl overflow-hidden shadow-2xl">
                        <img 
                            src={heroImage} 
                            alt="Special Offer Banner" 
                            className="w-full h-full object-cover" 
                        />
                        <div className="absolute inset-0 bg-black bg-opacity-30 flex flex-col justify-center items-start p-6">
                            <span className="bg-red-600 text-white text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wider">SALE ALERT</span>
                            <h3 className="text-3xl font-extrabold text-white mt-2 drop-shadow-lg">Mega Discount Day</h3>
                            <p className="text-base text-yellow-300 font-bold">Up to 60% OFF on all items!</p>
                            <button className="mt-3 bg-white text-red-600 font-bold text-sm px-4 py-2 rounded-full shadow-lg hover:bg-gray-100 transition">Shop Now →</button>
                        </div>
                    </div>
                </div>

                {/* Categories (Unchanged) */}
                <div className="mb-8">
                    <h2 className="text-xl font-bold mb-4 text-gray-800">Shop by Category <Link href="/all" className="text-sm text-red-600 float-right font-medium hover:underline">See All</Link></h2>
                    <div className="flex justify-between space-x-2 overflow-x-auto">
                        {categories.map(cat => (
                            <Link href={`/category/${cat.slug}`} key={cat.name} className="flex flex-col items-center flex-shrink-0 w-1/4">
                                <div className="p-4 bg-white border border-gray-200 rounded-xl mb-1 text-3xl shadow-md hover:bg-red-50 hover:border-red-300 transition duration-300">
                                    {cat.icon}
                                </div>
                                <span className="text-xs text-gray-700 font-medium truncate w-full text-center mt-1">{cat.name}</span>
                            </Link>
                        ))}
                    </div>
                </div>

                {/* --- Featured Products Listing (Responsive Grid) --- */}
                <div className="mb-6">
                    <h2 className="text-2xl font-bold mb-4 text-gray-800 border-b pb-2">✨ Trending Now</h2>
                    
                    {listLoading && visibleProducts.length === 0 ? (
                        <div className="text-center p-8 text-gray-600">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600 mx-auto mb-3"></div>
                            Fetching Products...
                        </div>
                    ) : (
                        // ग्रिड लेआउट: Mobile=2, Tablet=3, Desktop=4
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {visibleProducts.map(product => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    )}
                    
                    {/* Load More Button (Unchanged) */}
                    {hasMore && (
                        <div className="text-center mt-8">
                            <button 
                                onClick={loadMore} 
                                disabled={listLoading}
                                className="bg-red-500 text-white font-semibold py-3 px-8 rounded-full shadow-lg hover:bg-red-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {listLoading ? 'Loading...' : 'Load More Products'}
                            </button>
                        </div>
                    )}
                    
                    {visibleProducts.length > 0 && !hasMore && !listLoading && (
                         <div className="text-center mt-8 text-gray-500 p-4 bg-gray-100 rounded-lg">🎉 That's all for now!</div>
                    )}

                </div>
            </div>

            {/* Bottom Navigation (Unchanged) */}
            <div className="fixed bottom-0 left-0 right-0 bg-white shadow-2xl p-2 flex justify-around border-t border-gray-100 z-50">
                <BottomNavItem icon={Home} label="Home" href="/hero" isActive={true} />
                <BottomNavItem icon={ShoppingCart} label="Cart" href="/cart" isActive={false} />
                <BottomNavItem icon={MessageSquare} label="Chat" href="/search" isActive={false} />
                <BottomNavItem icon={User} label="Profile" href="/signup" isActive={false} />
            </div>
        </div>
    );
}