import React, { useState } from 'react';
import { ShoppingBag, Mail, Lock, User, Phone, ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { registerApi } from '../../services/authApi';

const SignUpPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // --- 1. Define Validation Schema with Yup ---
  const validationSchema = Yup.object({
    name: Yup.string()
      .min(2, "Name is too short")
      .required("Full Name is required"),
    email: Yup.string()
      .email("Please enter a valid email address")
      .matches(/^[^A-Z]*$/, "Email must not contain uppercase letters")
      .matches(/\.(com|in)$/, "Email must end with .com or .in")
      .required("Email is required"),
    phone: Yup.string()
      .matches(/^\d{10}$/, "Phone number must be exactly 10 digits")
      .required("Phone number is required"),
    password: Yup.string()
      .min(8, "Password must be at least 8 characters")
      .matches(/[A-Z]/, "Requires one uppercase letter")
      .matches(/[a-z]/, "Requires one lowercase letter")
      .matches(/[0-9]/, "Requires one number")
      .matches(/[!@#$%^&*(),.?":{}|<>]/, "Requires one symbol")
      .required("Password is required"),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref('password'), null], "Passwords do not match") // Pure frontend check
      .required("Please confirm your password"),
  });

  // --- 2. Initialize Formik ---
  const formik = useFormik({
    initialValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
    },
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      setLoading(true);
      toast.dismiss();
      const regToastId = toast.loading("Creating your account...");

      try {
        // Remove confirmPassword before sending to API (DB doesn't need it)
        const { confirmPassword, ...apiPayload } = values;
        
        const data = await registerApi(apiPayload);

        if (data.success) {
          toast.success("Registration successful! Please login.", { id: regToastId });
          navigate('/login');
        }
      } catch (error) {
        console.error("Registration Error:", error);
        const serverMessage = error.response?.data?.message || "Registration failed";
        toast.error(serverMessage, { id: regToastId });
      } finally {
        setLoading(false);
      }
    },
  });

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans text-slate-900">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center size-14 rounded-2xl bg-slate-900 text-white mb-4 shadow-xl shadow-slate-200">
            <ShoppingBag className="size-7" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight uppercase">Create Account</h1>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
          <form className="space-y-4" onSubmit={formik.handleSubmit} noValidate>
            
            {/* Full Name */}
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 px-1">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                <input 
                  type="text" 
                  {...formik.getFieldProps('name')}
                  className={`w-full bg-slate-50 border rounded-xl py-2.5 px-10 text-sm font-bold focus:outline-none transition-all ${
                    formik.touched.name && formik.errors.name ? 'border-red-500' : 'border-slate-200 focus:border-slate-900'
                  }`}
                  placeholder="Niranjan Kumar"
                />
              </div>
              {formik.touched.name && formik.errors.name && <p className="text-red-500 text-[10px] mt-1 font-bold ml-1">{formik.errors.name}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 px-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                <input 
                  type="email" 
                  {...formik.getFieldProps('email')}
                  className={`w-full bg-slate-50 border rounded-xl py-2.5 px-10 text-sm font-bold focus:outline-none transition-all ${
                    formik.touched.email && formik.errors.email ? 'border-red-500' : 'border-slate-200 focus:border-slate-900'
                  }`}
                  placeholder="niranjan@example.com"
                />
              </div>
              {formik.touched.email && formik.errors.email && <p className="text-red-500 text-[10px] mt-1 font-bold ml-1">{formik.errors.email}</p>}
            </div>

            {/* Password Row */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 px-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                  <input 
                    type="password" 
                    {...formik.getFieldProps('password')}
                    className={`w-full bg-slate-50 border rounded-xl py-2.5 px-10 text-sm font-bold focus:outline-none transition-all ${
                      formik.touched.password && formik.errors.password ? 'border-red-500' : 'border-slate-200 focus:border-slate-900'
                    }`}
                    placeholder="••••••••"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 px-1">Confirm</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                  <input 
                    type="password" 
                    {...formik.getFieldProps('confirmPassword')}
                    className={`w-full bg-slate-50 border rounded-xl py-2.5 px-10 text-sm font-bold focus:outline-none transition-all ${
                      formik.touched.confirmPassword && formik.errors.confirmPassword ? 'border-red-500' : 'border-slate-200 focus:border-slate-900'
                    }`}
                    placeholder="••••••••"
                  />
                </div>
              </div>
            </div>
            {(formik.errors.password || formik.errors.confirmPassword) && (formik.touched.password || formik.touched.confirmPassword) && (
              <p className="text-red-500 text-[10px] font-bold ml-1">{formik.errors.password || formik.errors.confirmPassword}</p>
            )}

            {/* Phone */}
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 px-1">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                <input 
                  type="tel" 
                  {...formik.getFieldProps('phone')}
                  className={`w-full bg-slate-50 border rounded-xl py-2.5 px-10 text-sm font-bold focus:outline-none transition-all ${
                    formik.touched.phone && formik.errors.phone ? 'border-red-500' : 'border-slate-200 focus:border-slate-900'
                  }`}
                  placeholder="9876543210"
                />
              </div>
              {formik.touched.phone && formik.errors.phone && <p className="text-red-500 text-[10px] mt-1 font-bold ml-1">{formik.errors.phone}</p>}
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-slate-900 text-white py-3.5 rounded-xl font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 group disabled:bg-slate-400 active:scale-95 mt-2"
            >
              {loading ? "Syncing..." : "Create Account"}
              {!loading && <ArrowRight className="size-5 group-hover:translate-x-1 transition-transform" />}
            </button>
          </form>
        </div>

        <p className="text-center mt-6 text-slate-500 text-[10px] font-black uppercase tracking-widest">
          Already have an account?{' '}
          <Link to="/login" className="text-slate-900 hover:underline">Sign In</Link>
        </p>
      </div>
    </div>
  );
};

export default SignUpPage;