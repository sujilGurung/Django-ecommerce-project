import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { authFetch } from "../utils/auth";

function OrderDetail() {
    const { id } = useParams();
    const BASE = import.meta.env.VITE_DJANGO_BASE_URL;
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const res = await authFetch(`${BASE}/api/orders/${id}/`);
                if (res.ok) {
                    const data = await res.json();
                    setOrder(data);
                } else {
                    setError("Order not found or you don't have permission to view it.");
                }
            } catch (err) {
                console.error("Error fetching order:", err);
                setError("An error occurred while fetching the order details.");
            } finally {
                setLoading(false);
            }
        };
        fetchOrder();
    }, [BASE, id]);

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

    if (error || !order) {
        return (
            <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 pt-32 pb-16 px-6 text-center transition-colors duration-300">
                <div className="max-w-md mx-auto bg-white dark:bg-zinc-900 p-8 rounded-3xl border border-zinc-200/50 dark:border-zinc-800/50 shadow-sm">
                    <svg className="w-16 h-16 mx-auto text-red-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    <h2 className="text-xl font-bold text-zinc-900 dark:text-white">{error || "Order Not Found"}</h2>
                    <Link to="/orders" className="inline-block mt-6 bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 px-6 py-2.5 rounded-xl font-semibold shadow hover:bg-zinc-800 dark:hover:bg-zinc-100 transition">
                        Back to Orders
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300 pt-28 pb-16">
            <div className="max-w-4xl mx-auto px-6">
                
                {/* Back Link */}
                <Link to="/orders" className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors mb-6">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                    Back to Order History
                </Link>

                <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight flex items-center gap-3">
                            Order #{order.id}
                        </h1>
                        <p className="text-zinc-500 dark:text-zinc-400 mt-2">Placed on {formatDate(order.created_at)}</p>
                    </div>
                    <span className="inline-flex w-max text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-3 py-1.5 rounded-full">
                        {order.payment_method}
                    </span>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Left Column: Items */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 rounded-3xl p-6 shadow-sm">
                            <h2 className="text-lg font-bold text-zinc-900 dark:text-white mb-4">Items Ordered</h2>
                            <div className="space-y-4">
                                {order.items.map((item) => (
                                    <div key={item.id} className="flex flex-col sm:flex-row sm:items-center gap-4 py-4 border-b border-zinc-100 dark:border-zinc-800/50 last:border-0 last:pb-0">
                                        {item.product_image && (
                                            <img
                                                src={`${BASE}${item.product_image}`}
                                                alt={item.product_name}
                                                className="w-20 h-20 object-cover rounded-xl bg-zinc-100 dark:bg-zinc-800 shadow-sm flex-shrink-0"
                                            />
                                        )}
                                        <div className="flex-1 min-w-0">
                                            <Link to={`/products/${item.product}`} className="text-base font-bold text-zinc-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors line-clamp-1">
                                                {item.product_name}
                                            </Link>
                                            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                                                Qty: {item.quantity}
                                                {(item.color || item.size) && (
                                                    <span className="ml-2 font-medium text-zinc-400 dark:text-zinc-500">
                                                        ({[item.color, item.size].filter(Boolean).join(" / ")})
                                                    </span>
                                                )}
                                            </p>
                                        </div>
                                        <p className="text-base font-bold text-zinc-900 dark:text-white flex-shrink-0">
                                            £{item.price}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Order Summary & Info */}
                    <div className="space-y-6">
                        {/* Order Summary */}
                        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 rounded-3xl p-6 shadow-sm">
                            <h2 className="text-lg font-bold text-zinc-900 dark:text-white mb-4">Order Summary</h2>
                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                                    <span>Subtotal</span>
                                    <span>£{order.total_price}</span>
                                </div>
                                <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                                    <span>Shipping</span>
                                    <span>£0.00</span>
                                </div>
                                <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800/50 flex justify-between items-center">
                                    <span className="text-base font-bold text-zinc-900 dark:text-white">Total</span>
                                    <span className="text-xl font-black text-indigo-600 dark:text-indigo-400">£{order.total_price}</span>
                                </div>
                            </div>
                        </div>

                        {/* Shipping Details */}
                        {order.address && (
                            <div className="bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 rounded-3xl p-6 shadow-sm">
                                <h2 className="text-lg font-bold text-zinc-900 dark:text-white mb-4">Shipping Details</h2>
                                <div className="text-sm space-y-4">
                                    <div>
                                        <span className="block text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-1">Recipient</span>
                                        <p className="text-zinc-700 dark:text-zinc-300 font-medium">{order.name}</p>
                                    </div>
                                    <div>
                                        <span className="block text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-1">Address</span>
                                        <p className="text-zinc-700 dark:text-zinc-300">{order.address}</p>
                                    </div>
                                    {order.phone && (
                                        <div>
                                            <span className="block text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-1">Phone Number</span>
                                            <p className="text-zinc-700 dark:text-zinc-300">{order.phone}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                </div>
            </div>
        </div>
    );
}

export default OrderDetail;
