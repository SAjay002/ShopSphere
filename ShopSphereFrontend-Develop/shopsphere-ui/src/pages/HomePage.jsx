import React from 'react';
import { ArrowRight, Zap, Truck, ShieldCheck, Sparkles, Smartphone, Watch, Headphones, Camera, Laptop, Tv } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

// Swiper Imports
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, EffectFade, Navigation } from 'swiper/modules';
import 'swiper/css/navigation'; 

// Swiper Styles
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/effect-fade';

const HomePage = () => {
  // --- New Category Data for the Bottom Section ---
  const bottomCategories = [
    { name: "Mobiles", icon: <Smartphone />, color: "bg-orange-100 text-orange-600" },
    { name: "Watches", icon: <Watch />, color: "bg-blue-100 text-blue-600" },
    { name: "Audio", icon: <Headphones />, color: "bg-purple-100 text-purple-600" },
    { name: "Cameras", icon: <Camera />, color: "bg-rose-100 text-rose-600" },
    { name: "Laptops", icon: <Laptop />, color: "bg-emerald-100 text-emerald-600" },
    { name: "TVs", icon: <Tv />, color: "bg-indigo-100 text-indigo-600" },
  ];

  const promoBanners = [
    { brand: "VIDA", tagline: "Enjoy unlimited range", price: "From ₹96,500*", description: "VIDA V2 with removable batteries", image: "https://images.unsplash.com/photo-1595304133469-e70a259c670a?q=80&w=1000", bg: "bg-[#453c38]", bachatTag: true, isAd: true, bankOffers: false },
    { brand: "POCO", tagline: "POCO X8 Pro 5G", price: "From ₹2,500/M*", description: "Compact design | Flagship camera", image: "https://images.unsplash.com/photo-1616348436168-de43ad0db179?q=80&w=1000", bg: "bg-black", bachatTag: true, isAd: true, bankOffers: true },
    { brand: "SONY", tagline: "Noise Cancelling Audio", price: "Min. 30% Off", description: "Industry leading sound quality", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=1000", bg: "bg-[#00346b]", bachatTag: false, isAd: true, bankOffers: false },
    { brand: "NIKE", tagline: "Air Max Series", price: "Flat 40% Off", description: "Iconic comfort, legendary style", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=1000", bg: "bg-[#e23636]", bachatTag: true, isAd: false, bankOffers: true },
    { brand: "APPLE", tagline: "MacBook Air M3", price: "From ₹1,14,900", description: "Strikingly thin. Fast. Silent.", image: "https://images.unsplash.com/photo-1517336714460-d13584730a00?q=80&w=1000", bg: "bg-gradient-to-r from-gray-700 to-gray-900", bachatTag: true, isAd: false, bankOffers: true },
    { brand: "LG", tagline: "OLED Evo Series", price: "Extra ₹5,000 Off", description: "The world's #1 OLED for 11 years", image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?q=80&w=1000", bg: "bg-[#a50034]", bachatTag: true, isAd: true, bankOffers: false },
    { brand: "DYSON", tagline: "Pure Cool Air Purifier", price: "Save ₹12,000", description: "Senses and captures pollutants", image: "https://images.unsplash.com/photo-1585336261022-6cd0698bc23c?q=80&w=1000", bg: "bg-[#5c2d91]", bachatTag: false, isAd: false, bankOffers: true },
    { brand: "NESTLÉ", tagline: "Coffee & Mugs Set", price: "Starting ₹199", description: "Start your morning right", image: "https://images.unsplash.com/photo-1517142089942-ba376ce32a2e?q=80&w=1000", bg: "bg-[#7ec9ff]", bachatTag: true, isAd: false, bankOffers: false }
  ];

  const slides = [
    { image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=2070", title: "Premium Audio", subtitle: "Studio-grade sound quality", accent: "from-blue-600 to-indigo-600" },
    { image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1999", title: "Smart Wearables", subtitle: "Technology meets lifestyle", accent: "from-emerald-500 to-teal-600" }
  ];

  return (
    <div className="min-h-screen bg-[#f1f3f6] font-sans overflow-x-hidden ">
      
      {/* --- 1. HERO SECTION --- */}
      <section className="bg-slate-950 py-12 md:py-20 overflow-hidden">
        <div className="container mx-auto max-w-7xl px-20">
          <motion.div
            initial={{ x: -100, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.8, type: "spring"}}
            className="max-w-4xl"
          >
            <div className="flex items-center gap-2 mb-6">
              <span className="py-1 px-3 rounded-full bg-blue-500/10 text-blue-400 text-[10px] font-black uppercase tracking-widest border border-blue-500/20 flex items-center gap-2">
                <Sparkles className="size-3" /> New Season 2026
              </span>
            </div>
            <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter mb-6 leading-[1.1]">
              Elevate Your <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 italic">Digital</span> Lifestyle.
            </h1>
            <p className="text-slate-400 text-lg mb-8 max-w-lg font-medium leading-relaxed">
              Premium tech meets minimalist design. Discover our curated collection.
            </p>
            <Link to="/products">
              <button className="bg-white text-slate-950 px-8 py-4 rounded-xl font-bold uppercase text-xs flex items-center gap-2 hover:scale-105 transition-transform shadow-xl">
                Start Shopping <ArrowRight className="size-4" />
              </button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* --- 2. PROMO CAROUSEL --- */}
      <section className="py-6 md:py-10 bg-white">
        <div className="container mx-auto max-w-7xl px-4">
          <Swiper
            modules={[Autoplay, Pagination]} 
            spaceBetween={15}
            slidesPerView={1.1}
            breakpoints={{
              640: { slidesPerView: 2.1 },
              1024: { slidesPerView: 3 },
            }}
            autoplay={{ delay: 4000, disableOnInteraction: false }}
            navigation={false} 
            pagination={{ clickable: true }}
            grabCursor={true}
            className="pb-10"
          >
            {promoBanners.map((promo, i) => (
              <SwiperSlide key={i}>
                <div className={`${promo.bg} rounded-2xl h-56 md:h-64 relative overflow-hidden flex flex-col shadow-md group cursor-pointer`}>
                  <div className="p-6 flex flex-1 w-full text-white">
                    <div className="flex-1 flex flex-col justify-center z-10">
                      {promo.brand && (
                        <div className="flex items-center gap-2 mb-2">
                           <span className="text-lg font-black italic tracking-tighter">{promo.brand}</span>
                           <div className="h-3 w-[1px] bg-white/30" />
                           <span className="text-[8px] opacity-70 uppercase font-bold tracking-widest">Plus</span>
                        </div>
                      )}
                      <h3 className="text-base md:text-lg font-bold leading-tight mb-1">{promo.tagline}</h3>
                      <p className="text-xl md:text-2xl font-black">{promo.price}</p>
                    </div>
                    
                    <div className="flex-1 relative">
                      {promo.bachatTag && (
                        <div className="absolute top-0 right-0 z-20">
                           <div className="bg-yellow-400 text-[#2874f0] text-[8px] font-black p-1 px-2 rounded-bl-lg shadow-md">
                              BACHAT DAYS
                           </div>
                        </div>
                      )}
                      <img src={promo.image} alt="" className="absolute bottom-0 right-[-10%] h-[110%] w-full object-contain drop-shadow-2xl transition-transform duration-500 group-hover:scale-110" />
                    </div>
                  </div>
                  {promo.isAd && (
                    <span className="absolute bottom-4 right-6 bg-black/40 text-white text-[8px] font-black px-1.5 py-0.5 rounded-sm uppercase tracking-widest">AD</span>
                  )}
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </section>

      {/* --- 3. FEATURES SECTION --- */}
      <section className="py-12">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: <Truck />, title: "Free Shipping", desc: "Express delivery in 24 hrs", color: "text-blue-600 bg-blue-50" },
              { icon: <ShieldCheck />, title: "Secure Pay", desc: "100% encrypted checkout", color: "text-emerald-600 bg-emerald-50" },
              { icon: <Zap />, title: "Daily Deals", desc: "New offers every morning", color: "text-amber-600 bg-amber-50" },
            ].map((feature, i) => (
              <motion.div key={i} whileHover={{ y: -5 }} className="bg-white p-6 rounded-2xl flex items-center gap-5 border border-slate-200 shadow-sm">
                <div className={`size-12 rounded-xl flex items-center justify-center ${feature.color}`}>
                  {React.cloneElement(feature.icon, { size: 24 })}
                </div>
                <div>
                  <h4 className="font-black text-slate-900 text-sm uppercase tracking-tight">{feature.title}</h4>
                  <p className="text-slate-500 text-xs font-bold">{feature.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* --- 4. PRODUCT HIGHLIGHTS --- */}
      <section className="py-20 bg-white">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="mb-12 flex justify-between items-end">
            <div>
              <h2 className="text-4xl font-black text-slate-900 uppercase tracking-tighter">Premium Collection</h2>
              <div className="h-1.5 w-20 bg-[#2874f0] mt-2 rounded-full" />
            </div>
            <Link to="/products" className="text-blue-600 font-bold text-sm hover:underline flex items-center gap-1">
              View All <ArrowRight className="size-4" />
            </Link>
          </div>

          <Swiper
            effect={'fade'}
            speed={1000}
            autoplay={{ delay: 5000 }}
            modules={[Autoplay, Pagination, EffectFade]}
            className="rounded-[2.5rem] overflow-hidden shadow-2xl aspect-[16/9] md:aspect-[21/9]"
          >
            {slides.map((slide, index) => (
              <SwiperSlide key={index}>
                <div className="relative w-full h-full group">
                  <img src={slide.image} className="w-full h-full object-cover transition-transform duration-[3000ms] group-hover:scale-105" alt="" />
                  <div className="absolute inset-0 bg-black/40 flex flex-col justify-end p-10 md:p-20">
                    <span className={`inline-block px-4 py-1 rounded-lg bg-gradient-to-r ${slide.accent} text-white text-[10px] font-black uppercase mb-4 w-fit`}>
                      {slide.subtitle}
                    </span>
                    <h3 className="text-white text-5xl md:text-7xl font-black mb-6 tracking-tighter uppercase leading-none">{slide.title}</h3>
                    <Link to="/products">
                      <button className="bg-white text-black px-8 py-4 rounded-xl font-black text-xs uppercase flex items-center gap-2 hover:bg-[#2874f0] hover:text-white transition-all shadow-lg">
                        Explore Now <ArrowRight className="size-4" />
                      </button>
                    </Link>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </section>

      {/* --- 5. BOTTOM QUICK CATEGORY BAR (New Section) --- */}
      <section className="bg-white py-12 border-t border-slate-100">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="mb-10 text-center">
            <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">Shop by Category</h2>
            <p className="text-slate-500 text-sm font-bold mt-2">Find exactly what you're looking for across our top departments</p>
          </div>
          <div className="flex justify-between md:justify-center md:gap-16 overflow-x-auto no-scrollbar pb-4">
            {bottomCategories.map((cat, i) => (
              <div key={i} className="flex flex-col items-center gap-3 cursor-pointer group min-w-fit">
                <div className={`size-16 rounded-full ${cat.color} flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:rotate-6 shadow-md`}>
                  {React.cloneElement(cat.icon, { size: 28 })}
                </div>
                <span className="text-xs font-black text-slate-700 uppercase tracking-tighter group-hover:text-blue-600">{cat.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;