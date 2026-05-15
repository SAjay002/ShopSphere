import React, { useEffect } from 'react'
import AppRoutes from './routes/AppRoutes'
import Navbar from './components/NavBar'
import Footer from './components/Footer'
import { Toaster } from 'react-hot-toast'
import { Provider } from 'react-redux'
import store from './features/store'
import { useSelector, useDispatch } from 'react-redux'
import { setUserData, setLogin, setLogout, setLoading, setSellerId } from './features/AuthSlice/authSlice'
import { whoamiApi, sellerIdApi } from './services/authApi'
import { useNavigate } from 'react-router-dom'
import VerifyUser from './components/VerifyUser'

export default function App() {
  const { loading, login } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const isUser = async () => {
    try {
      const whoamiResponse = await whoamiApi();

      if (whoamiResponse?.success) {

        const userData = whoamiResponse.data;
        const userId = userData.userId;

        dispatch(setUserData(userData));
        console.log(userData);
        if (userData.role === "Seller") {
          try {
            const sellerResponse = await sellerIdApi(userId);
            console.log("Seller Details:", sellerResponse.data);
            dispatch(setSellerId(sellerResponse.data));
            dispatch(setLogin());

          } catch (sellerErr) {
            // console.error("Could not fetch seller details", sellerErr);
             dispatch(setUserData(userData));
            // dispatch(setLogin());
          }
        } else {
          dispatch(setUserData(userData));
          //dispatch(setLogin());
        }

        dispatch(setLogin());
      }
    } catch (error) {
      console.error("Auth failed:", error);
      dispatch(setLogout());
    } finally {
      dispatch(setLoading(false));
    }
  };

  useEffect(() => { isUser(); }, [login]);


  if (loading) return
  <div className="h-screen flex items-center justify-center">Loading ShopSphere...</div>;

  return (
    <>
      <Toaster />
      <Navbar />
      <AppRoutes />
      <Footer />
    </>
  );
}
