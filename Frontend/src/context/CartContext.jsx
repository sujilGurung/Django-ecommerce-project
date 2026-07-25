import { Children, createContext, useContext, useState, useEffect, createRef } from "react";
import { authFetch, getAccessToken } from "../utils/auth";

const CartContext = createContext();

export const CartProvider = ({children}) => {
    const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;
    const [cartItems, setCartItems] = useState([]);
    const [total, setTotal] = useState(0);

    //Fetch Cart from BE
    const fetchCart = async () => {
        try {
            const res = await authFetch(`${BASEURL}/api/cart/`);
            const data = await res.json();
            setCartItems(data.items || []);
            setTotal(data.total || 0);
        } catch (error) {
            console.error("Error fetching cart:", error);
        }
    };

    useEffect(() => {
        if (getAccessToken()) {
            fetchCart();
        }
    }, []);

    //Add product to Cart with color & size
    const addtocart = async (productId, color = "", size = "") => {
        try {
            const res = await authFetch(`${BASEURL}/api/cart/add/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ product_id: productId, color, size }),
            });
            const data = await res.json();
            if (!res.ok) {
                alert(data.error || "Unable to add product to cart.");
                return false;
            }
            fetchCart();
            return true;
        } catch (error) {
            console.error("error adding to cart:", error);
            return false;
        }
    };

    //Remove Product from cart
    const removeFromCart = async (itemId) => {
        try {
            await authFetch(`${BASEURL}/api/cart/remove/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ item_id: itemId }),
            });
            fetchCart();
        } catch (error) {
            console.error("error removing cart:", error);
        }
    };

    //Quantity Update to cart
    const updateQuantity = async (itemId, quantity) => {
        try {
            const res = await authFetch(`${BASEURL}/api/cart/update/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ item_id: itemId, quantity }),
            });
            const data = await res.json();
            if (!res.ok) {
                alert(data.error || "Unable to update quantity.");
            }
            fetchCart();
        } catch (error) {
            console.error("error updating quantity:", error);
        }
    }

    const clearCart = () => {
        setCartItems([]);
        setTotal(0);
    }

    return (
        <CartContext.Provider
            value={{ cartItems, total, addtocart, removeFromCart, updateQuantity, clearCart, fetchCart }}
        >
            {children}
        </CartContext.Provider>
    );

};

export const useCart = () => useContext(CartContext);