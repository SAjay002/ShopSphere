import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useFormik } from 'formik';
import * as Yup from 'yup'; // For validation schema
import { loginApi, whoamiApi } from '../../services/authApi';
import { useDispatch } from 'react-redux';
import { setLogin, setUserData } from '../../features/AuthSlice/authSlice';

const LoginPage = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // --- 1. Define Validation Schema with Yup ---
  const validationSchema = Yup.object({
    email: Yup.string()
      .email("Please enter a valid email address")
      // Ensures the first character is a lowercase letter
      .matches(/^[^A-Z]*$/, "Email must not contain uppercase letters")
      .matches(/\.com$/, "Email must end with .com")
      .required("Email is required"),
      
    password: Yup.string()
      .min(6, "Password must be at least 6 characters")
      .required("Password is required")
      // Check for at least one uppercase letter
      .matches(/[A-Z]/, "Password must contain at least one uppercase letter")
      // Check for at least one lowercase letter
      .matches(/[a-z]/, "Password must contain at least one lowercase letter")
      // Check for at least one number
      .matches(/[0-9]/, "Password must contain at least one number")
      // Check for at least one special character/symbol
      .matches(/[!@#$%^&*(),.?":{}|<>]/, "Password must contain at least one symbol"),
  });

  // --- 2. Initialize Formik ---
  const formik = useFormik({
    initialValues: {
      email: '',
      password: '',
    },
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      setLoading(true);
      // toast.dismiss();
      const loginToastId = toast.loading("Authenticating...");

      try {
        const data = await loginApi(values); // Using formik values

        if (data.success) {
          dispatch(setLogin());
          toast.loading("Fetching your profile...", { id: loginToastId });

          const profileResponse = await whoamiApi();

          if (profileResponse.success) {
            const user = profileResponse.data;
            dispatch(setUserData(user));

            // toast.dismiss(loginToastId);
            // toast.success(`Welcome back, ${user.name}!`);
            toast.success(`Welcome back, ${user.name}!`, { id: loginToastId });

            const routes = {
              Customer: '/products',
              Admin: '/adminpage',
              Logistics: '/logisticDashboard',
              MarketOps: '/marketops',
              Seller: '/sellerpage'
            };
            navigate(routes[user.role] || '/');
          }
        }
      } catch (error) {
        console.error("Login Error:", error);
        const serverMessage = error.response?.data?.message;
        const status = error.response?.status;

        if (status === 403 || status === 423) {
          toast.error(serverMessage || "Account is temporarily locked.", { 
            id: loginToastId,
            duration: 5000 
          });
        } else if (status === 401) {
          toast.error(serverMessage || "Invalid Email or Password", { id: loginToastId });
        } else {
          toast.error(serverMessage || "An error occurred during login.", { id: loginToastId });
        }
      } finally {
        setLoading(false);
      }
    },
  });

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black text-slate-900">Welcome Back</h1>
          <p className="text-slate-500 mt-2">Log in to your account</p>
        </div>
        
        <form className="space-y-5" onSubmit={formik.handleSubmit} noValidate>
          {/* Email Input */}
          <div>
            <input 
              type="email" 
              name='email'
              placeholder="Email Address" 
              className={`w-full bg-slate-50 border rounded-xl py-3 px-4 focus:outline-none transition-all disabled:opacity-50 ${
                formik.touched.email && formik.errors.email ? 'border-red-500' : 'border-slate-200'
              }`}
              {...formik.getFieldProps('email')}
              disabled={loading}
            />
            {formik.touched.email && formik.errors.email && (
              <p className="text-red-500 text-xs mt-1 ml-1 font-bold">{formik.errors.email}</p>
            )}
          </div>

          {/* Password Input */}
          <div className="space-y-2">
            <input 
              type="password" 
              placeholder="Password" 
              name='password'
              className={`w-full bg-slate-50 border rounded-xl py-3 px-4 focus:outline-none transition-all disabled:opacity-50 ${
                formik.touched.password && formik.errors.password ? 'border-red-500' : 'border-slate-200'
              }`}
              {...formik.getFieldProps('password')}
              disabled={loading}
            />
            {formik.touched.password && formik.errors.password && (
              <p className="text-red-500 text-xs mt-1 ml-1 font-bold">{formik.errors.password}</p>
            )}
            <div className="flex justify-end px-1">
              <Link 
                to="/forgotpassword" 
                className="text-xs font-bold text-slate-400 hover:text-slate-900 transition-colors"
              >
                Forgot Password?
              </Link>
            </div>
          </div>

          <button 
            type='submit' 
            disabled={loading}
            className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 disabled:bg-slate-400"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-slate-500 text-sm">
            Don't have an account? 
            <Link to="/signup" className="ml-2 text-slate-900 font-bold hover:underline">
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;