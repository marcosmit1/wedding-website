"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { createClientComponentClient } from "@/lib/supabase/client";

export default function Home() {
  // Wedding details - customize these
  const weddingDate = "November 28, 2026";
  const coupleNames = "Marco & Claudia";
  const videoPath = "videos/save-the-date.mp4"; // Path in Supabase Storage bucket

  const [showPhase, setShowPhase] = useState<"names" | "saveDate" | "date" | "video">("names");
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoRef, setVideoRef] = useState<HTMLVideoElement | null>(null);
  const [videoStarted, setVideoStarted] = useState(false);
  const supabase = createClientComponentClient();

  useEffect(() => {
    // Load video URL from Supabase Storage immediately on page load
    async function loadVideo() {
      try {
        console.log("Loading video from Supabase...");
        console.log("Bucket: wedding-videos, Path:", videoPath);
        
        const { data } = supabase.storage
          .from("wedding-videos")
          .getPublicUrl(videoPath);

        if (data?.publicUrl) {
          console.log("Video URL loaded successfully:", data.publicUrl);
          setVideoUrl(data.publicUrl);
        } else {
          console.warn("No public URL returned from Supabase");
        }
      } catch (error) {
        console.error("Error loading video from Supabase:", error);
      }
    }

    loadVideo();
  }, [videoPath, supabase]);

  useEffect(() => {
    // Preload video when URL is available
    if (videoRef && videoUrl) {
      console.log("Preloading video, calling load()...");
      videoRef.load(); // Force browser to start downloading
    } else if (videoUrl && !videoRef) {
      console.log("Video URL ready but video element not yet mounted");
    }
  }, [videoRef, videoUrl]);

  useEffect(() => {
    let speedUpInterval: NodeJS.Timeout | null = null;
    
    // Play video when phase changes to video
    if (showPhase === "video" && videoRef && videoReady && !videoStarted) {
      console.log("Attempting to play video...");
      videoRef
        .play()
        .then(() => {
          console.log("Video playing successfully");
          setVideoStarted(true);
          
          // Start slow-motion and speed up over 5 seconds
          videoRef.playbackRate = 0.7; // Start at 50% speed
          const startTime = Date.now();
          const duration = 5000; // 5 seconds
          const startRate = 0.7;
          const endRate = 1.0;
          
          speedUpInterval = setInterval(() => {
            const elapsed = Date.now() - startTime;
            if (elapsed >= duration) {
              videoRef.playbackRate = endRate;
              if (speedUpInterval) clearInterval(speedUpInterval);
              console.log("Video playback rate normalized to 1.0");
            } else {
              const progress = elapsed / duration;
              // Ease-out curve for smooth acceleration
              const easedProgress = 1 - Math.pow(1 - progress, 3);
              videoRef.playbackRate = startRate + (endRate - startRate) * easedProgress;
            }
          }, 16); // Update ~60fps
        })
        .catch((error) => {
          console.error("Error playing video:", error);
        });
    }
    
    return () => {
      if (speedUpInterval) {
        clearInterval(speedUpInterval);
      }
    };
  }, [showPhase, videoRef, videoReady, videoStarted]);

  useEffect(() => {
    // Show names first, then after 1s show "save the date"
    const timer1 = setTimeout(() => {
      setShowPhase("saveDate");
    }, 1000);

    // After 3 more seconds (4s total), show date - "save the date" visible for 3 seconds
    const timer2 = setTimeout(() => {
      setShowPhase("date");
    }, 4000);

    // After 4 more seconds (8s total), show video (only if loaded)
    const timer3 = setTimeout(() => {
      if (videoUrl) {
        setShowPhase("video");
      }
    }, 8000);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [videoUrl]);

  return (
    <main 
      className="fixed inset-0 h-screen w-screen overflow-hidden" 
      style={{ backgroundColor: 'var(--background)' }}
    >
      {/* Hero Section */}
      <section className="relative flex h-full flex-col items-center justify-center px-6 py-24 text-center">
        {/* Subtle background decoration */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-accent/20 via-transparent to-transparent blur-3xl" />
        </div>

        <motion.div className="max-w-5xl">
          <AnimatePresence mode="wait">
            {/* Phase 1 & 2: Names and Save the Date */}
            {(showPhase === "names" || showPhase === "saveDate") && (
              <motion.div
                key="names-phase"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8 }}
                className="relative"
              >
                {/* Save the Date - Absolutely positioned above names */}
                {showPhase === "saveDate" && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute -top-12 left-1/2 w-full -translate-x-1/2"
                  >
                    <div className="flex items-center">
                      <span className="h-px flex-1 bg-border" />
                      <span className="shrink-0 px-4 font-serif text-xl tracking-[0.3em] text-muted md:text-2xl">
                        save the date
                      </span>
                      <span className="h-px flex-1 bg-border" />
                    </div>
                  </motion.div>
                )}

                {/* Couple Names */}
                <motion.h1
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1.2, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  style={{ display: "grid", justifyItems: "center" }}
                  className="font-serif text-6xl font-light tracking-tight text-foreground md:text-8xl lg:text-9xl"
                >
                  {/* Marco */}
                  <div style={{ marginBottom: "15px" }}>
                    {coupleNames.split(" & ")[0]}
                  </div>

                  {/* Ampersand */}
                  <div
                    style={{
                      marginBottom: "0px",
                      fontSize: "2rem",
                      fontWeight: 300,
                      lineHeight: 1,
                    }}
                  >
                    &
                  </div>

                  {/* Claudia */}
                  <div>{coupleNames.split(" & ")[1]}</div>
                </motion.h1>
              </motion.div>
            )}

            {/* Phase 3: Date Only */}
            {(showPhase === "date" || showPhase === "video") && (
              <motion.div
                key="date-phase"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 flex items-center justify-center"
              >
                <motion.p
                  animate={{
                    color: showPhase === "video" ? "#ffffff" : undefined,
                  }}
                  transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                  className={`font-serif text-xl tracking-[0.3em] md:text-2xl ${
                    showPhase === "video" ? "text-white" : "text-muted"
                  }`}
                >
                  {weddingDate.toUpperCase()}
                </motion.p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Video Background - Hidden but preloading */}
        {videoUrl && (
          <motion.div
            className={`absolute inset-0 -z-0 overflow-hidden ${
              showPhase === "video" ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
            animate={
              showPhase === "video"
                ? { opacity: 1 }
                : { opacity: 0 }
            }
            transition={{ duration: 2, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.video
              ref={(el) => {
                if (el && !videoRef) {
                  console.log("Video element mounted, setting ref");
                  setVideoRef(el);
                }
              }}
              preload="auto"
              loop
              muted
              playsInline
              onCanPlayThrough={() => {
                console.log("Video can play through - fully loaded");
                setVideoReady(true);
                setVideoLoaded(true);
              }}
              onLoadedData={() => {
                console.log("Video data loaded");
                setVideoLoaded(true);
              }}
              onLoadStart={() => {
                console.log("Video loading started");
              }}
              onError={(e) => {
                const target = e.target as HTMLVideoElement;
                if (target.error) {
                  console.error("Video error code:", target.error.code);
                  console.error("Video error message:", target.error.message);
                  console.error("Video src:", videoUrl);
                  
                  // Error code meanings:
                  // 1 = MEDIA_ERR_ABORTED - user aborted
                  // 2 = MEDIA_ERR_NETWORK - network error
                  // 3 = MEDIA_ERR_DECODE - decode error
                  // 4 = MEDIA_ERR_SRC_NOT_SUPPORTED - format not supported
                  
                  if (target.error.code === 2) {
                    console.error("Network error - video file might not exist or bucket is not public");
                  } else if (target.error.code === 4) {
                    console.error("Format not supported or file not found at URL");
                  }
                } else {
                  console.error("Video error occurred but no error details available");
                }
              }}
              className="h-full w-full object-cover"
              initial={{ filter: "blur(20px)" }}
              animate={{
                filter: showPhase === "video" && videoLoaded ? "blur(0px)" : "blur(20px)",
              }}
              transition={{ duration: 5, ease: [0.22, 1, 0.36, 1] }}
            >
              <source src={videoUrl} type="video/mp4" />
              Your browser does not support the video tag.
            </motion.video>
          </motion.div>
        )}
      </section>
    </main>
  );
}
