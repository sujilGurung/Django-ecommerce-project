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
                <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-zinc-500 dark:text-zinc-400 mt-4 font-medium">Loading collection...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen pt-32 flex flex-col items-center justify-center bg-zinc-50 dark:bg-zinc-950 px-6 text-center">
                <div className="text-red-500 text-5xl mb-4">⚠️</div>
                <h2 className="text-2xl font-bold text-zinc-800 dark:text-zinc-200">Unable to load products</h2>
                <p className="text-zinc-500 dark:text-zinc-400 mt-2 max-w-md">{error}</p>
            </div>
        );
    }
    
    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-100 transition-colors duration-300 pt-24 pb-16">
            <div className="max-w-7xl mx-auto px-6">
                <header className="mb-10 text-center sm:text-left">
                    <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-5xl">
                        Featured Products
                    </h1>
                    <p className="text-zinc-500 dark:text-zinc-400 mt-3 text-lg max-w-2xl">
                        Discover our curated catalog of premium goods, styled for the modern lifestyle.
                    </p>
                </header>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                    {products.length > 0 ? (
                        products.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))
                    ) : (
                        <div className="text-center col-span-full py-16 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/50 dark:border-zinc-800/50 shadow-sm">
                            <span className="text-4xl">📦</span>
                            <p className="mt-4 text-zinc-500 dark:text-zinc-400 font-medium">No products available at the moment.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default ProductList;