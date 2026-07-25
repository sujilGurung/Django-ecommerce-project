import { useEffect, useState } from "react";
import ProductCard from "../components/ProductCard";
import OfferSlider from "../components/OfferSlider";

function ProductList() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("");

    const BASE_URL = import.meta.env.VITE_DJANGO_BASE_URL;

    // Fetch categories
    useEffect(() => {
        fetch(`${BASE_URL}/api/categories/`)
            .then(res => res.json())
            .then(data => setCategories(data))
            .catch(console.error);
    }, [BASE_URL]);

    // Fetch products with search and filter
    useEffect(() => {
        setLoading(true);
        const queryParams = new URLSearchParams();
        if (searchQuery) queryParams.append("search", searchQuery);
        if (selectedCategory) queryParams.append("category", selectedCategory);

        const debounceTimer = setTimeout(() => {
            fetch(`${BASE_URL}/api/products/?${queryParams.toString()}`)
                .then((response) => {
                    if (!response.ok) {
                        throw new Error("Failed to fetch products");
                    }
                    return response.json();
                })
                .then((data) => {
                    setProducts(data);
                    setLoading(false);
                    setError(null);
                })
                .catch((error) => {
                    console.error("Error fetching products:", error);
                    setError(error.message);
                    setLoading(false);
                });
        }, 300); // 300ms debounce for typing

        return () => clearTimeout(debounceTimer);
    }, [BASE_URL, searchQuery, selectedCategory]);

    // Determine New Arrivals (within last 14 days)
    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);
    const newArrivals = products.filter(p => new Date(p.created_at) >= fourteenDaysAgo);
    
    // Only show new arrivals section if not actively searching/filtering
    const showNewArrivals = !searchQuery && !selectedCategory && newArrivals.length > 0;

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-100 transition-colors duration-300 pt-32 pb-16">
            <div className="max-w-7xl mx-auto px-6">
                
                {/* Header & Search */}
                <header className="mb-10 text-center sm:text-left flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <h1 className="text-4xl font-black tracking-tight text-zinc-900 dark:text-white sm:text-5xl">
                            Vista Apparel
                        </h1>
                        <p className="text-zinc-500 dark:text-zinc-400 mt-3 text-lg max-w-2xl">
                            Explore our curated selection of high-quality clothing, garments, and apparel essentials built for modern lifestyles.
                        </p>
                    </div>

                    {/* Search Bar */}
                    <div className="relative w-full md:w-96 flex-shrink-0">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <svg className="h-5 w-5 text-zinc-400 dark:text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                        <input
                            type="text"
                            placeholder="Search collection..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="block w-full pl-11 pr-4 py-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-full leading-5 text-zinc-900 dark:text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 sm:text-sm transition-shadow shadow-sm"
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery("")}
                                className="absolute inset-y-0 right-0 pr-4 flex items-center text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors"
                            >
                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        )}
                    </div>
                </header>

                {/* Offer Slideshow Banner */}
                <div className="mb-12">
                    <OfferSlider onSelectCategory={(catName) => {
                        setSelectedCategory(catName);
                        // Smoothly scroll down to the shop section
                        const shopSection = document.getElementById("shop-section");
                        if (shopSection) {
                            shopSection.scrollIntoView({ behavior: "smooth", block: "start" });
                        }
                    }} />
                </div>

                {/* Category Filters */}
                <div id="shop-section" className="mb-12 overflow-x-auto pb-4 scrollbar-hide scroll-mt-28">
                    <div className="flex gap-3">
                        <button
                            onClick={() => setSelectedCategory("")}
                            className={`px-5 py-2.5 rounded-full text-sm font-bold whitespace-nowrap transition-colors border ${
                                selectedCategory === ""
                                    ? "bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-950 dark:border-white"
                                    : "bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-100 dark:bg-zinc-900 dark:text-zinc-300 dark:border-zinc-800 dark:hover:bg-zinc-800"
                            }`}
                        >
                            All Categories
                        </button>
                        {categories.map((cat) => (
                            <button
                                key={cat.id}
                                onClick={() => setSelectedCategory(cat.name)}
                                className={`px-5 py-2.5 rounded-full text-sm font-bold whitespace-nowrap transition-colors border ${
                                    selectedCategory === cat.name
                                        ? "bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-950 dark:border-white"
                                        : "bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-100 dark:bg-zinc-900 dark:text-zinc-300 dark:border-zinc-800 dark:hover:bg-zinc-800"
                                }`}
                            >
                                {cat.name}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Error State */}
                {error && (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <svg className="w-14 h-14 text-red-500 mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                            <line x1="12" y1="9" x2="12" y2="13" />
                            <line x1="12" y1="17" x2="12.01" y2="17" />
                        </svg>
                        <h2 className="text-2xl font-bold text-zinc-800 dark:text-zinc-200">Unable to load collection</h2>
                        <p className="text-zinc-500 dark:text-zinc-400 mt-2 max-w-md">{error}</p>
                    </div>
                )}

                {/* Loading State */}
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-32">
                        <div className="w-12 h-12 border-4 border-zinc-900 dark:border-white border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : !error && (
                    <>
                        {/* New Arrivals Section */}
                        {showNewArrivals && (
                            <section className="mb-16">
                                <div className="flex items-center justify-between mb-8">
                                    <h2 className="text-2xl font-black text-zinc-900 dark:text-white flex items-center gap-3">
                                        <span className="relative flex h-3 w-3">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                                            <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-500"></span>
                                        </span>
                                        New Arrivals
                                    </h2>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                                    {newArrivals.map((product) => (
                                        <ProductCard key={product.id} product={product} />
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Main Catalog */}
                        <section>
                            {showNewArrivals && (
                                <h2 className="text-2xl font-black text-zinc-900 dark:text-white mb-8">The Collection</h2>
                            )}
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                                {products.length > 0 ? (
                                    products.map((product) => (
                                        <ProductCard key={product.id} product={product} />
                                    ))
                                ) : (
                                    <div className="text-center col-span-full py-20 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/50 dark:border-zinc-800/50 shadow-sm flex flex-col items-center">
                                        <svg className="w-12 h-12 text-zinc-400 dark:text-zinc-600 mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                        </svg>
                                        <h3 className="text-lg font-bold text-zinc-900 dark:text-white">No products found</h3>
                                        <p className="mt-2 text-zinc-500 dark:text-zinc-400 font-medium max-w-sm">
                                            We couldn't find anything matching your search or filter. Try adjusting them.
                                        </p>
                                        {(searchQuery || selectedCategory) && (
                                            <button 
                                                onClick={() => { setSearchQuery(""); setSelectedCategory(""); }}
                                                className="mt-6 text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
                                            >
                                                Clear all filters
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        </section>
                    </>
                )}
            </div>
        </div>
    );
}

export default ProductList;