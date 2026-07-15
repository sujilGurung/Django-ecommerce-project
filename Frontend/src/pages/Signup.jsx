import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

function Signup() {
  const BASE = import.meta.env.VITE_DJANGO_BASE_URL;
  const [form, setForm] = useState({ username: "", email: "", password: "", password2: "" });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setMessage("");
    setLoading(true);
    try {
      const res = await fetch(`${BASE}/api/register/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (res.ok) {
        setMessage("Account created. Redirecting to login...");
        setTimeout(() => nav("/login"), 1200);
      } else {
        setMessage(data.username || data.password || JSON.stringify(data));
        setLoading(false);
      }
    } catch (err) {
      console.error(err);
      setMessage("Signup failed");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex justify-center items-center p-6 transition-colors duration-300 pt-32 pb-16">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/50 p-8 rounded-3xl shadow-xl w-full max-w-md transition-colors duration-300">
        <header className="mb-6 text-center">
          <span className="text-4xl">✨</span>
          <h2 className="text-3xl font-extrabold text-zinc-900 dark:text-white mt-4 tracking-tight">Create Account</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2">Join us to experience premium online shopping.</p>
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
              className="w-full px-4 py-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200/60 dark:border-zinc-700/60 text-zinc-850 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-600/40 dark:focus:ring-indigo-500/40 focus:border-indigo-600 dark:focus:border-indigo-500 transition-all text-sm font-medium"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-2">Email Address</label>
            <input
              name="email"
              type="email"
              onChange={handleChange}
              value={form.email}
              placeholder="you@example.com"
              required
              className="w-full px-4 py-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200/60 dark:border-zinc-700/60 text-zinc-850 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-600/40 dark:focus:ring-indigo-500/40 focus:border-indigo-600 dark:focus:border-indigo-500 transition-all text-sm font-medium"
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
              className="w-full px-4 py-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200/60 dark:border-zinc-700/60 text-zinc-850 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-600/40 dark:focus:ring-indigo-500/40 focus:border-indigo-600 dark:focus:border-indigo-500 transition-all text-sm font-medium"
            />
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-2">Confirm Password</label>
            <input
              name="password2"
              type="password"
              onChange={handleChange}
              value={form.password2}
              placeholder="••••••••"
              required
              className="w-full px-4 py-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200/60 dark:border-zinc-700/60 text-zinc-850 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-600/40 dark:focus:ring-indigo-500/40 focus:border-indigo-600 dark:focus:border-indigo-500 transition-all text-sm font-medium"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 dark:bg-indigo-500 text-white py-3.5 rounded-2xl hover:bg-indigo-700 dark:hover:bg-indigo-600 transition shadow-md hover:shadow-lg font-bold flex items-center justify-center gap-2 mt-6 cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Creating Account...
              </>
            ) : (
              "Create Account"
            )}
          </button>
        </form>

        {message && (
          <p className={`mt-4 text-center text-sm font-semibold ${message.includes("created") ? "text-green-600 dark:text-green-400" : "text-red-500"}`}>
            {message}
          </p>
        )}

        <div className="mt-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
          Already have an account?{" "}
          <Link to="/login" className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline">
            Login
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Signup;