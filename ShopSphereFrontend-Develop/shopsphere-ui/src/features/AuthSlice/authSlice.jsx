import { createSlice } from '@reduxjs/toolkit'
import { act } from 'react'

const initialState={
    login:false,
    loading: true,
    userData:{
        name:"",
        email:"",
        role:"",
        userId:"",
        address: "",
        isVerified : false
    },
    sellerId:""
}

 const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setLogin:(state,action)=>{
        state.login=true
    },
    setLogout:(state,action)=>{
        state.login = false;
        state.sellerId = "";
        state.userData = initialState.userData;

    },
    setUserData:(state,action)=>{
        state.userData = {
        email: action.payload.email,
        name: action.payload.name,
        role: action.payload.role,
        userId: action.payload.userId,
        address: action.payload.address || action.payload.Address || "",
        isVerified: action.payload.isVerified
    };
    },
    setLoading: (state, action) => {
    state.loading = action.payload;
    },
    setSellerId : (state,action) =>{
        state.sellerId = action.payload
    }
  },
})

export const {setLogin,setLogout,setUserData,setLoading,setSellerId} =authSlice.actions

export default authSlice.reducer
