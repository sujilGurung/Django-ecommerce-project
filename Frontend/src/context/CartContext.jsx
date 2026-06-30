import { Children, createContext, useContext, useState, useEffect } from "react";

const CartContext = createContext();

export const CartProvider = ({children}) => {
    const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;
    const [cartItems, setCartItems] = useState([]);
    const [total, setTotal] = useState(0);

    //Fetch Cart from BE
    const fetchCart= async () => {
        try {
            const res = await fetch(`${BASEURL}/api/cart`)
            if(!res.ok){
                throw new error("Failed to fetch cart");

            }
            const data = await res.json();
            setCartItems(data.item || [])
            setTotal(data.total || 0);

        } catch (error) {
            console.error("Error fetching cart:", error);
        }
    }
    useEffect(() => {
        fetchCart();
    }, []);

    //Add product to Cart
    const addtocart = async (product) => {
        try{
            await fetch(`${BASEURL}/api/add`, {
                method:"POST",
                header:{
                    "Content-Type": "application/json",
            },
            body: JSON.stringify({productid: productID}),
        });
        fetchCart();
        } catch (error) {
            console.error("error adding to cart:", error);
        }
    
    }
    //Remove Product from cart
    const removeFromCart = async (itemID) => {
        try{
            await fetch(`${BASEURL}/api/cart/remove`, {
                method: "POST",
                header: {
                    "Content-type": "application/json",
                },
                body: JSON.stringify({itemid: itemID}),
            });
            fetchCart();
        } catch (error) {
            console.error("error removing cart:", error);
        }
    }
    //Quantity Upate to cart
    const updateQuantity = async (itemID, quantity) => {
        try{
            await fetch(`$(BASEURL)/api/cart/update`, {
                method:"POST",
                header:{
                    "Content-type": "application/json",
                },
                body: JSON.stringify({item_id: itemID, quantity}),
            });
            fetchCart();
        }  catch (error){
                console.error("error updating quantity:", error);
        }
    }
       
    return (
        <CartContext.Provider
        value={{cartItems, addtocart, removeFromCart, updateQuantity}}>{children}
        </CartContext.Provider>
    );

};

export const useCart = () => useContext(CartContext);