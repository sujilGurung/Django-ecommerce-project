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
                <div className="w-12 h-12 border-4 border-zinc-900 dark:border-white border-t-transparent rounded-full animate-spin"></div>
                <p className="text-zinc-500 dark:text-zinc-400 mt-4 font-medium">Loading garment details...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen pt-32 flex flex-col items-center justify-center bg-zinc-50 dark:bg-zinc-950 px-6 text-center">
                <svg className="w-14 h-14 text-red-500 mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                    <line x1="12" y1="9" x2="12" y2="13" />
                    <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
                <h2 className="text-2xl font-bold text-zinc-800 dark:text-zinc-200">Unable to load details</h2>
                <p className="text-zinc-500 dark:text-zinc-400 mt-2 max-w-md">{error}</p>
                <Link to="/" className="mt-6 inline-flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-semibold hover:underline">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Back to collection
                </Link>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="min-h-screen pt-32 flex flex-col items-center justify-center bg-zinc-50 dark:bg-zinc-950 px-6 text-center">
                <h2 className="text-2xl font-bold text-zinc-800 dark:text-zinc-200">No garment found</h2>
                <Link to="/" className="mt-6 inline-flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-semibold hover:underline">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Back to collection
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
                
                {/* Back Link */}
                <div className="mb-8">
                    <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-550 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                        Back to collection
                    </Link>
                </div>

                <div className="flex flex-col md:flex-row gap-12 items-start">
                    {/* Image Container */}
                    <div className="relative w-full md:w-1/2 aspect-square rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 shadow-md">
                        <img
                            src={`${product.image}`}
                            alt={product.name}
                            className="w-full h-full object-cover"
                        />
                        {product.final_price < product.price && (
                            <div className="absolute top-6 left-6 bg-red-500 text-white text-sm font-black uppercase tracking-wider px-4 py-2 rounded-full shadow-lg z-10">
                                {product.discount_percentage > 0 ? `${Math.round(product.discount_percentage)}% OFF` : `£${product.discount_amount} OFF`}
                            </div>
                        )}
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
                        <div className="flex items-baseline gap-3 mt-3">
                            {product.final_price < product.price ? (
                                <>
                                    <p className="text-3xl font-black text-zinc-900 dark:text-white">
                                        £{product.final_price}
                                    </p>
                                    <p className="text-xl font-medium text-zinc-400 line-through">
                                        £{product.price}
                                    </p>
                                </>
                            ) : (
                                <p className="text-3xl font-black text-zinc-950 dark:text-zinc-50">
                                    £{product.price}
                                </p>
                            )}
                        </div>
                        
                        <hr className="my-6 border-zinc-200/60 dark:border-zinc-800/60" />

                        <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed text-base">
                            {product.description || "Crafted to perfection with premium selection materials. This modern garment features custom-woven threads and a tailored fit for long-lasting comfort and high-fashion style."}
                        </p>

                        <div className="mt-8 flex flex-col sm:flex-row gap-4">
                            <button
                                onClick={handleAddToCart}
                                className="w-full sm:w-auto bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 px-8 py-4 rounded-2xl hover:bg-zinc-800 dark:hover:bg-zinc-100 transition shadow-md hover:shadow-lg font-bold flex items-center justify-center gap-2 cursor-pointer"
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
