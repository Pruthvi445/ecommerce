// src/app/search/page.js
"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
// ✅ FIXED PATH: '../../FirebaseProvider'
import { useFirebase } from '../../FirebaseProvider'; 
import Link from 'next/link';
import { Search, ChevronLeft } from 'lucide-react';

export default function SearchPage() {
    const Firebase = useFirebase();
    const router = useRouter();

    const [searchTerm, setSearchTerm] = useState('');
    const [allProducts, setAllProducts] = useState([]);
    const [searchResults, setSearchResults] = useState([]);
    const [loading, setLoading] = useState(true);

    // 1. Fetch all products on initial load
    const fetchAllProducts = useCallback(async () => {
        if (!Firebase || !Firebase.getProducts) return;
        
        try {
            const products = await Firebase.getProducts();
            setAllProducts(products);
        } catch (error) {
            console.error("Error fetching all products for search:", error);
        } finally {
            setLoading(false);
        }
    }, [Firebase]);

    useEffect(() => {
        fetchAllProducts();
    }, [fetchAllProducts]);

    // 2. Search logic (runs whenever searchTerm or allProducts changes)
    useEffect(() => {
        if (searchTerm.trim() === '') {
            setSearchResults([]);
            return;
        }

        const lowerCaseSearch = searchTerm.toLowerCase();
        
        // Filter products based on title or description
        const filtered = allProducts.filter(product => {
            return (
                product.title.toLowerCase().includes(lowerCaseSearch) ||
                (product.about && product.about.toLowerCase().includes(lowerCaseSearch))
            );
        });

        setSearchResults(filtered);

    }, [searchTerm, allProducts]);

    // --- Product Card Component for Search Results ---
    const SearchResultCard = ({ product }) => (
        <Link 
            href={`/product/${product.id}`} 
            className="flex items-center p-3 bg-white rounded-lg shadow-sm hover:shadow-md transition duration-200 border border-gray-100"
        >
            <img 
                src={product.imgURL || "https://via.placeholder.com/60"} 
                alt={product.title} 
                className="w-16 h-16 object-cover rounded-md flex-shrink-0 mr-4" 
            />
            <div className="flex-grow min-w-0">
                <h3 className="text-base font-semibold text-gray-800 truncate">{product.title}</h3>
                <p className="text-sm text-red-600 font-bold mt-1">Rs. {product.price.toFixed(2)}</p>
            </div>
            <ChevronLeft className="w-5 h-5 text-gray-400 transform rotate-180 ml-4 flex-shrink-0" />
        </Link>
    );

    // --- Main Render ---
    return (
        <div className="min-h-screen bg-gray-50">
            {/* Search Header */}
            <div className="bg-white p-4 pt-8 shadow-md sticky top-0 z-10">
                <div className="flex items-center space-x-3">
                    <button onClick={() => router.back()} className="text-gray-600 hover:text-gray-800 p-1">
                        <ChevronLeft className="w-6 h-6" />
                    </button>
                    
                    <div className="relative flex-grow">
                        <input
                            type="text"
                            placeholder="Search Products..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full border border-gray-300 rounded-full py-3 pl-12 pr-4 text-gray-800 focus:ring-red-500 focus:border-red-500 transition outline-none"
                        />
                        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-red-500" />
                    </div>
                </div>
            </div>

            {/* Content Area */}
            <div className="p-4">
                <h2 className="text-xl font-bold mb-4 text-gray-800">
                    {searchTerm.trim() ? `Results for "${searchTerm}"` : 'Start Typing to Search'}
                </h2>
                
                {loading && (
                    <div className="text-center p-8 text-gray-600">Loading product list...</div>
                )}

                {!loading && searchTerm.trim() && searchResults.length === 0 && (
                    <div className="text-center p-8 bg-white rounded-lg shadow-md text-gray-600">
                        No products found matching "{searchTerm}".
                    </div>
                )}

                {searchResults.length > 0 && (
                    <div className="space-y-3">
                        {searchResults.map(product => (
                            <SearchResultCard key={product.id} product={product} />
                        ))}
                    </div>
                )}
                
                {/* Popular Searches Placeholder (if no search term is entered) */}
                {!searchTerm.trim() && !loading && (
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-gray-700 mt-6">🔥 Popular Searches</h3>
                        <div className="flex flex-wrap gap-2">
                            {['Electronics', 'Shoes', 'Winter Wear', 'Bags', 'Accessories'].map(tag => (
                                <button 
                                    key={tag}
                                    onClick={() => setSearchTerm(tag)}
                                    className="bg-white text-red-600 border border-red-200 px-4 py-2 rounded-full text-sm hover:bg-red-50 transition"
                                >
                                    {tag}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}