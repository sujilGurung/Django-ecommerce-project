import { useEffect, useState } from "react";
import ProductCard from "../components/ProductCard";

function ProductList() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const BASE_URL = import.meta.env.VITE_DJANGO_BASE_URL;

    useEffect(() => {
        fetch(`${BASE_URL}/api/products/`)
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to fetch products");
                }
                return response.json();
            })
            .then((data) => {
                setProducts(data);
                setLoading(false);
            })
            .catch((error) => {
                console.error("Error fetching products:", error);
                setError(error.message);
                setLoading(false);
            });
    }, [BASE_URL]);

    if (loading) {
        return (
            <div className="min-h-screen pt-32 flex flex-col items-center justify-center bg-zinc-50 dark:bg-zinc-950">
                <div className="w-12 h-12 border-4 border-zinc-900 dark:border-white border-t-transparent rounded-full animate-spin"></div>
                <p className="text-zinc-500 dark:text-zinc-400 mt-4 font-medium">Loading Vista collection...</p>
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
                <h2 className="text-2xl font-bold text-zinc-800 dark:text-zinc-200">Unable to load collection</h2>
                <p className="text-zinc-500 dark:text-zinc-400 mt-2 max-w-md">{error}</p>
            </div>
        );
    }
    
    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-100 transition-colors duration-300 pt-32 pb-16">
            <div className="max-w-7xl mx-auto px-6">
                <header className="mb-12 text-center sm:text-left">
                    <h1 className="text-4xl font-black tracking-tight text-zinc-900 dark:text-white sm:text-5xl">
                        Vista Apparel
                    </h1>
                    <p className="text-zinc-500 dark:text-zinc-400 mt-3 text-lg max-w-2xl">
                        Explore our curated selection of high-quality clothing, garments, and apparel essentials built for modern lifestyles.
                    </p>
                </header>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                    {products.length > 0 ? (
                        products.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))
                    ) : (
                        <div className="text-center col-span-full py-20 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/50 dark:border-zinc-800/50 shadow-sm">
                            <svg className="w-12 h-12 mx-auto text-zinc-400 dark:text-zinc-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M20.38 3.46L16 1.7a2 2 0 0 0-1.4 0l-4.38 1.76a2 2 0 0 1-1.44 0L4.4 1.7a2 2 0 0 0-1.4 0L1.38 3.46A2 2 0 0 0 .5 5.2v3.7c0 1.28.8 2.44 2 2.92L6 13.5v7c0 1.93 1.57 3.5 3.5 3.5h5c1.93 0 3.5-1.57 3.5-3.5v-7l3.5-1.68c1.2-.48 2-1.64 2-2.92V5.2a2 2 0 0 0-.88-1.74Z" />
                            </svg>
                            <p className="mt-4 text-zinc-500 dark:text-zinc-400 font-medium">No garments available at the moment.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default ProductList;