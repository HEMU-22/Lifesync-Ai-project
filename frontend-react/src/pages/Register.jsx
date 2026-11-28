import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Toaster, toast } from "react-hot-toast";
import {
  MdPerson,
  MdEmail,
  MdLock,
  MdVisibility,
  MdVisibilityOff,
} from "react-icons/md";

import API from "../services/api";
import Background from "../components/Background";
import GlassCard from "../components/GlassCard";

function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const registerUser = async (e) => {
    e.preventDefault();

    try {
      const res = await API.post("/auth/signup", {
        name,
        email,
        password,
      });

      toast.success(res.data.message);

      setTimeout(() => {
        navigate("/");
      }, 1200);

    } catch (err) {
      toast.error(
        err.response?.data?.message || "Registration Failed"
      );
    }
  };

  return (
    <>
      <Toaster position="top-right" />

      <Background />

      <div className="min-h-screen flex items-center justify-center p-6">

        <GlassCard>

          <h1 className="text-4xl font-bold text-center text-white">
            🚀 Create Account
          </h1>

          <p className="text-center text-gray-300 mt-2">
            Join LifeSync AI
          </p>

          <form
            onSubmit={registerUser}
            className="space-y-5 mt-8"
          >

            {/* Name */}

            <div className="relative">

              <MdPerson
                className="absolute left-3 top-3 text-cyan-400"
                size={22}
              />

              <input
                type="text"
                placeholder="Full Name"
                className="w-full rounded-xl bg-white/10 border border-white/20 pl-10 pr-4 py-3 text-white outline-none"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />

            </div>

            {/* Email */}

            <div className="relative">

              <MdEmail
                className="absolute left-3 top-3 text-cyan-400"
                size={22}
              />

              <input
                type="email"
                placeholder="Email"
                className="w-full rounded-xl bg-white/10 border border-white/20 pl-10 pr-4 py-3 text-white outline-none"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

            </div>

            {/* Password */}

            <div className="relative">

              <MdLock
                className="absolute left-3 top-3 text-cyan-400"
                size={22}
              />

              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                className="w-full rounded-xl bg-white/10 border border-white/20 pl-10 pr-12 py-3 text-white outline-none"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-cyan-400"
              >
                {showPassword ? (
                  <MdVisibilityOff size={22} />
                ) : (
                  <MdVisibility size={22} />
                )}
              </button>

            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-cyan-500 hover:bg-cyan-400 transition py-3 font-semibold text-black"
            >
              Create Account
            </button>

          </form>

          <p className="text-center text-gray-300 mt-6">
            Already have an account?{" "}
            <Link
              to="/"
              className="text-cyan-400 hover:underline"
            >
              Login
            </Link>
          </p>

        </GlassCard>

      </div>
    </>
  );
}

export default Register;