import React, { useState, useRef } from 'react';
import { Mail, KeyRound, Lock, ArrowRight, CheckCircle2, ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { sendForgotPasswordOtpApi, resetPasswordWithOtpApi } from '../../services/authApi';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState('EMAIL'); // EMAIL -> OTP -> NEW_PASSWORD -> SUCCESS
  const [loading, setLoading] = useState(false);
  
  // Data State
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(new Array(6).fill(""));
  const [passwords, setPasswords] = useState({ newPassword: "", confirmPassword: "" });
  
  const inputRefs = useRef([]);

  // --- API Handlers ---

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    const tid = toast.loading("Sending recovery code...");
    try {
      const res = await sendForgotPasswordOtpApi(email);
      if (res.success) {
        toast.success("OTP sent to your email", { id: tid });
        setStep('OTP');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send OTP", { id: tid });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    const otpValue = otp.join("");
    if (otpValue.length < 6) return toast.error("Please enter full 6-digit code");
    setStep('NEW_PASSWORD'); // We verify on the final submit as per your API body
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      return toast.error("Passwords do not match");
    }

    setLoading(true);
    const tid = toast.loading("Resetting password...");
    try {
      const payload = {
        email,
        otp: otp.join(""),
        newPassword: passwords.newPassword,
        confirmPassword: passwords.confirmPassword
      };
      
      const res = await resetPasswordWithOtpApi(payload);
      if (res.success) {
        toast.success("Password reset successfully!", { id: tid });
        setStep('SUCCESS');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Reset failed", { id: tid });
    } finally {
      setLoading(false);
    }
  };

  // --- OTP Input Helpers ---
  const handleOtpChange = (element, index) => {
    if (isNaN(element.value)) return false;
    const newOtp = [...otp];
    newOtp[index] = element.value;
    setOtp(newOtp);
    if (element.value !== "" && index < 5) inputRefs.current[index + 1].focus();
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) inputRefs.current[index - 1].focus();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans">
      <div className="max-w-md w-full">
        
        {/* Progress Bar */}
        <div className="flex justify-center gap-2 mb-8">
          {['EMAIL', 'OTP', 'NEW_PASSWORD'].map((s, idx) => (
            <div key={s} className={`h-1.5 rounded-full transition-all duration-500 ${
                step === s || (idx === 0 && step !== 'EMAIL') || (idx === 1 && step === 'NEW_PASSWORD') || step === 'SUCCESS'
                ? 'w-8 bg-slate-900' : 'w-2 bg-slate-200'
            }`} />
          ))}
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl shadow-sm p-8 md:p-10 relative overflow-hidden">
          {step !== 'EMAIL' && step !== 'SUCCESS' && (
            <button onClick={() => setStep(step === 'OTP' ? 'EMAIL' : 'OTP')} className="absolute left-6 top-6 text-slate-400 hover:text-slate-900"><ArrowLeft className="size-5" /></button>
          )}

          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center size-14 rounded-2xl bg-slate-900 text-white mb-6 shadow-xl">
              {step === 'SUCCESS' ? <CheckCircle2 className="size-7" /> : <KeyRound className="size-7" />}
            </div>
            <h1 className="text-2xl font-black text-slate-900">
              {step === 'EMAIL' && "Reset Password"}
              {step === 'OTP' && "Verify OTP"}
              {step === 'NEW_PASSWORD' && "New Password"}
              {step === 'SUCCESS' && "All Set!"}
            </h1>
          </div>

          {/* Step 1: EMAIL */}
          {step === 'EMAIL' && (
            <form onSubmit={handleSendOtp} className="space-y-6">
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-slate-400" />
                <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-12 outline-none focus:border-slate-900 transition-all" />
              </div>
              <button disabled={loading} type="submit" className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2">
                {loading ? "Sending..." : "Send Recovery Code"} <ArrowRight className="size-5" />
              </button>
            </form>
          )}

          {/* Step 2: OTP */}
          {step === 'OTP' && (
            <form onSubmit={handleVerifyOtp} className="space-y-6">
              <div className="flex justify-between gap-2">
                {otp.map((data, index) => (
                  <input key={index} type="text" maxLength="1" ref={(el) => (inputRefs.current[index] = el)} value={data} onChange={(e) => handleOtpChange(e.target, index)} onKeyDown={(e) => handleKeyDown(e, index)} className="size-12 bg-slate-50 border border-slate-200 rounded-xl text-center text-lg font-black outline-none focus:border-slate-900 transition-all" />
                ))}
              </div>
              <button type="submit" className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2">
                Verify & Continue <ArrowRight className="size-5" />
              </button>
            </form>
          )}

          {/* Step 3: NEW PASSWORD */}
          {step === 'NEW_PASSWORD' && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <input required type="password" placeholder="New password" value={passwords.newPassword} onChange={(e) => setPasswords({...passwords, newPassword: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-6 outline-none focus:border-slate-900" />
              <input required type="password" placeholder="Confirm new password" value={passwords.confirmPassword} onChange={(e) => setPasswords({...passwords, confirmPassword: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 px-6 outline-none focus:border-slate-900" />
              <button disabled={loading} type="submit" className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold">
                {loading ? "Resetting..." : "Update Password"}
              </button>
            </form>
          )}

          {/* Step 4: SUCCESS */}
          {step === 'SUCCESS' && (
            <button onClick={() => navigate('/login')} className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold">
              Back to Login
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;