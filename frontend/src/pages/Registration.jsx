import React from 'react'
import Logo from "../assets/logo.png"
import { useNavigate } from 'react-router-dom'
import google from '../assets/google.png'
import { IoEyeOutline } from "react-icons/io5";
import { IoEye } from "react-icons/io5";
import { useState } from 'react';
import { useContext } from 'react';
import { authDataContext } from '../context/authContext';
import axios from 'axios'
import { signInWithPopup } from 'firebase/auth';
import { auth, provider } from '../../utils/Firebase';
import { userDataContext } from '../context/UserContext';
import { toast } from 'react-toastify';
import Loading from '../component/Loading';

function Registration() {
    let [show,setShow] = useState(false)
    let {serverUrl} = useContext(authDataContext)
    let [name,setName] = useState("")
    let [email,setEmail] = useState("")
    let [password,setPassword] = useState("")
    let {userdata , getCurrentUser} = useContext(userDataContext)
    let [loading,setLoading] = useState(false)

    let navigate = useNavigate()

    const handleSignup = async (e) => {
        setLoading(true)
        e.preventDefault()
        try {
         const result = await axios.post(serverUrl + '/api/auth/registration',{
            name,email,password
         },{withCredentials:true})
            getCurrentUser()
            navigate("/")
            toast.success("User Registration Successful")
            console.log(result.data)
            setLoading(false)

        } catch (error) {
            console.log(error)
            toast.error("User Registration Failed")
        }
    }

    const googleSignup = async () => {
        try {
            const response = await signInWithPopup(auth , provider)
            let user = response.user
            let name = user.displayName;
            let email = user.email

            const result = await axios.post(serverUrl + "/api/auth/googlelogin" ,{name , email} , {withCredentials:true})
            console.log(result.data)
            getCurrentUser()
            navigate("/")
            toast.success("User Registration Successful")

        } catch (error) {
            console.log(error)
            toast.error("User Registration Failed")
        }
        
    }
  
  return (
    <div className='min-h-screen w-full bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 text-white flex flex-col items-center justify-center relative overflow-hidden'>
      {/* Anime-style animated background elements */}
      <div className='absolute inset-0 overflow-hidden'>
        {/* Main floating orbs with anime colors */}
        <div className='absolute -top-20 sm:-top-32 -right-20 sm:-right-32 w-48 h-48 sm:w-96 sm:h-96 bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-600 rounded-full mix-blend-screen filter blur-2xl opacity-80 animate-pulse'></div>
        <div className='absolute -bottom-20 sm:-bottom-32 -left-20 sm:-left-32 w-48 h-48 sm:w-96 sm:h-96 bg-gradient-to-br from-pink-400 via-rose-500 to-orange-500 rounded-full mix-blend-screen filter blur-2xl opacity-80 animate-pulse delay-1000'></div>
        <div className='absolute top-1/4 right-1/4 w-32 h-32 sm:w-64 sm:h-64 bg-gradient-to-br from-violet-400 via-fuchsia-500 to-pink-500 rounded-full mix-blend-screen filter blur-xl opacity-70 animate-pulse delay-500'></div>
        
        {/* Additional anime sparkle effects */}
        <div className='absolute top-1/3 left-1/3 w-16 h-16 sm:w-32 sm:h-32 bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full mix-blend-screen filter blur-lg opacity-60 animate-bounce'></div>
        <div className='absolute bottom-1/3 right-1/3 w-12 h-12 sm:w-24 sm:h-24 bg-gradient-to-r from-yellow-400 to-amber-500 rounded-full mix-blend-screen filter blur-md opacity-50 animate-ping'></div>
        
        {/* Magical floating particles */}
        <div className='absolute top-20 left-1/4 w-2 h-2 bg-cyan-300 rounded-full animate-ping delay-300'></div>
        <div className='absolute top-1/2 right-20 w-1 h-1 bg-pink-300 rounded-full animate-pulse delay-700'></div>
        <div className='absolute bottom-1/4 left-1/2 w-3 h-3 bg-violet-300 rounded-full animate-bounce delay-1000'></div>
        <div className='absolute top-3/4 left-20 w-2 h-2 bg-emerald-300 rounded-full animate-ping delay-1500'></div>
      </div>

      {/* Anime-style header */}
      <div className='absolute top-0 w-full h-16 sm:h-20 flex items-center justify-start px-4 sm:px-8 gap-2 sm:gap-3 cursor-pointer z-10' onClick={()=>navigate("/")}>
        <div className='relative'>
          <img className='w-8 h-8 sm:w-10 sm:h-10 rounded-full shadow-2xl border-2 border-cyan-400/50' src={Logo} alt="" />
          <div className='absolute inset-0 rounded-full bg-gradient-to-r from-cyan-400 to-purple-500 opacity-30 animate-pulse'></div>
        </div>
        <h1 className='text-lg sm:text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 drop-shadow-lg'>
          ✨ The OutfitHuv ✨
        </h1>
      </div>

      {/* Main Content */}
      <div className='flex flex-col items-center justify-center gap-6 sm:gap-8 z-10 mt-16 sm:mt-16 px-4'>
        {/* Anime-style title section */}
        <div className='text-center space-y-2 sm:space-y-3'>
          <div className='relative'>
            <h2 className='text-3xl sm:text-4xl lg:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 drop-shadow-2xl animate-pulse'>
            
            </h2>
            <div className='absolute -top-2 -right-2 text-yellow-400 animate-bounce'>🌟</div>
          </div>
          <h3 className='text-xl sm:text-2xl font-semibold bg-clip-text text-transparent bg-gradient-to-r from-white to-purple-200'>
            Create Account
          </h3>
          <p className='text-sm sm:text-base text-cyan-100/90 font-light px-4 flex items-center justify-center gap-2'>
            <span>🎌</span>
         
            <span>🎌</span>
          </p>
        </div>

        {/* Anime Glassmorphism Registration Card */}
        <div className='w-full max-w-sm sm:max-w-md mx-auto'>
          <div className='relative bg-gradient-to-br from-white/15 via-purple-500/10 to-pink-500/10 backdrop-blur-2xl border-2 border-gradient-to-r border-cyan-400/30 rounded-3xl sm:rounded-[2rem] shadow-2xl shadow-purple-500/20 p-6 sm:p-8 space-y-5 sm:space-y-6'>
            {/* Magical border glow effect */}
            <div className='absolute inset-0 bg-gradient-to-r from-cyan-400/20 via-purple-400/20 to-pink-400/20 rounded-3xl sm:rounded-[2rem] animate-pulse -z-10'></div>
            
            <form onSubmit={handleSignup} className='space-y-4 sm:space-y-5'>
              {/* Anime-style Google Registration Button */}
              <button
                type="button"
                onClick={googleSignup}
                className='w-full h-12 sm:h-14 bg-gradient-to-r from-rose-500/20 via-pink-500/20 to-orange-500/20 hover:from-rose-500/30 hover:via-pink-500/30 hover:to-orange-500/30 backdrop-blur-sm border-2 border-gradient-to-r border-pink-400/40 rounded-2xl flex items-center justify-center gap-2 sm:gap-3 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-pink-500/30 group text-sm sm:text-base font-semibold'
              >
                <img src={google} alt="" className='w-4 h-4 sm:w-5 sm:h-5 group-hover:scale-110 transition-transform' />
                <span className='bg-clip-text text-transparent bg-gradient-to-r from-white to-pink-200'>Sign up with Google</span>
                <span className='text-pink-400'>✨</span>
              </button>

              {/* Magical divider */}
              <div className='flex items-center justify-center gap-3 sm:gap-4 py-3 sm:py-4'>
                <div className='flex-1 h-px bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent'></div>
                <div className='flex items-center gap-2 text-xs sm:text-sm font-medium bg-clip-text text-transparent bg-gradient-to-r from-cyan-300 to-purple-300'>
                  <span>⚡</span> OR <span>⚡</span>
                </div>
                <div className='flex-1 h-px bg-gradient-to-r from-transparent via-purple-400/50 to-transparent'></div>
              </div>

              {/* Anime-style input fields */}
              <div className='space-y-3 sm:space-y-4'>
                <div className='relative group'>
                  <input 
                    type="text" 
                    className='w-full h-12 sm:h-14 bg-gradient-to-r from-emerald-500/10 via-cyan-500/10 to-blue-500/10 backdrop-blur-sm border-2 border-emerald-400/30 focus:border-cyan-400/50 rounded-2xl px-4 sm:px-6 text-sm sm:text-base text-white placeholder-emerald-200/70 focus:outline-none focus:bg-gradient-to-r focus:from-emerald-500/15 focus:via-cyan-500/15 focus:to-blue-500/15 transition-all duration-300 focus:shadow-lg focus:shadow-emerald-500/20' 
                    placeholder='👤 Username' 
                    required 
                    onChange={(e)=>setName(e.target.value)} 
                    value={name}
                  />
                  <div className='absolute inset-0 bg-gradient-to-r from-emerald-400/10 to-cyan-400/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none'></div>
                </div>

                <div className='relative group'>
                  <input 
                    type="email" 
                    className='w-full h-12 sm:h-14 bg-gradient-to-r from-cyan-500/10 via-purple-500/10 to-pink-500/10 backdrop-blur-sm border-2 border-cyan-400/30 focus:border-purple-400/50 rounded-2xl px-4 sm:px-6 text-sm sm:text-base text-white placeholder-cyan-200/70 focus:outline-none focus:bg-gradient-to-r focus:from-cyan-500/15 focus:via-purple-500/15 focus:to-pink-500/15 transition-all duration-300 focus:shadow-lg focus:shadow-cyan-500/20' 
                    placeholder='📧 Email address' 
                    required  
                    onChange={(e)=>setEmail(e.target.value)} 
                    value={email}
                  />
                  <div className='absolute inset-0 bg-gradient-to-r from-cyan-400/10 to-purple-400/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none'></div>
                </div>

                <div className='relative group'>
                  <input 
                    type={show ? "text" : "password"} 
                    className='w-full h-12 sm:h-14 bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-rose-500/10 backdrop-blur-sm border-2 border-purple-400/30 focus:border-pink-400/50 rounded-2xl px-4 sm:px-6 pr-12 sm:pr-14 text-sm sm:text-base text-white placeholder-purple-200/70 focus:outline-none focus:bg-gradient-to-r focus:from-purple-500/15 focus:via-pink-500/15 focus:to-rose-500/15 transition-all duration-300 focus:shadow-lg focus:shadow-purple-500/20' 
                    placeholder='🔐 Password' 
                    required 
                    onChange={(e)=>setPassword(e.target.value)} 
                    value={password}
                  />
                  <button
                    type="button"
                    onClick={() => setShow(prev => !prev)}
                    className='absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/2 text-purple-300/80 hover:text-pink-300 transition-colors'
                  >
                    {show ? <IoEye className='w-4 h-4 sm:w-5 sm:h-5' /> : <IoEyeOutline className='w-4 h-4 sm:w-5 sm:h-5' />}
                  </button>
                  <div className='absolute inset-0 bg-gradient-to-r from-purple-400/10 to-pink-400/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none'></div>
                </div>
              </div>

              {/* Magical create account button */}
              <button 
                type="submit"
                className='relative w-full h-12 sm:h-14 bg-gradient-to-r from-emerald-500 via-cyan-600 to-purple-600 hover:from-emerald-600 hover:via-cyan-700 hover:to-purple-700 rounded-2xl font-bold text-base sm:text-lg transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl hover:shadow-cyan-500/40 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden group mt-6'
                disabled={loading}
              >
                <div className='absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000'></div>
                <span className='relative flex items-center justify-center gap-2'>
                  {loading ? <Loading /> : (
                    <>
                      <span>🌟 Create Account 🌟</span>
                    </>
                  )}
                </span>
              </button>

              {/* Anime-style login link */}
              <div className='text-center pt-3 sm:pt-4'>
                <p className='text-cyan-100/80 text-sm sm:text-base flex items-center justify-center gap-2'>
                  <span>✨</span>
                  Already have an account?
                  <button
                    type="button"
                    onClick={() => navigate("/login")}
                    className='bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-pink-400 font-bold transition-all duration-300 hover:from-pink-400 hover:to-cyan-400 hover:scale-105 ml-1'
                  >
                    Sign In 🎌
                  </button>
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Registration