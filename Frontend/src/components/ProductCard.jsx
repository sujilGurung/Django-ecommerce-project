import { Link } from "react-router-dom";

function ProductCard({ product }) {
    const BASE_URL = import.meta.env.VITE_DJANGO_BASE_URL;
    return (
        <Link to={`/products/${product.id}`} className="group">
            <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/50 dark:border-zinc-800/50 overflow-hidden shadow-sm hover:shadow-xl dark:hover:shadow-[0_0_30px_rgba(99,102,241,0.12)] transition-all duration-300 flex flex-col h-full hover:-translate-y-1">
                {/* Image container */}
                <div className="relative aspect-square overflow-hidden bg-zinc-100 dark:bg-zinc-800">
                    <img
                        src={`${BASE_URL}${product.image}`}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
                        {product.final_price < product.price && (
                            <span className="bg-red-500 text-white text-xs font-black uppercase tracking-wider px-3 py-1.5 rounded-full shadow-lg w-max">
                                {product.discount_percentage > 0 ? `${Math.round(product.discount_percentage)}% OFF` : `£${product.discount_amount} OFF`}
                            </span>
                        )}
                        {new Date() - new Date(product.created_at) < 14 * 24 * 60 * 60 * 1000 && (
                            <span className="bg-emerald-500 text-white text-xs font-black uppercase tracking-wider px-3 py-1.5 rounded-full shadow-lg w-max animate-pulse">
                                NEW
                            </span>
                        )}
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 flex flex-col flex-grow justify-between">
                    <div>
                        <h2 className="text-lg font-bold text-zinc-800 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors duration-200 line-clamp-1">
                            {product.name}
                        </h2>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-2">
                            {product.description || "Premium quality crafted apparel."}
                        </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                        <div className="flex flex-col">
                            {product.final_price < product.price ? (
                                <div className="flex items-baseline gap-2">
                                    <span className="text-xl font-extrabold text-zinc-900 dark:text-white">
                                        £{product.final_price}
                                    </span>
                                    <span className="text-sm font-medium text-zinc-400 line-through">
                                        £{product.price}
                                    </span>
                                </div>
                            ) : (
                                <span className="text-xl font-extrabold text-zinc-900 dark:text-white">
                                    £{product.price}
                                </span>
                            )}
                        </div>
                        <span className="text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 px-3 py-1 rounded-full group-hover:bg-indigo-600 group-hover:text-white dark:group-hover:bg-indigo-500 transition-all duration-300">
                            View Details
                        </span>
                    </div>
                </div>
            </div>
        </Link>
    )
}

export default ProductCard;