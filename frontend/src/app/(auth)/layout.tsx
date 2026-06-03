'use client'
import { userAuthStore } from '@/store/authStore';
import { redirect, usePathname } from 'next/navigation';
import React, { useEffect } from 'react'

const layout = ({children}:{children:React.ReactNode}) => {

 const {isAuthenticated,user} = userAuthStore();
 const pathname = usePathname();

  useEffect(() => {
    if(isAuthenticated && user) {
      // Only redirect if the user is on an auth page for their OWN role.
      // Allow a patient to visit /login/doctor (and vice versa) so they
      // can switch accounts without being bounced back to their dashboard.
      const isSameRolePage = pathname?.includes(`/${user.type}`);

      if(!isSameRolePage) {
        // Cross-role page — let the form render so they can log in as the other role
        return;
      }

      if(!user.isVerified){
        redirect(`/onboarding/${user.type}`)
      } else {
        if(user.type === 'doctor'){
          redirect('/doctor/dashboard')
        } else {
          redirect('/patient/dashboard')
        }
      }
    }
  },[isAuthenticated, user, pathname])
  return (
    <div className='min-h-screen flex'>
     
     <div className='w-full lg:w-1/2 flex items-center justify-center p-6 bg-white'>
      {children}
     </div>

     <div className='hidden lg:block w-1/2 relative overflow-hidden'>
         <div className='absolute inset-0 bg-gradient-to-br from-blue-900/20 to-transparent z-10'>
         </div>
         <div className='w-full h-full bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 flex items-center justify-center'>
            <div className='text-center text-white p-8 max-w-md'>
              <div className='w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6 backdrop:blur-sm'>
                         <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>

              </div>
              <h2 className='text-4xl font-bold mb-4'>Welcome to MediCare+</h2>
              <p className='text-xl opacity-90 mb-4'>Your health, our priority</p>
             <p className='text-lg opacity-75'>
                Connecting patients with certified healthcare providers for quality medical consultations.
             </p>
            </div>
         </div>
     </div>
    </div>
  )
}

export default layout