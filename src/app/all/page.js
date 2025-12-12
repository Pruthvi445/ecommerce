// src/app/all/page.js
"use client";

import React, { useEffect, useState } from "react";
// 🔥 पाथ को ठीक किया गया: '../FirebaseProvider' से '../../FirebaseProvider'
import { useFirebase } from "../../FirebaseProvider"; 
import Link from 'next/link';

export default function AllProductsPage() {
    const Firebase = useFirebase();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProducts = async () => {
            if (!Firebase || !Firebase.getProducts) {
                setLoading(false);
                return;
            }
            
            try {
                const data = await Firebase.getProducts();
                setProducts(data);
            } catch (error) {
                console.error("Failed to fetch products:", error);
                alert("Could not load products.");
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, [Firebase]);

    if (loading) {
        return <div className="text-center mt-10 text-xl">Loading products...</div>;
    }

    if (products.length === 0) {
        return <div className="text-center mt-10 text-xl">No products found. Please add products via the Admin Dashboard.</div>;
    }

    return (
        <div className="container mx-auto p-4">
            <h1 className="text-4xl font-bold mb-8 text-center">🛒 All Products</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {products.map((product) => (
                    <Link href={`/product/${product.id}`} key={product.id}>
                        <div className="bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden cursor-pointer">
                            <img src={product.imgURL} alt={product.title} className="w-full h-48 object-cover"/>
                            <div className="p-4">
                                <h2 className="text-xl font-semibold mb-2">{product.title}</h2>
                                <p className="text-gray-600 mb-4 truncate">{product.about}</p>
                                <p className="text-2xl font-bold text-red-600">Rs. {product.price}</p>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}