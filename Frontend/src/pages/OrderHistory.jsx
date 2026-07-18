import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { authFetch } from "../utils/auth";

function OrderHistory() {
    const BASE = import.meta.env.VITE_DJANGO_BASE_URL;
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const res = await authFetch(`${BASE}/api/orders/`);
                const data = await res.json();
                if (res.ok) {
                    setOrders(data);
                }
            } catch (err) {
                console.error("Error fetching orders:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchOrders();
    }, [BASE]);

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex justify-center items-center pt-32 transition-colors duration-300">
                <div className="w-8 h-8 border-2 border-zinc-300 dark:border-zinc-700 border-t-zinc-900 dark:border-t-white rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300 pt-32 pb-16">
            <div className="max-w-4xl mx-auto px-6">
                <header className="mb-10">
                    <h1 className="text-3xl md:text-4xl font-extrabold text-zinc-900 dark:text-white tracking-tight flex items-center gap-3">
                        <svg className="w-8 h-8 text-indigo-600 dark:text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                        </svg>
                        My Orders
                    </h1>
                    <p className="text-zinc-500 dark:text-zinc-400 mt-2">Track and review your past purchases.</p>
                </header>

                {orders.length === 0 ? (
                    <div className="text-center py-20 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/50 dark:border-zinc-800/50 shadow-sm">
                        <svg className="w-16 h-16 mx-auto text-zinc-400 dark:text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                        <h2 className="text-xl font-bold mt-4 text-zinc-900 dark:text-white">No orders yet</h2>
                        <p className="text-zinc-500 dark:text-zinc-400 mt-2 max-w-sm mx-auto">
                            Start shopping to see your order history here.
                        </p>
                        <Link to="/" className="inline-block mt-6 bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 px-6 py-3 rounded-2xl font-semibold shadow hover:bg-zinc-800 dark:hover:bg-zinc-100 transition">
                            Explore Collection
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {orders.map((order) => (
                            <div
                                key={order.id}
                                className="bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 rounded-3xl p-6 md:p-8 shadow-sm transition-colors duration-300"
                            >
                                {/* Order Header */}
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 pb-6 border-b border-zinc-100 dark:border-zinc-800/50">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 px-3 py-1.5 rounded-full">
                                                Order #{order.id}
                                            </span>
                                            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-3 py-1.5 rounded-full">
                                                {order.payment_method}
                                            </span>
                                        </div>
                                        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2">
                                            {formatDate(order.created_at)}
                                        </p>
                                    </div>
                                    <p className="text-2xl font-black text-zinc-900 dark:text-white">
                                        £{order.total_price}
                                    </p>
                                </div>

                                {/* Order Items */}
                                <div className="space-y-4">
                                    {order.items.map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex items-center gap-4"
                                        >
                                            {item.product_image && (
                                                <img
                                                    src={`${BASE}${item.product_image}`}
                                                    alt={item.product_name}
                                                    className="w-16 h-16 object-cover rounded-xl bg-zinc-100 dark:bg-zinc-800 shadow-sm flex-shrink-0"
                                                />
                                            )}
                                            <div className="flex-1 min-w-0">
                                                <h3 className="text-sm font-bold text-zinc-900 dark:text-white truncate">
                                                    {item.product_name}
                                                </h3>
                                                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                                                    Qty: {item.quantity} × £{item.price}
                                                </p>
                                            </div>
                                            <p className="text-sm font-bold text-zinc-900 dark:text-white flex-shrink-0">
                                                £{(item.quantity * item.price).toFixed(2)}
                                            </p>
                                        </div>
                                    ))}
                                </div>

                                {/* Shipping Info */}
                                {order.address && (
                                    <div className="mt-6 pt-6 border-t border-zinc-100 dark:border-zinc-800/50 flex flex-wrap gap-6 text-sm">
                                        <div>
                                            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">Ship to</span>
                                            <p className="text-zinc-700 dark:text-zinc-300 font-medium mt-1">{order.name}</p>
                                            <p className="text-zinc-500 dark:text-zinc-400">{order.address}</p>
                                        </div>
                                        {order.phone && (
                                            <div>
                                                <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">Phone</span>
                                                <p className="text-zinc-700 dark:text-zinc-300 font-medium mt-1">{order.phone}</p>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default OrderHistory;
