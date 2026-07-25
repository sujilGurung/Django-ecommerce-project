import { useCart } from "../context/CartContext";
import { Link } from "react-router-dom";

function CartPage() {
    const { cartItems, total, removeFromCart, updateQuantity } = useCart();
    const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

    return (
        <div className="pt-32 pb-16 min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-100 transition-colors duration-300 px-6">
            <div className="max-w-4xl mx-auto">
                <header className="mb-10">
                    <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-4xl flex items-center gap-3 justify-center sm:justify-start">
                        <svg className="w-8 h-8 text-indigo-600 dark:text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                        </svg>
                        Your Cart
                    </h1>
                </header>

                {cartItems.length === 0 ? (
                    <div className="text-center py-16 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/50 dark:border-zinc-800/50 shadow-sm">
                        <svg className="w-16 h-16 mx-auto text-zinc-400 dark:text-zinc-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                            <line x1="3" y1="6" x2="21" y2="6" />
                            <path d="M16 10a4 4 0 0 1-8 0" />
                        </svg>
                        <h2 className="text-xl font-bold mt-4 text-zinc-900 dark:text-white">Your cart is empty</h2>
                        <p className="text-zinc-500 dark:text-zinc-400 mt-2 max-w-sm mx-auto">
                            Fill it with premium clothing from our collection.
                        </p>
                        <Link to="/" className="inline-block mt-6 bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 px-6 py-3 rounded-2xl font-semibold shadow hover:bg-zinc-800 dark:hover:bg-zinc-100 transition">
                            Explore Collection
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
                                            {(item.color || item.size) && (
                                                <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 mt-0.5">
                                                    {item.color && <span>Color: {item.color}</span>}
                                                    {item.color && item.size && <span className="mx-1.5">•</span>}
                                                    {item.size && <span>Size: {item.size}</span>}
                                                </div>
                                            )}
                                            <div className="mt-1 flex items-baseline gap-2 justify-center sm:justify-start">
                                                {item.product_final_price < item.product_price ? (
                                                    <>
                                                        <span className="text-indigo-600 dark:text-indigo-400 font-extrabold">
                                                            £{item.product_final_price}
                                                        </span>
                                                        <span className="text-sm font-medium text-zinc-400 line-through">
                                                            £{item.product_price}
                                                        </span>
                                                    </>
                                                ) : (
                                                    <span className="text-indigo-600 dark:text-indigo-400 font-extrabold">
                                                        £{item.product_price}
                                                    </span>
                                                )}
                                            </div>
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
                                className="w-full sm:w-auto bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 px-8 py-4 rounded-2xl hover:bg-zinc-800 dark:hover:bg-zinc-100 transition shadow-md hover:shadow-lg font-bold flex items-center justify-center gap-2"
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
