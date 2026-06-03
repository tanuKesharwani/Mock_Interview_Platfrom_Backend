"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { CheckCircle, AlertCircle, TrendingUp, BarChart3, Home, Award } from "lucide-react";

interface Evaluation {
  question: string;
  answer: string;
  score: number;
  correctness: string;
  improvementArea: string;
  feedback: string;
}

interface EvaluationData {
  overallPercentage: number;
  overallFeedback: string;
  evaluations: Evaluation[];
}

export default function ResultsPage() {
  const router = useRouter();
  const [data, setData] = useState<EvaluationData | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem("latest_evaluation");
    if (raw) {
      try {
        setData(JSON.parse(raw));
      } catch (e) {
        console.error("Failed to parse evaluation data");
      }
    }
  }, []);

  if (!data) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center p-4">
        <h2 className="text-2xl font-bold mb-4">No results found</h2>
        <button 
          onClick={() => router.push("/dashboard")}
          className="bg-primary-600 hover:bg-primary-500 text-white px-6 py-2 rounded-lg"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <BarChart3 className="w-8 h-8 text-primary-500" />
            Interview Results
          </h1>
          <p className="text-gray-400 mt-2">Comprehensive analysis of your performance.</p>
        </div>
        <button 
          onClick={() => router.push("/dashboard")}
          className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition-colors"
        >
          <Home className="w-4 h-4" /> Dashboard
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {/* Score Card */}
        <div className="glass-effect p-8 rounded-2xl border border-white/10 flex flex-col items-center justify-center text-center">
          <div className="relative w-32 h-32 flex items-center justify-center mb-4">
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="64" cy="64" r="60" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-gray-800" />
              <circle 
                cx="64" cy="64" r="60" stroke="currentColor" strokeWidth="8" fill="transparent" 
                strokeDasharray={377} 
                strokeDashoffset={377 - (377 * data.overallPercentage) / 100}
                className={`transition-all duration-1000 ease-out ${data.overallPercentage >= 80 ? 'text-green-500' : data.overallPercentage >= 60 ? 'text-yellow-500' : 'text-red-500'}`} 
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-3xl font-bold">{data.overallPercentage}%</span>
            </div>
          </div>
          <h3 className="font-semibold text-lg flex items-center gap-2">
            <Award className="w-5 h-5 text-primary-400" /> Overall Score
          </h3>
        </div>

        {/* Overall Feedback */}
        <div className="md:col-span-2 glass-effect p-8 rounded-2xl border border-white/10 flex flex-col justify-center">
          <h3 className="font-semibold text-xl mb-4 text-white">Summary</h3>
          <p className="text-gray-300 leading-relaxed text-lg">
            {data.overallFeedback}
          </p>
        </div>
      </div>

      <h2 className="text-2xl font-bold mb-6">Detailed Evaluation</h2>
      
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="space-y-6"
      >
        {data.evaluations.map((evalItem, index) => (
          <motion.div key={index} variants={itemVariants} className="glass-effect rounded-2xl overflow-hidden border border-white/5">
            <div className="p-6 border-b border-white/5 bg-white/[0.02]">
              <div className="flex justify-between items-start gap-4 mb-4">
                <h4 className="text-lg font-semibold flex-1">
                  <span className="text-primary-500 mr-2">Q{index + 1}.</span> 
                  {evalItem.question}
                </h4>
                <div className="flex items-center gap-2 bg-primary-500/10 text-primary-400 px-3 py-1 rounded-full font-bold text-sm">
                  Score: {evalItem.score}/10
                </div>
              </div>
              
              <div className="bg-black/50 p-4 rounded-xl border border-white/5 mb-4">
                <p className="text-sm text-gray-400 mb-2 font-semibold">Your Answer:</p>
                <p className="text-gray-200">{evalItem.answer}</p>
              </div>
            </div>
            
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 bg-white/[0.01]">
              <div>
                <h5 className="flex items-center gap-2 font-semibold text-green-400 mb-2">
                  <CheckCircle className="w-4 h-4" /> Feedback
                </h5>
                <p className="text-gray-300 text-sm leading-relaxed">{evalItem.feedback}</p>
              </div>
              <div>
                <h5 className="flex items-center gap-2 font-semibold text-yellow-400 mb-2">
                  <TrendingUp className="w-4 h-4" /> Areas for Improvement
                </h5>
                <p className="text-gray-300 text-sm leading-relaxed">{evalItem.improvementArea}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
