'use client'
import FAQSection from "@/components/landing/FAQSection";
import Footer from "@/components/landing/Footer";
import Header from "@/components/landing/Header";
import LandingHero from "@/components/landing/LandingHero";
import TestimonialsSection from "@/components/landing/TestimonialsSection";

export default function Home() {
  return (
     <div className="min-h-screen bg-white">
      <Header showDashboardNav={false}/>
      <main className="pt-16">
         <LandingHero/>
         <TestimonialsSection/>
         <FAQSection/>
         <Footer/>
      </main>
     </div>
  );
}
