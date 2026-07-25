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
    
    // Variant Selection State
    const [selectedColor, setSelectedColor] = useState("");
    const [selectedSize, setSelectedSize] = useState("");
    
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
                if (data.variants && data.variants.length > 0) {
                    // Set default selections from first available in-stock variant if possible
                    const inStockVariant = data.variants.find(v => v.stock > 0) || data.variants[0];
                    setSelectedColor(inStockVariant.color);
                    setSelectedSize(inStockVariant.size);
                }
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

    // Process variant lists
    const variants = product.variants || [];
    const hasVariants = variants.length > 0;

    const availableColors = Array.from(new Set(variants.map(v => v.color).filter(Boolean)));
    const availableSizes = Array.from(new Set(variants.map(v => v.size).filter(Boolean)));

    // Find currently active variant matching both color and size
    const currentVariant = variants.find(v => v.color === selectedColor && v.size === selectedSize);
    
    // Inventory calculation logic
    let isOutOfStock = false;
    let isLowStock = false;
    let stockCount = 0;

    if (hasVariants) {
        if (!currentVariant) {
            isOutOfStock = true;
        } else {
            stockCount = currentVariant.stock;
            if (stockCount <= 0) {
                isOutOfStock = true;
            } else if (stockCount <= currentVariant.low_stock_threshold) {
                isLowStock = true;
            }
        }
    }

    const handleAddToCart = () => {
        if (!getAccessToken()) {
            navigate("/login");
            return;
        }
        if (isOutOfStock) return;
        addtocart(product.id, selectedColor, selectedSize);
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

                        {/* Price Display */}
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

                        {/* Description */}
                        <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed text-base">
                            {product.description || "Crafted to perfection with premium selection materials. This modern garment features custom-woven threads and a tailored fit for long-lasting comfort and high-fashion style."}
                        </p>

                        {/* Variant Selectors (Color & Size) */}
                        {hasVariants && (
                            <div className="mt-6 space-y-6">
                                {/* Color Selector */}
                                {availableColors.length > 0 && (
                                    <div>
                                        <label className="block text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3">
                                            Color: <span className="text-zinc-900 dark:text-white font-bold">{selectedColor}</span>
                                        </label>
                                        <div className="flex flex-wrap gap-2.5">
                                            {availableColors.map((color) => {
                                                const isSelected = color === selectedColor;
                                                return (
                                                    <button
                                                        key={color}
                                                        type="button"
                                                        onClick={() => setSelectedColor(color)}
                                                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                                                            isSelected
                                                                ? "bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-950 dark:border-white shadow-md scale-105"
                                                                : "bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-700"
                                                        }`}
                                                    >
                                                        {color}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {/* Size Selector */}
                                {availableSizes.length > 0 && (
                                    <div>
                                        <label className="block text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3">
                                            Size: <span className="text-zinc-900 dark:text-white font-bold">{selectedSize}</span>
                                        </label>
                                        <div className="flex flex-wrap gap-2.5">
                                            {availableSizes.map((size) => {
                                                const isSelected = size === selectedSize;
                                                return (
                                                    <button
                                                        key={size}
                                                        type="button"
                                                        onClick={() => setSelectedSize(size)}
                                                        className={`w-11 h-11 rounded-xl text-xs font-bold transition-all border flex items-center justify-center ${
                                                            isSelected
                                                                ? "bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-950 dark:border-white shadow-md scale-105"
                                                                : "bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-700"
                                                        }`}
                                                    >
                                                        {size}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Stock Inventory Status Indicator */}
                        {hasVariants && (
                            <div className="mt-6">
                                {isOutOfStock ? (
                                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300 border border-red-200 dark:border-red-800/40">
                                        <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                                        <span>Out of Stock — Unavailable for order</span>
                                    </div>
                                ) : isLowStock ? (
                                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800/40">
                                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                                        <span>Only {stockCount} items left in stock — Order soon!</span>
                                    </div>
                                ) : (
                                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/40">
                                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                                        <span>In Stock ({stockCount} available)</span>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Add to Cart Button */}
                        <div className="mt-8 flex flex-col sm:flex-row gap-4">
                            <button
                                onClick={handleAddToCart}
                                disabled={isOutOfStock}
                                className={`w-full sm:w-auto px-8 py-4 rounded-2xl transition shadow-md font-bold flex items-center justify-center gap-2 cursor-pointer ${
                                    isOutOfStock
                                        ? "bg-zinc-300 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-600 cursor-not-allowed shadow-none"
                                        : "bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-zinc-100 hover:shadow-lg active:scale-95"
                                }`}
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                                </svg>
                                {isOutOfStock ? "Out of Stock" : "Add to Cart"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ProductDetail;
