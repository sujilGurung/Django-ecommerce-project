import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { getAccessToken } from "../utils/auth";


function ProductDetail() {
    const { id } = useParams();
    const BASE_URL = import.meta.env.VITE_DJANGO_BASE_URL;
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const {addtocart} = useCart();
    const navigate = useNavigate();
    useEffect(() => {
        if (!id) return;
        fetch(`${BASE_URL}/api/products/${id}`)
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to fetch product details");
                }
                return response.json();
            })
            .then((data) => {
                setProduct(data);
                setLoading(false);
            })
            .catch((error) => {
                setError(error.message);
                setLoading(false);
            });
    }, [id, BASE_URL]);

    if (loading) {
        return <div>Loading...</div>;
    }
    if (error) {
        return <div>Error: {error}</div>;       
    }      
    if (!product) {
        return <div>No product found</div>;
    }

    const handleAddToCart = () => {
        if(!getAccessToken()){
            navigate("/login");
            return;
        }
        addtocart(product.id);
    }
    return (
        <div className="min-h-screen bg-gray-100 flex justify-center items-center py-10">   
            <div className="bg-white shadow-lg rounded-2xl p-8 max-w-3xl w-full">
                <div className="flex flex-col md:flex-row gap-8">
                    <img
                        src={`${product.image}`}
                        alt={product.name}
                        className="w-full md:w-1/2 h-auto object-cover rounded-lg"
                    />
                    <div className="flex-1">
                        <h1 className="text-3xl font-bold text-gray-800 mb-2">
                            {product.name}
                        </h1>
                        <p className="text-gray-600 mb-4">{product.description}</p>
                        <p className="text-xl text-green-500 font-bold mb-5">£{product.price}</p>
                        <button onClick={handleAddToCart} className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition">Add to Cart</button>
                     
                            <div className="mt-4">
                                <a
                                href="/"
                                className="text-blue-600 hover:underline">
                                    &larr;Back to home
                                    </a>    
                             </div>
                             </div>
                </div>
            </div>
        </div>
    );
}
export default ProductDetail;


   
