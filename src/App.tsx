/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, Suspense, useEffect } from "react";
import { motion } from "motion/react";
import { Canvas, useFrame } from "@react-three/fiber";
import { PerspectiveCamera, Stars, Ring, Sphere, Float } from "@react-three/drei";
import * as THREE from "three";
import { GoogleGenAI } from "@google/genai";
import { 
  Sparkles,
  ArrowRight,
  ExternalLink,
  QrCode
} from "lucide-react";
import { SupportQrModal } from "./components/SupportQrModal";

// --- Custom Icons ---

const SaweriaIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 2L2 7L12 12L22 7L12 2Z" fill="currentColor" fillOpacity="0.3"/>
    <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const DiscordIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M18.94 4.58C17.51 3.93 15.97 3.47 14.36 3.24C14.34 3.24 14.32 3.25 14.31 3.27C14.11 3.63 13.89 4.09 13.73 4.47C11.99 4.21 10.27 4.21 8.56 4.47C8.4 4.09 8.17 3.63 7.97 3.27C7.96 3.25 7.94 3.24 7.92 3.24C6.31 3.47 4.77 3.93 3.34 4.58C3.33 4.58 3.32 4.59 3.32 4.6C0.44 8.91 -0.35 13.12 0.04 17.27C0.04 17.28 0.05 17.3 0.06 17.31C1.96 18.71 3.8 19.56 5.6 20.12C5.62 20.13 5.65 20.12 5.66 20.1C6.09 19.52 6.47 18.9 6.8 18.24C6.82 18.21 6.8 18.17 6.77 18.16C6.17 17.93 5.59 17.65 5.04 17.33C5.01 17.31 5.01 17.27 5.03 17.25C5.15 17.16 5.27 17.07 5.38 16.97C5.39 16.96 5.41 16.96 5.42 16.96C9.07 18.63 13.01 18.63 16.62 16.96C16.63 16.96 16.65 16.96 16.66 16.97C16.77 17.07 16.89 17.16 17.01 17.25C17.03 17.27 17.03 17.31 17 17.33C16.45 17.65 15.87 17.93 15.27 18.16C15.24 18.17 15.22 18.21 15.24 18.24C15.57 18.9 15.95 19.52 16.38 20.1C16.39 20.12 16.42 20.13 16.44 20.12C18.24 19.56 20.08 18.71 21.98 17.31C21.99 17.3 22 17.28 22 17.27C22.46 12.42 21.25 8.25 18.95 4.6C18.95 4.59 18.94 4.58 18.94 4.58ZM8.02 14.88C6.94 14.88 6.05 13.89 6.05 12.67C6.05 11.45 6.91 10.46 8.02 10.46C9.13 10.46 10.02 11.45 10 12.67C10 13.89 9.12 14.88 8.02 14.88ZM14.01 14.88C12.93 14.88 12.04 13.89 12.04 12.67C12.04 11.45 12.9 10.46 14.01 10.46C15.12 10.46 16.01 11.45 15.99 12.67C15.99 13.89 15.11 14.88 14.01 14.88Z" fill="currentColor"/>
  </svg>
);

const YoutubeIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" fill="currentColor"/>
  </svg>
);

const TrakteerIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 2C10.5 2 9.2 2.8 8.5 4H7C5.3 4 4 5.3 4 7V18C4 19.7 5.3 21 7 21H17C18.7 21 20 19.7 20 18V7C20 5.3 18.7 4 17 4H15.5C14.8 2.8 13.5 2 12 2ZM12 4C12.8 4 13.5 4.4 13.9 5H10.1C10.5 4.4 11.2 4 12 4ZM7 6H17C17.6 6 18 6.4 18 7V18C18 18.6 17.6 19 17 19H7C6.4 19 6 18.6 6 18V7C6 6.4 6.4 6 7 6ZM12 8.5C10.1 8.5 8.5 10.1 8.5 12C8.5 13.9 10.1 15.5 12 15.5C13.9 15.5 15.5 13.9 15.5 12C15.5 10.1 13.9 8.5 12 8.5ZM12 10C13.1 10 14 10.9 14 12C14 13.1 13.1 14 12 14C10.9 14 10 13.1 10 12C10 10.9 10.9 10 12 10Z" fill="currentColor"/>
    <path d="M12 10.5L14 12.5L12 14.5L10 12.5L12 10.5Z" fill="currentColor"/>
  </svg>
);

const ClockIcon = ({ size = 20 }: { size?: number }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
  >
    <path d="M12 2C6.486 2 2 6.486 2 12s4.486 10 10 10 10-4.486 10-10S17.514 2 12 2zm0 2c4.411 0 8 3.589 8 8s-3.589 8-8 8-8-3.589-8-8 3.589-8 8-8zm1 3h-2v5.586l3.707 3.707 1.414-1.414L13 11.757V7z" />
  </svg>
);

const ExnessTradingIcon = ({ size = 20 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* E */}
    <path
      d="M10 5H3.5V19H10M3.5 12H9"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="square"
      strokeLinejoin="miter"
    />
    {/* X */}
    <path
      d="M13.5 5L21 19M21 5L13.5 19"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="square"
    />
  </svg>
);

const ValetaxIcon = ({ size = 20 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Stylized V mark with a layered inner chevron */}
    <path
      d="M2.5 4H8L12 13.5L16 4H21.5L14.5 20H9.5L2.5 4Z"
      fill="currentColor"
    />
    <path
      d="M9.2 4H14.8L12 10.5L9.2 4Z"
      fill="black"
      fillOpacity="0.45"
    />
  </svg>
);

const MyGamesIcon = ({ size = 20 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M6 8h12a4 4 0 0 1 4 4.2l-.6 4.2a2.6 2.6 0 0 1-4.5 1.3L15 15.5H9l-1.9 2.2a2.6 2.6 0 0 1-4.5-1.3L2 12.2A4 4 0 0 1 6 8z"
      fill="currentColor"
      fillOpacity="0.3"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M7 10.5v4M5 12.5h4"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <circle cx="15.5" cy="11" r="1.2" fill="currentColor" />
    <circle cx="18" cy="13.5" r="1.2" fill="currentColor" />
  </svg>
);

// --- 3D Orbiting Planets ---

function OrbitingPlanet({ radius, speed, size, color = "#ffffff", offset = 0 }: { radius: number, speed: number, size: number, color?: string, offset?: number }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime() * speed + offset;
    if (meshRef.current) {
      meshRef.current.position.x = Math.cos(t) * radius;
      meshRef.current.position.z = Math.sin(t) * radius;
      meshRef.current.position.y = Math.sin(t * 0.5) * (radius * 0.2);
    }
  });

  return (
    <Sphere ref={meshRef} args={[size, 32, 32]}>
      <meshBasicMaterial color={color} transparent opacity={0.6} />
      <Ring args={[size * 1.2, size * 1.25, 64]} rotation={[Math.PI / 2, 0, 0]}>
        <meshBasicMaterial color={color} transparent opacity={0.2} side={THREE.DoubleSide} />
      </Ring>
    </Sphere>
  );
}

function Scene() {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 15]} />
      <Stars radius={100} depth={50} count={2000} factor={4} saturation={0} fade speed={1} />
      <Suspense fallback={null}>
        {/* Orbiting Planets around the center */}
        <OrbitingPlanet radius={4} speed={0.5} size={0.15} offset={0} />
        <OrbitingPlanet radius={6} speed={0.3} size={0.25} offset={Math.PI} />
        <OrbitingPlanet radius={8} speed={0.2} size={0.1} offset={Math.PI / 2} />
        <OrbitingPlanet radius={5} speed={0.4} size={0.2} offset={-Math.PI / 4} />
      </Suspense>
      <ambientLight intensity={0.1} />
    </>
  );
}

const SupportMeIcon = ({ size = 20 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M12 20.5C12 20.5 4 15.2 4 9.5C4 6.9 6 4.8 8.5 4.8C10 4.8 11.3 5.6 12 6.8C12.7 5.6 14 4.8 15.5 4.8C18 4.8 20 6.9 20 9.5C20 15.2 12 20.5 12 20.5Z"
      fill="currentColor"
      fillOpacity="0.25"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12 10.2V14.2M10 12.2H14"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

// --- UI Components ---

const links = [
  {
    name: "Trakteer",
    label: "Support me with a tip",
    url: "https://trakteer.id/inidoffy",
    icon: TrakteerIcon,
    hidden: true,
  },
  {
    name: "Youtube",
    label: "Like, comment, and subscribe",
    url: "https://www.youtube.com/@inidoflamingo",
    icon: YoutubeIcon,
    hidden: true,
  },
  {
    name: "Exness",
    label: "Kode Partner : 3adqqzds54",
    url: "https://one.exnessonelink.com/boarding/sign-up/a/3adqqzds54?lng=id",
    icon: ExnessTradingIcon,
  },
  {
    name: "Valetax",
    label: "Kode Referral : 84362",
    url: "https://ma.valetax.com/p/84362",
    icon: ValetaxIcon,
  },
  {
    name: "My Games",
    label: "Free to play, right in your browser",
    url: "https://landingpage-self-sigma.vercel.app/",
    icon: MyGamesIcon,
  }
];

const GlowingRing = () => (
  <div className="absolute -inset-[2px] pointer-events-none z-0">
    {/* Animated Neon Border */}
    <motion.div
      animate={{ 
        boxShadow: [
          "0 0 5px #3b82f6, 0 0 10px #3b82f6",
          "0 0 10px #a855f7, 0 0 20px #a855f7",
          "0 0 5px #3b82f6, 0 0 10px #3b82f6"
        ],
        borderColor: ["#3b82f6", "#a855f7", "#3b82f6"]
      }}
      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      className="absolute inset-0 rounded-full border-2 border-cyan-400"
    />
    {/* Rotating Gradient Ring */}
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
      className="absolute -inset-1 rounded-full border border-transparent bg-gradient-to-r from-cyan-400 via-purple-500 to-cyan-400 bg-clip-border opacity-50"
      style={{ 
        maskImage: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
        maskComposite: 'exclude',
        WebkitMaskComposite: 'destination-out'
      }}
    />
  </div>
);

export default function App() {
  const [profileData, setProfileData] = useState({
    nickname: "Skizoo",
    avatar: "https://unavatar.io/tiktok/inidoffy"
  });
  const [isSupportOpen, setIsSupportOpen] = useState(false);

  // Dynamic TikTok Data Fetching via Gemini
  useEffect(() => {
    const fetchTikTokData = async () => {
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: "What is the current nickname of TikTok user @inidoffy? Return only the nickname string.",
          config: { tools: [{ googleSearch: {} }] }
        });
        
        const nickname = response.text?.trim();
        if (nickname && nickname.length < 50) {
          setProfileData(prev => ({ ...prev, nickname }));
        }
      } catch (error) {
        console.error("Failed to fetch dynamic TikTok data:", error);
      }
    };

    fetchTikTokData();
  }, []);

  return (
    <main className="relative min-h-screen w-full flex flex-col items-center selection:bg-white/10 overflow-y-auto overflow-x-hidden bg-black">
      
      <div className="vignette" />

      {/* 3D Background Layer */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <Canvas dpr={[1, 2]}>
          <Scene />
        </Canvas>
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 w-full max-w-2xl px-6 py-24 md:py-40 flex flex-col items-center">
        
        {/* Profile Section */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center mb-16 text-center"
        >
          <div className="relative mb-8">
            <GlowingRing />
            {/* Scanline Overlay for Profile */}
            <div className="absolute inset-0 rounded-full overflow-hidden pointer-events-none z-20 opacity-20">
              <div className="w-full h-full bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%]" />
            </div>
            {/* Orbiting Rings Animation */}
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
              className="absolute -inset-4 border border-white/10 rounded-full"
            />
            <motion.div 
              animate={{ rotate: -360 }}
              transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
              className="absolute -inset-8 border border-white/5 rounded-full"
            />
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="absolute -inset-12 border border-white/[0.02] rounded-full"
            />
            
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
              className="absolute -inset-6 border border-white/10 rounded-full"
            />
            
            <div className="w-28 h-28 md:w-36 md:h-36 rounded-full overflow-hidden relative z-10">
              <img 
                src={profileData.avatar} 
                alt={profileData.nickname} 
                className="w-full h-full object-cover grayscale brightness-75 contrast-125 sepia-[0.5] hue-rotate-[180deg] opacity-90"
                referrerPolicy="no-referrer"
              />
              {/* Hologram Flicker Overlay */}
              <motion.div 
                animate={{ opacity: [0, 0.2, 0, 0.1, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-0 bg-cyan-400 mix-blend-overlay pointer-events-none"
              />
            </div>
          </div>

          <div className="glitch-wrapper mb-6">
            <h1 className="glitch-text" data-text={profileData.nickname}>
              {profileData.nickname}
            </h1>
          </div>
        </motion.div>

        {/* Links Section */}
        <div className="w-full space-y-4 mb-20">
          {links.filter((link) => !link.hidden).map((link, index) => (
            <motion.a
              key={link.name}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 + index * 0.1, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ scale: 1.02, backgroundColor: "rgba(255,255,255,0.05)" }}
              whileTap={{ scale: 0.98 }}
              className="group flex items-center justify-between p-5 rounded-2xl border border-white/10 bg-white/[0.02] backdrop-blur-md transition-all duration-300"
            >
              <div className="flex items-center gap-5">
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-white/60 group-hover:text-white transition-colors">
                  <link.icon size={20} />
                </div>
                <div className="flex flex-col">
                  <span className="text-lg font-semibold text-white/90 group-hover:text-white transition-colors">
                    {link.name}
                  </span>
                  <span className="text-xs text-white/30">
                    {link.label}
                  </span>
                </div>
              </div>
              
              <ExternalLink size={18} className="text-white/10 group-hover:text-white/40 transition-all" />
            </motion.a>
          ))}

          {/* Support Me QR Popup Trigger */}
          <motion.button
            type="button"
            onClick={() => setIsSupportOpen(true)}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 + links.filter((link) => !link.hidden).length * 0.1, ease: [0.16, 1, 0.3, 1] }}
            whileHover={{ scale: 1.02, backgroundColor: "rgba(255,255,255,0.05)" }}
            whileTap={{ scale: 0.98 }}
            className="w-full text-left group flex items-center justify-between p-5 rounded-2xl border border-white/10 bg-white/[0.02] backdrop-blur-md transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <div className="flex items-center gap-5">
              <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-white/60 group-hover:text-white transition-colors">
                <SupportMeIcon size={20} />
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-semibold text-white/90 group-hover:text-white transition-colors">
                  Support Me
                </span>
                <span className="text-xs text-white/30">
                  Scan QRIS
                </span>
              </div>
            </div>

            <QrCode size={18} className="text-white/10 group-hover:text-white/40 transition-all" />
          </motion.button>
        </div>

        {/* Footer */}
        <motion.footer 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 1 }}
          className="w-full flex flex-col items-center gap-6 pt-12 border-t border-white/5"
        >
          <p className="text-[10px] text-white/20 uppercase tracking-[0.4em] font-bold">
            Free Thinker
          </p>
          <div className="flex items-center gap-3 text-white/5">
            <div className="w-8 h-px bg-current" />
            <Sparkles size={12} />
            <div className="w-8 h-px bg-current" />
          </div>
        </motion.footer>
      </div>
      <SupportQrModal
        isOpen={isSupportOpen}
        onClose={() => setIsSupportOpen(false)}
      />    </main>
  );
}
