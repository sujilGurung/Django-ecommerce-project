import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { saveToken } from "../utils/auth";
import { useCart } from "../context/CartContext";

function Login() {
    const BASE = import.meta.env.VITE_DJANGO_BASE_URL;
    const [form, setForm] = useState({
        username: "",
        password: ""
    });
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { fetchCart } = useCart();

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");
        try {
            const response = await fetch(`${BASE}/api/token/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(form),
            });
            const data = await response.json();
            if (response.ok) {
                saveToken(data);
                fetchCart();
                setMessage("Login successful!");
                setTimeout(() => {
                    navigate("/");
                }, 800);
            } else {
                setMessage(data.detail || "Login failed. Please check your credentials.");
                setLoading(false);
            }
        } catch (error) {
            setMessage("Network error. Please try again later.");
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex justify-center items-center p-6 transition-colors duration-300 pt-32 pb-16">
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 p-8 rounded-3xl shadow-xl w-full max-w-md transition-colors duration-300">
                <header className="mb-6 text-center">
                    <svg className="w-12 h-12 mx-auto text-indigo-600 dark:text-indigo-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                    <h1 className="text-3xl font-extrabold text-zinc-900 dark:text-white mt-4 tracking-tight">Welcome Back</h1>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2">Sign in to manage your cart and checkout.</p>
                </header>

                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Username */}
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-2">Username</label>
                        <input
                            name="username"
                            type="text"
                            onChange={handleChange}
                            value={form.username}
                            placeholder="username"
                            required
                            className="w-full px-4 py-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200/60 dark:border-zinc-700/60 text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-600/40 dark:focus:ring-indigo-500/40 focus:border-indigo-600 dark:focus:border-indigo-500 transition-all text-sm font-medium"
                        />
                    </div>

                    {/* Password */}
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-2">Password</label>
                        <input
                            name="password"
                            type="password"
                            onChange={handleChange}
                            value={form.password}
                            placeholder="••••••••"
                            required
                            className="w-full px-4 py-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200/60 dark:border-zinc-700/60 text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-600/40 dark:focus:ring-indigo-500/40 focus:border-indigo-600 dark:focus:border-indigo-500 transition-all text-sm font-medium"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 py-3.5 rounded-2xl hover:bg-zinc-800 dark:hover:bg-zinc-100 transition shadow-md hover:shadow-lg font-bold flex items-center justify-center gap-2 mt-6 cursor-pointer disabled:opacity-50"
                    >
                        {loading ? (
                            <>
                                <div className="w-5 h-5 border-2 border-zinc-900 dark:border-white border-t-transparent rounded-full animate-spin"></div>
                                Signing In...
                            </>
                        ) : (
                            "Sign In"
                        )}
                    </button>
                </form>

                {message && (
                    <p className={`mt-4 text-center text-sm font-semibold ${message.includes("successful") ? "text-green-600 dark:text-green-400" : "text-red-500"}`}>
                        {message}
                    </p>
                )}

                <div className="mt-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
                    Don't have an account?{" "}
                    <Link to="/signup" className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline">
                        Sign Up
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default Login;
