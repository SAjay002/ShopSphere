import OrderSuccessModal from "../components/OrderSuccessModal";
import CartPage from "../pages/CartPages/CartPage";
import CheckoutPage from "../pages/CartPages/CheckOutPage";


const CartRoutes = [
    { path:"/cart" , element: <CartPage/> },
    {path:"/checkout",element:<CheckoutPage/>},
     {path:"/ordersuccess",element:<OrderSuccessModal/>},
]

export {CartRoutes};