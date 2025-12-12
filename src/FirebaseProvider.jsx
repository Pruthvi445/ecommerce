// src/FirebaseProvider.jsx
"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { initializeApp } from "firebase/app";
import { 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword,
    getAuth,
    onAuthStateChanged, 
    signOut 
} from "firebase/auth";
import { getDatabase, set, ref, get, push, update, remove } from "firebase/database";
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from "firebase/storage"; 

// 🛑 REPLACE ALL VALUES BELOW WITH YOUR ACTUAL FIREBASE CONFIG
const firebaseConfig = {
    apiKey: "AIzaSyACfjGZAx_5fnSnIeg643_vaY2qbrvPRv0", // DUMMY KEY - CHANGE THIS
    authDomain: "first-6a7dc.firebaseapp.com",
    projectId: "first-6a7dc",
    storageBucket: "first-6a7dc.firebasestorage.app",
    messagingSenderId: "843170337402",
    appId: "1:843170337402:web:f63fc5b7918693eb3ba1c3",
    databaseURL: "https://first-6a7dc-default-rtdb.asia-southeast1.firebasedatabase.app/" 
};

const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const database = getDatabase(firebaseApp);
const storage = getStorage(firebaseApp); 

// Context Setup
export const FirebaseContext = createContext(null);
export const useFirebase = () => useContext(FirebaseContext);

// Provider Component
export const FirebaseProvider = ({ children }) => {
    const [user, setUser] = useState(null); 
    const [loading, setLoading] = useState(true); 

    // Auth State Listener
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    // --- 1. AUTHENTICATION FUNCTIONS (Unchanged) ---
    const sign = (email, password) => {
        return createUserWithEmailAndPassword(auth, email, password);
    };

    const login = (email, password) => {
        return signInWithEmailAndPassword(auth, email, password);
    };

    const logout = () => { 
        return signOut(auth);
    };

    // --- 2. STORAGE & DATABASE WRITE FUNCTIONS (PRODUCTS, CART, ORDERS) ---
    
    // A. Add New Product (URL based) (Unchanged)
    const addProduct = async (title, price, about, imgURL) => { 
        if (!title || !price || !about || !imgURL) throw new Error("Missing product fields.");

        const newProductRef = push(ref(database, "products"));
        await set(newProductRef, {
            title,
            price: Number(price),
            about,
            imgURL, 
            createdAt: Date.now(),
        });
    };

    // B. Delete Product (Admin Dashboard के लिए) (Unchanged)
    const deleteProduct = async (productId) => {
        if (!productId) throw new Error("Product ID is required for deletion.");
        await remove(ref(database, `products/${productId}`)); 
    };
    
    // C. Add Product to User's Cart (Unchanged)
    const addToCart = async (product, quantity) => {
        if (!user) throw new Error("User must be logged in to add item to cart.");
        
        const cartItemRef = ref(database, `users/${user.uid}/cart/${product.id}`);
        const snapshot = await get(cartItemRef);

        const itemData = {
            productId: product.id,
            productTitle: product.title,
            price: product.price,
            imgURL: product.imgURL,
        };

        if (snapshot.exists()) {
            const existingQuantity = snapshot.val().quantity;
            await update(cartItemRef, {
                quantity: existingQuantity + quantity,
                updatedAt: Date.now(),
            });
        } else {
            await set(cartItemRef, {
                ...itemData,
                quantity: quantity,
                addedAt: Date.now(),
            });
        }
    };

    // D. Update Cart Quantity (Unchanged)
    const updateCartQuantity = async (productId, newQuantity) => {
        if (!user) throw new Error("User not logged in.");
        if (newQuantity < 1) newQuantity = 1;

        await update(ref(database, `users/${user.uid}/cart/${productId}`), {
            quantity: newQuantity,
            updatedAt: Date.now(),
        });
    };

    // E. Remove Cart Item (Unchanged)
    const removeCartItem = async (productId) => {
        if (!user) throw new Error("User not logged in.");
        await set(ref(database, `users/${user.uid}/cart/${productId}`), null);
    };


    // F. Place New Order (Unchanged)
    const placeOrder = async (product, quantity) => { 
        if (!user) throw new Error("User must be logged in to place an order.");

        const newOrderRef = push(ref(database, "orders"));
        await set(newOrderRef, {
            userId: user.uid,
            userEmail: user.email,
            productId: product.productId || product.id, 
            productTitle: product.productTitle || product.title,
            quantity: Number(quantity),
            totalAmount: product.price * quantity,
            status: "Pending", 
            orderDate: Date.now(),
        });
        return newOrderRef.key;
    };

    // G. Clear User Cart after checkout (Unchanged)
    const clearCart = async () => {
        if (!user) throw new Error("User not logged in.");
        await set(ref(database, `users/${user.uid}/cart`), null);
    };
    
    // 🖼️ H. Update Hero Banner URL (Implemented)
    const uploadHeroBanner = async (imgURL) => {
        if (!imgURL) throw new Error("Image URL is required for banner upload.");
        try {
            const bannerRef = ref(database, 'site_settings/heroBanner');
            await set(bannerRef, {
                imgURL: imgURL,
                updatedAt: Date.now()
            });
            console.log("Hero banner URL updated.");
        } catch (error) {
            console.error("Error updating banner URL:", error);
            throw error;
        }
    };

    // --- 3. DATABASE READ/FETCH FUNCTIONS ---
    
    // I. Fetch All Products (Admin Dashboard के लिए) (Unchanged)
    const getProducts = async () => { 
        const productsRef = ref(database, 'products');
        const snapshot = await get(productsRef);
        if (snapshot.exists()) {
            const data = snapshot.val();
            return Object.keys(data).map(key => ({
                id: key, 
                ...data[key]
            }));
        } else {
            return [];
        }
    };

    // J. Fetch User's Cart (Unchanged)
    const getCartItems = async () => {
        if (!user) return [];
        
        const cartRef = ref(database, `users/${user.uid}/cart`);
        const snapshot = await get(cartRef);

        if (snapshot.exists()) {
            const data = snapshot.val();
            return Object.keys(data).map(key => ({
                id: key, 
                ...data[key]
            }));
        } else {
            return [];
        }
    };
    
    // 📋 K. Fetch All Orders (Admin के लिए) (Implemented)
    const getOrders = async () => {
        const ordersRef = ref(database, 'orders');
        const snapshot = await get(ordersRef);
        if (snapshot.exists()) {
            const data = snapshot.val();
            return Object.keys(data).map(key => ({
                id: key, 
                ...data[key]
            }));
        } else {
            return [];
        }
    };

    // 🔎 L. Fetch Single Product by ID (Key) (Implemented)
    const getProductById = async (id) => {
        if (!id) return null;
        const productRef = ref(database, `products/${id}`);
        const snapshot = await get(productRef);
        
        if (snapshot.exists()) {
            return {
                id: snapshot.key,
                ...snapshot.val()
            };
        } else {
            return null;
        }
    };

    // 🖼️ M. Get Hero Banner URL (Implemented)
    const getHeroBanner = async () => {
        const bannerRef = ref(database, 'site_settings/heroBanner/imgURL');
        const snapshot = await get(bannerRef);
        if (snapshot.exists()) {
            return snapshot.val();
        } else {
            return null; // या एक डिफ़ॉल्ट URL लौटाएँ
        }
    };

    // Context Value:
    const firebaseValue = {
        sign, login, logout, 
        addProduct, deleteProduct, 
        placeOrder, clearCart,
        addToCart, getCartItems, updateCartQuantity, removeCartItem,
        getProducts, 
        getOrders, 
        // Newly Implemented or updated:
        getProductById, 
        uploadHeroBanner,
        getHeroBanner,
        
        // DUMMY/Placeholders (Retained):
        searchProducts: () => [],

        currentUser: user, 
        loading 
    };

    return (
        <FirebaseContext.Provider value={firebaseValue}>
            {!loading && children} 
        </FirebaseContext.Provider>
    );
};