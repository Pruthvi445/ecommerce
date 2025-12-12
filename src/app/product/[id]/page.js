// src/app/product/[id]/page.js
"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { useFirebase } from '../../../FirebaseProvider'; 
import { useParams, useRouter } from 'next/navigation';
import { ChevronLeft, ShoppingCart } from 'lucide-react';

export default function ProductDetailPage() {
    const Firebase = useFirebase();
    const router = useRouter();
    const params = useParams();
    const productId = params.id; 

    const [product, setProduct] = useState(null);
    const [quantity, setQuantity] = useState(1); 
    const [loading, setLoading] = useState(true);

    // 1. Fetch Product Details (✅ फिक्स: अब ID के आधार पर Firebase से डेटा फ़ेच करता है)
    useEffect(() => {
        const fetchProduct = async () => {
            if (!Firebase || !Firebase.getProductById || !productId) {
                setLoading(false);
                return;
            }
            
            setLoading(true);

            try {
                // ✅ Firebase से यूनिक प्रोडक्ट डेटा फ़ेच करें (dummy data हटा दिया गया)
                const productData = await Firebase.getProductById(productId); 
                
                if (productData) {
                    // सुनिश्चित करें कि ID ऑब्जेक्ट में शामिल हो
                    setProduct({ id: productId, ...productData }); 
                } else {
                    setProduct(null); 
                }
            } catch (error) {
                console.error("Failed to fetch product:", error);
                setProduct(null);
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
    }, [Firebase, productId]); 

    // 2. Add to Cart Logic (Unchanged)
    const handleAddToCart = async () => {
        if (!Firebase.currentUser) {
            alert("❌ कृपया लॉगिन करें।");
            router.push('/login');
            return;
        }
        if (!product || !Firebase.addToCart) return;

        try {
            setLoading(true);
            await Firebase.addToCart({ ...product, quantity }); 
            router.push('/cart'); 
        } catch (error) {
            console.error("Failed to add to cart:", error);
            alert("❌ कार्ट में जोड़ने में विफल रहा।");
        } finally {
            setLoading(false);
        }
    };

    // 3. Buy Now Logic (✅ फिक्स: ऑर्डर करने से पहले नाम, पता, मोबाइल नंबर लेता है)
    const handleBuyNow = async () => {
        if (!Firebase.currentUser) {
            alert("❌ कृपया ऑर्डर करने के लिए लॉगिन करें।");
            router.push('/login');
            return;
        }
        if (!product || !Firebase.placeOrderWithDetails) { 
            alert("ऑर्डर फ़ंक्शन उपलब्ध नहीं है।");
            return;
        }
        
        // **🚨 Production में Modal का उपयोग करें, यहाँ सादगी के लिए prompt() का उपयोग किया गया है।**
        const userName = prompt("📦 अपना पूरा नाम दर्ज करें:");
        if (!userName) return; 

        const userAddress = prompt("🏠 डिलीवरी का पूरा पता (सड़क, शहर, पिन कोड) दर्ज करें:");
        if (!userAddress) return; 

        const mobileNo = prompt("📞 अपना मोबाइल नंबर दर्ज करें:");
        if (!mobileNo) return;
        
        if (!userName || !userAddress || !mobileNo) {
            alert("ऑर्डर करने के लिए सभी विवरण आवश्यक हैं।");
            return;
        }

        try {
            setLoading(true);
            
            const orderDetails = {
                product: { ...product, quantity, price: product.price },
                userName,
                userAddress,
                mobileNo,
                status: 'Viewed', // प्रारंभिक स्थिति
                createdAt: Date.now()
            };

            await Firebase.placeOrderWithDetails(orderDetails);
            
            alert(`🎉 ऑर्डर सफलतापूर्वक दिया गया!`);
            router.push('/profile/orders'); // ऑर्डर ट्रैकिंग पेज पर भेजें
        } catch (error) {
            console.error("Order placement failed:", error);
            alert("❌ ऑर्डर प्लेस करने में विफल रहा।");
        } finally {
            setLoading(false);
        }
    };
    
    // --- Quantity Handlers (Unchanged) ---
    const handleQuantityChange = (delta) => {
        setQuantity(q => Math.max(1, q + delta));
    };

    
    if (loading) {
         return <div className="flex items-center justify-center min-h-screen text-xl font-semibold text-red-600">Loading Product...</div>;
    }
    
    if (!product) {
        return <div className="flex flex-col items-center justify-center min-h-screen text-lg text-gray-600">Product not found.</div>;
    }

    const totalPrice = (product.price * quantity).toFixed(2);
    
    // --- Render Component ---
    return (
        <div className="container mx-auto bg-gray-50 min-h-screen">
            {/* Header / Back Button */}
            <div className="sticky top-0 bg-white p-4 shadow-md flex items-center z-10">
                <button onClick={() => router.back()} className="text-gray-600 hover:text-red-600">
                    <ChevronLeft className="w-6 h-6" />
                </button>
                <h1 className="flex-grow text-center text-xl font-bold text-gray-800 truncate">{product.title}</h1>
                <div className="w-6 h-6"></div> 
            </div>

            <div className="p-4">
                <div className="bg-white p-6 rounded-xl shadow-lg md:flex md:space-x-8 mb-6">
                    {/* Product Image */}
                    <img 
                        src={product.imgURL || "https://via.placeholder.com/400"} 
                        alt={product.title} 
                        className="w-full md:w-1/3 aspect-square object-cover rounded-lg mb-4 md:mb-0 shadow-md"
                    />
                    
                    <div className="md:w-2/3">
                        <h2 className="text-3xl font-extrabold text-gray-900 mb-2">{product.title}</h2>
                        <p className="text-4xl font-extrabold text-red-600 mb-4">Rs. {product.price}</p>
                        <p className="text-gray-700 mb-6 border-b pb-4">{product.about}</p>

                        {/* Quantity Selector */}
                        <div className="flex items-center space-x-4 mb-6">
                            <label className="font-semibold text-lg">Quantity:</label>
                            <button 
                                onClick={() => handleQuantityChange(-1)}
                                className="bg-gray-200 text-xl font-bold w-10 h-10 rounded-full hover:bg-gray-300 transition"
                            >-</button>
                            <span className="text-xl font-bold w-6 text-center">{quantity}</span>
                            <button 
                                onClick={() => handleQuantityChange(1)}
                                className="bg-gray-200 text-xl font-bold w-10 h-10 rounded-full hover:bg-gray-300 transition"
                            >+</button>
                        </div>

                        {/* Summary */}
                        <div className="border-t pt-4">
                            <p className="text-xl font-semibold text-gray-800">
                                Total Price ({quantity} items): <span className="text-red-600 font-extrabold">Rs. {totalPrice}</span>
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Action Buttons (Sticky Footer) */}
            <div className="flex space-x-4 sticky bottom-0 bg-white p-4 shadow-2xl border-t border-gray-100 z-20">
                <button 
                    onClick={handleAddToCart}
                    className="flex-1 bg-yellow-500 text-white font-bold py-3 rounded-lg flex items-center justify-center space-x-2 hover:bg-yellow-600 transition disabled:opacity-50"
                    disabled={loading}
                >
                    <ShoppingCart className="w-5 h-5"/>
                    <span>{loading ? 'Adding...' : 'Add to Cart'}</span>
                </button>
                <button 
                    onClick={handleBuyNow}
                    className="flex-1 bg-red-600 text-white font-bold py-3 rounded-lg hover:bg-red-700 transition disabled:opacity-50"
                    disabled={loading}
                >
                    {loading ? 'Processing...' : '⚡ Buy Now'}
                </button>
            </div>
        </div>
    );
}