"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Video, FileText, BrainCircuit, Mic } from "lucide-react";

export default function Home() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 },
  };

  return (
    <div className="flex flex-col items-center w-full">
      {/* Hero Section */}
      <section className="relative w-full min-h-[90vh] flex items-center justify-center overflow-hidden">
        {/* Background glow effects */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary-600/20 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="max-w-5xl mx-auto px-4 z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6">
              Master your next <br />
              <span className="gradient-text">Interview with AI</span>
            </h1>
            <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto">
              Upload your resume, start a live video session, and get grilled by our AI. 
              Receive instant, actionable feedback to land your dream job.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link 
                href="/register" 
                className="group flex items-center gap-2 bg-primary-600 hover:bg-primary-500 text-white px-8 py-4 rounded-full font-semibold text-lg transition-all hover:shadow-[0_0_20px_rgba(79,70,229,0.4)]"
              >
                Start Practicing Free
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link 
                href="/login" 
                className="px-8 py-4 rounded-full font-semibold text-lg border border-white/10 hover:bg-white/5 transition-colors"
              >
                Login
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features/How it works Section */}
      <section className="w-full py-24 bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">How it works</h2>
            <p className="text-gray-400">Three simple steps to interview readiness.</p>
          </div>

          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            <motion.div variants={itemVariants} className="p-8 rounded-2xl glass-effect border border-white/5">
              <div className="w-14 h-14 bg-primary-500/20 rounded-xl flex items-center justify-center mb-6">
                <FileText className="w-7 h-7 text-primary-400" />
              </div>
              <h3 className="text-xl font-bold mb-3">1. Upload Resume</h3>
              <p className="text-gray-400 leading-relaxed">
                We analyze your resume instantly and generate highly relevant, challenging questions tailored to your experience.
              </p>
            </motion.div>

            <motion.div variants={itemVariants} className="p-8 rounded-2xl glass-effect border border-white/5">
              <div className="w-14 h-14 bg-primary-500/20 rounded-xl flex items-center justify-center mb-6">
                <Video className="w-7 h-7 text-primary-400" />
              </div>
              <h3 className="text-xl font-bold mb-3">2. Live AI Interview</h3>
              <p className="text-gray-400 leading-relaxed">
                Turn on your camera and mic. Our AI speaks the questions. You answer them naturally. Strict proctoring ensures a real environment.
              </p>
            </motion.div>

            <motion.div variants={itemVariants} className="p-8 rounded-2xl glass-effect border border-white/5">
              <div className="w-14 h-14 bg-primary-500/20 rounded-xl flex items-center justify-center mb-6">
                <BrainCircuit className="w-7 h-7 text-primary-400" />
              </div>
              <h3 className="text-xl font-bold mb-3">3. Instant Feedback</h3>
              <p className="text-gray-400 leading-relaxed">
                Get a comprehensive evaluation on your answers, overall score, and precise areas for improvement immediately after finishing.
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
