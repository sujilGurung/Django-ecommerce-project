import { useCart } from "../context/CartContext";
import { Link } from "react-router-dom";

function CartPage() {
    const { cartItems, total, removeFromCart, updateQuantity } = useCart();
    const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

    return (
        <div className="pt-32 pb-16 min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-100 transition-colors duration-300 px-6">
            <div className="max-w-4xl mx-auto">
                <header className="mb-10 text-center sm:text-left">
                    <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-4xl flex items-center gap-3 justify-center sm:justify-start">
                        <span>🛒</span> Your Cart
                    </h1>
                </header>

                {cartItems.length === 0 ? (
                    <div className="text-center py-16 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/50 dark:border-zinc-800/50 shadow-sm">
                        <span className="text-5xl">🛍️</span>
                        <h2 className="text-xl font-bold mt-4">Your cart is empty</h2>
                        <p className="text-zinc-500 dark:text-zinc-400 mt-2 max-w-sm mx-auto">
                            Fill it with premium products from our collection.
                        </p>
                        <Link to="/" className="inline-block mt-6 bg-indigo-600 dark:bg-indigo-500 text-white px-6 py-3 rounded-2xl font-semibold shadow hover:bg-indigo-700 dark:hover:bg-indigo-600 transition">
                            Explore Shop
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {/* Items list */}
                        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 rounded-3xl p-6 md:p-8 shadow-sm space-y-6 transition-colors duration-300">
                            {cartItems.map((item) => (
                                <div
                                    key={item.id}
                                    className="flex flex-col sm:flex-row items-center justify-between gap-6 pb-6 border-b border-zinc-100 dark:border-zinc-800/50 last:pb-0 last:border-b-0"
                                >
                                    <div className="flex flex-col sm:flex-row items-center gap-6 w-full sm:w-auto">
                                        {item.product_image && (
                                            <img
                                                src={`${BASEURL}${item.product_image}`}
                                                alt={item.product_name}
                                                className="w-24 h-24 object-cover rounded-2xl bg-zinc-100 dark:bg-zinc-800 shadow-sm"
                                            />
                                        )}
                                        <div className="text-center sm:text-left">
                                            <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
                                                {item.product_name}
                                            </h2>
                                            <p className="text-indigo-600 dark:text-indigo-400 font-extrabold mt-1">
                                                £{item.product_price}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Action row (controls + remove) */}
                                    <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto">
                                        {/* Quantity Selector */}
                                        <div className="flex items-center bg-zinc-100 dark:bg-zinc-800 rounded-xl p-1">
                                            <button
                                                className="w-8 h-8 rounded-lg hover:bg-white dark:hover:bg-zinc-700 flex items-center justify-center font-bold text-zinc-600 dark:text-zinc-300 transition-all cursor-pointer"
                                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                            >
                                                -
                                            </button>
                                            <span className="px-4 font-bold text-sm text-zinc-800 dark:text-zinc-100">
                                                {item.quantity}
                                            </span>
                                            <button
                                                className="w-8 h-8 rounded-lg hover:bg-white dark:hover:bg-zinc-700 flex items-center justify-center font-bold text-zinc-600 dark:text-zinc-300 transition-all cursor-pointer"
                                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                            >
                                                +
                                            </button>
                                        </div>

                                        {/* Remove Button */}
                                        <button
                                            className="text-sm font-semibold text-zinc-400 hover:text-red-500 dark:text-zinc-500 dark:hover:text-red-400 transition-colors duration-200 cursor-pointer"
                                            onClick={() => removeFromCart(item.id)}
                                        >
                                            Remove
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Summary & Checkout Button */}
                        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 rounded-3xl p-6 md:p-8 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-6 transition-colors duration-300">
                            <div>
                                <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Total Price</span>
                                <p className="text-3xl font-black text-zinc-900 dark:text-white mt-1">£{total.toFixed(2)}</p>
                            </div>
                            <Link
                                to="/checkout"
                                className="w-full sm:w-auto bg-indigo-600 dark:bg-indigo-500 text-white px-8 py-4 rounded-2xl hover:bg-indigo-700 dark:hover:bg-indigo-600 transition shadow-md hover:shadow-lg font-bold flex items-center justify-center gap-2"
                            >
                                Proceed to Checkout &rarr;
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default CartPage;
