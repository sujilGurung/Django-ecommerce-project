import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { getAccessToken } from "../utils/auth";

function ProductDetail() {
    const { id } = useParams();
    const BASE_URL = import.meta.env.VITE_DJANGO_BASE_URL;
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { addtocart } = useCart();
    const navigate = useNavigate();

    useEffect(() => {
        if (!id) return;
        fetch(`${BASE_URL}/api/products/${id}`)
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to fetch product details");
                }
                return response.json();
            })
            .then((data) => {
                setProduct(data);
                setLoading(false);
            })
            .catch((error) => {
                setError(error.message);
                setLoading(false);
            });
    }, [id, BASE_URL]);

    if (loading) {
        return (
            <div className="min-h-screen pt-32 flex flex-col items-center justify-center bg-zinc-50 dark:bg-zinc-950">
                <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-zinc-500 dark:text-zinc-400 mt-4 font-medium">Loading product details...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen pt-32 flex flex-col items-center justify-center bg-zinc-50 dark:bg-zinc-950 px-6 text-center">
                <div className="text-red-500 text-5xl mb-4">⚠️</div>
                <h2 className="text-2xl font-bold text-zinc-800 dark:text-zinc-200">Unable to load details</h2>
                <p className="text-zinc-500 dark:text-zinc-400 mt-2 max-w-md">{error}</p>
                <Link to="/" className="mt-6 text-indigo-600 dark:text-indigo-400 font-medium hover:underline">
                    &larr; Back to collection
                </Link>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="min-h-screen pt-32 flex flex-col items-center justify-center bg-zinc-50 dark:bg-zinc-950 px-6 text-center">
                <h2 className="text-2xl font-bold text-zinc-800 dark:text-zinc-200">No product found</h2>
                <Link to="/" className="mt-6 text-indigo-600 dark:text-indigo-400 font-medium hover:underline">
                    &larr; Back to collection
                </Link>
            </div>
        );
    }

    const handleAddToCart = () => {
        if (!getAccessToken()) {
            navigate("/login");
            return;
        }
        addtocart(product.id);
    };

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-100 transition-colors duration-300 pt-32 pb-16 px-6">
            <div className="max-w-4xl mx-auto bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 shadow-xl rounded-3xl p-8 md:p-12 transition-colors duration-300">
                
                {/* Back to Home Link */}
                <div className="mb-8">
                    <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-500 hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-indigo-400 transition-colors">
                        &larr; Back to collection
                    </Link>
                </div>

                <div className="flex flex-col md:flex-row gap-12 items-start">
                    {/* Image Container */}
                    <div className="w-full md:w-1/2 aspect-square rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-850 shadow-md">
                        <img
                            src={`${product.image}`}
                            alt={product.name}
                            className="w-full h-full object-cover"
                        />
                    </div>

                    {/* Details Info */}
                    <div className="flex-1 w-full">
                        {product.Category && (
                            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 px-3 py-1.5 rounded-full">
                                {product.Category.name}
                            </span>
                        )}
                        <h1 className="text-3xl md:text-4xl font-extrabold text-zinc-900 dark:text-white mt-4 tracking-tight">
                            {product.name}
                        </h1>
                        <p className="text-2xl font-black text-zinc-950 dark:text-zinc-50 mt-3">
                            £{product.price}
                        </p>
                        
                        <hr className="my-6 border-zinc-200/60 dark:border-zinc-800/60" />

                        <p className="text-zinc-650 dark:text-zinc-300 leading-relaxed text-base">
                            {product.description || "Crafted to perfection with premium selection components. This product features the finest materials and an ergonomic layout for optimal styling and durability."}
                        </p>

                        <div className="mt-8 flex flex-col sm:flex-row gap-4">
                            <button
                                onClick={handleAddToCart}
                                className="w-full sm:w-auto bg-indigo-600 dark:bg-indigo-500 text-white px-8 py-4 rounded-2xl hover:bg-indigo-700 dark:hover:bg-indigo-600 transition shadow-md hover:shadow-lg font-bold flex items-center justify-center gap-2 cursor-pointer"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                                </svg>
                                Add to Cart
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ProductDetail;
