import { Link } from "react-router-dom";

function ProductCard({ product }) {
    const BASE_URL = import.meta.env.VITE_DJANGO_BASE_URL;
    return (
        <Link to={`/products/${product.id}`}>
        <div className="bg-white rounded-xl shadow-md hover:shadow-lg hover:scale-[1.02] transition-transform p-4 cursor-pointer">
            <img
                src={`${BASE_URL}${product.image}`}
                alt={product.name}
                className="w-full h-48 object-cover rounded-md"
            />
            <h2 className="text-xl font-semibold text-gray-800 truncate">{product.name}</h2>
            <p className="text-gray-600 font-medium">£{product.price}</p>
            </div>
        </Link>
    )
}

export default ProductCard;