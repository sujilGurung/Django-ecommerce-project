import {useState} from "react";
import {useNavigate} from "react-router-dom";
import { saveToken } from "../utils/auth";

function Login(){
    const BASE = import.meta.env.VITE_DJANGO_BASE_URL;
    const [form, setForm] = useState({
        username:"",
        password:""
    });
    const [message, setMessage] = useState("");
    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm({
            ...form, [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch(`${BASE}/api/token/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(form),
            });
            if (!response.ok) throw new Error("Login failed");
            const data = await response.json();
            if (response.ok){
            saveToken(data);
            setMessage("Login successful!");
            setTimeout(() => {
                navigate("/");
            }, 800);
        } else {
            setMessage(data.detail || "Login failed. Please check your credentials.");
        }
    } catch (error) {
        setMessage("Network error. Please try again later.");
    }
};
    return (
        <div className="min-h-screen bg-gray-100 flex justify-center items-center p-6">
            <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md">
                <h1 className="text-2xl font-bold text-center mb-6">Login</h1>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                        name="username"
                        onChange={handleChange}
                        value={form.username}
                        placeholder="Username"
                        required
                        className="w-full p-2 border rounded"
                    />
                    <input
                        name="password"
                        type="password"
                        onChange={handleChange}
                        value={form.password}
                        placeholder="Password"
                        required
                        className="w-full p-2 border rounded"
                    />
                    <button type="submit" className="w-full p-2 bg-blue-500 text-white rounded">
                        Login
                    </button>
                </form>
                {message && <p className="mt-4 text-center text-red-500">{message}</p>}
                <div className="mt-4 text-center">
                    Dont have an account? {""}
                    <a href="signup" className="text-blue-500 hover:underline">Sign Up</a>
            </div>
        </div>
         </div>
    )
}

export default Login;
