'use client'
import { userAuthStore } from "@/store/authStore";
import { useEffect } from "react";
import AIChatbot from "./AIChatbot";



export function Providers({children} : {children:React.ReactNode}) {
    const {fetchProfile,token,user} =  userAuthStore();
    useEffect(() => {
        if(token){
            fetchProfile();
        }
    },[token,fetchProfile]);

    const isPatient = user?.type === 'patient';

    return (
        <>
            {children}
            {/* AI Chatbot — visible only to logged-in patients */}
            {isPatient && <AIChatbot />}
        </>
    );
}