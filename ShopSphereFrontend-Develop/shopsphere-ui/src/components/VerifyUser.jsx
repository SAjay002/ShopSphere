import React, { useState, useRef, useEffect } from 'react';
import { ShieldCheck, ArrowRight, RefreshCcw, ArrowLeft } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { verifyOtpApi, sendOtpApi } from '../services/authApi';
import { setUserData } from '../features/AuthSlice/authSlice';
import { useSelector, useDispatch } from 'react-redux';

const VerifyUser = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { userData } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  // Get email from previous step (Signup or Login)
  const email = location.state?.email || "";

  const [otp, setOtp] = useState(new Array(6).fill(""));
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const inputRefs = useRef([]);

  // --- 1. THE INITIAL CALL FUNCTION ---
  const sendInitialOtp = async () => {
    
    const tid = toast.loading("Initializing security code...");
    try {
      const res = await sendOtpApi(email);
      if (res.success) {
        toast.success("Verification code sent to your email!", { id: tid });
      }
    } catch (err) {
      toast.error("Failed to send initial code. Please click resend.", { id: tid });
    }
  };

  const hasFetched = useRef(false); // Track if we've already sent the OTP

  useEffect(() => {
    if (!email) {
      navigate('/login');
    } else if (!hasFetched.current) {
      // ONLY run this if hasFetched is still false
      sendInitialOtp();
      hasFetched.current = true; // Set to true so the second mount is ignored
    }
  }, [email]);

  const handleOtpChange = (element, index) => {
    if (isNaN(element.value)) return false;
    const newOtp = [...otp.map((d, idx) => (idx === index ? element.value : d))];
    setOtp(newOtp);
    if (element.value !== "" && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    const otpValue = otp.join("");
    if (otpValue.length < 6) {
      return toast.error("Please enter the full 6-digit code");
    }
    setLoading(true);
    const tid = toast.loading("Verifying your account...");
    try {
      const res = await verifyOtpApi({ email, otp: otpValue });
      if (res.success) {
        dispatch(setUserData({ 
          ...userData, 
          isVerified: "true" 
        }));
        toast.success("Account verified successfully!", { id: tid });
        navigate('/products');
      }
    } catch (err) {
      const msg = err.response?.data?.message || "Verification failed. Try again.";
      toast.error(msg, { id: tid });
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setResendLoading(true);
    const tid = toast.loading("Resending code...");
    try {
      const res = await sendOtpApi(email);
      if (res.success) {
        toast.success("New code sent to your email!", { id: tid });
        setOtp(new Array(6).fill(""));
        inputRefs.current[0].focus();
      }
    } catch (err) {
      toast.error("Failed to resend. Please try again later.", { id: tid });
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans">
      <div className="max-w-md w-full">
        <div className="bg-white border border-slate-200 rounded-[2.5rem] shadow-sm p-8 md:p-10 relative overflow-hidden">
          <button
            onClick={() => navigate('/login')}
            className="absolute left-6 top-8 text-slate-400 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="size-5" />
          </button>

          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center size-16 rounded-2xl bg-slate-900 text-white mb-6 shadow-xl shadow-slate-200">
              <ShieldCheck className="size-8" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">
              Verify Account
            </h1>
            <p className="text-slate-500 mt-3 text-sm leading-relaxed px-2">
              We've sent a 6-digit security code to <br />
              <span className="text-slate-900 font-bold">{email}</span>
            </p>
          </div>

          <form onSubmit={handleVerify} className="space-y-8">
            <div className="flex justify-between gap-2">
              {otp.map((data, index) => (
                <input
                  key={index}
                  type="text"
                  maxLength="1"
                  ref={(el) => (inputRefs.current[index] = el)}
                  value={data}
                  onChange={(e) => handleOtpChange(e.target, index)}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                  className="size-12 md:size-14 bg-slate-50 border border-slate-200 rounded-xl text-center text-xl font-black text-slate-900 focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5 outline-none transition-all"
                />
              ))}
            </div>

            <div className="space-y-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 active:scale-[0.98] disabled:opacity-50"
              >
                {loading ? "Verifying..." : "Verify & Continue"}
                {!loading && <ArrowRight className="size-5" />}
              </button>

              <button
                type="button"
                onClick={handleResendOtp}
                disabled={resendLoading || loading}
                className="w-full flex items-center justify-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors py-2 disabled:opacity-30"
              >
                <RefreshCcw className={`size-4 ${resendLoading ? 'animate-spin' : ''}`} />
                {resendLoading ? "Resending..." : "Resend Code"}
              </button>
            </div>
          </form>
        </div>
        <p className="text-center mt-8 text-slate-400 text-xs font-medium uppercase tracking-widest">
          Secure Verification by ShopSphere
        </p>
      </div>
    </div>
  );
};

export default VerifyUser;