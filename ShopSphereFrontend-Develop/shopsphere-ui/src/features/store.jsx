import { configureStore } from '@reduxjs/toolkit'
import authReducer from "../features/AuthSlice/authSlice.jsx"
import productReducer from '../features/ProductSlice/productSlice.jsx'
const store = configureStore({
  reducer: {
    auth:authReducer,
    searchBarQuery:productReducer
  },
})

export default store;