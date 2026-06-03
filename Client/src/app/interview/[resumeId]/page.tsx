"use client";

import { useEffect, useState, useRef, use } from "react";
import { useRouter } from "next/navigation";
import { useInterviewStore } from "@/store/useInterviewStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useMediaStreams } from "@/hooks/useMediaStreams";
import { useSpeech } from "@/hooks/useSpeech";
import { useProctoring } from "@/hooks/useProctoring";
import api from "@/lib/api";
import { Loader2, Mic, MicOff, Video, AlertTriangle, CheckCircle, Monitor } from "lucide-react";
import { motion } from "framer-motion";

export default function InterviewPage({ params }: { params: Promise<{ resumeId: string }> }) {
  const router = useRouter();
  // Unwrap the promise params
  const { resumeId } = use(params);
  
  const { user } = useAuthStore();
  const { 
    questions, 
    setQuestions, 
    answers, 
    addAnswer, 
    currentQuestionIndex, 
    nextQuestion, 
    isInterviewActive, 
    startInterview, 
    endInterview,
    setResumeId
  } = useInterviewStore();

  const { cameraStream, screenStream, error: mediaError, requestPermissions, stopStreams } = useMediaStreams();
  const { speak, stopSpeaking, startListening, stopListening, transcript, isSpeaking, isListening, clearTranscript } = useSpeech();

  const [isLoading, setIsLoading] = useState(true);
  const [setupError, setSetupError] = useState<string | null>(null);
  const [violation, setViolation] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const screenRef = useRef<HTMLVideoElement>(null);

  // Fetch questions on mount
  useEffect(() => {
    setResumeId(resumeId);
    api.post(`/api/generate-question/${resumeId}`)
      .then(res => {
        if (res.data.success && res.data.questions?.questions) {
          setQuestions(res.data.questions.questions);
        } else {
          setSetupError("Failed to parse questions.");
        }
      })
      .catch(err => {
        // For development/mocking purposes, if API fails, fallback to mock questions
        console.warn("API failed, using mock questions for demonstration");
        setQuestions([
          { question: "Tell me about yourself and your experience with React." },
          { question: "How do you handle state management in a large Next.js application?" }
        ]);
        // setSetupError("Could not fetch questions. " + (err.response?.data?.message || ""));
      })
      .finally(() => setIsLoading(false));
  }, [resumeId, setQuestions, setResumeId]);

  // Connect streams to video elements
  useEffect(() => {
    if (videoRef.current && cameraStream) {
      videoRef.current.srcObject = cameraStream;
    }
    if (screenRef.current && screenStream) {
      screenRef.current.srcObject = screenStream;
    }
  }, [cameraStream, screenStream]);

  // Proctoring
  useProctoring(() => {
    if (isInterviewActive && !violation) {
      setViolation(true);
      endInterview();
      stopStreams();
      stopSpeaking();
      stopListening();
    }
  }, isInterviewActive);

  // Manage Interview Flow
  useEffect(() => {
    if (isInterviewActive && questions.length > 0 && !violation) {
      // Small delay before asking
      const timer = setTimeout(() => {
        const q = questions[currentQuestionIndex].question;
        clearTranscript();
        speak(q, () => {
          // Once speaking finishes, start listening for the answer
          startListening();
        });
      }, 1000);

      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInterviewActive, currentQuestionIndex, questions, violation]);

  const handleStart = async () => {
    const granted = await requestPermissions();
    if (granted) {
      startInterview();
    }
  };

  const handleNext = async () => {
    stopListening();
    // Save current answer
    addAnswer({
      question: questions[currentQuestionIndex].question,
      answer: transcript || "No answer provided.",
    });

    if (currentQuestionIndex < questions.length - 1) {
      nextQuestion();
    } else {
      // Submit
      await handleSubmitAll();
    }
  };

  const handleSubmitAll = async () => {
    setIsSubmitting(true);
    endInterview();
    stopStreams();
    stopSpeaking();
    
    // Save the last answer if it wasn't saved yet by handleNext
    // Wait, handleNext already adds it before reaching here if it was the last question
    // Actually, let's just make sure we capture it.
    
    // Using current Zustand state for answers. 
    // Since state update is async, we construct payload manually.
    const finalAnswers = [...answers];
    if (finalAnswers.length < questions.length) {
       finalAnswers.push({
         question: questions[currentQuestionIndex].question,
         answer: transcript || "No answer provided."
       });
    }

    const payload = {
      resumeId,
      userId: "74BC0B83-87B2-4051-8A89-C9AC4EBC94A0", // Mock userId as per docs
      answers: finalAnswers
    };

    try {
      // Save payload in local storage to pass to results page in case we want to fetch it there
      // Or just navigate to results which will read from the store/API
      
      const res = await api.post("/api/answer/evaluate", payload);
      if (res.data.success) {
        // For passing data to results without complex state management between routes,
        // we can store the result in localStorage
        localStorage.setItem("latest_evaluation", JSON.stringify(res.data.data));
        router.push("/interview/results");
      } else {
        setSetupError("Failed to evaluate answers.");
        setIsSubmitting(false);
      }
    } catch (err: any) {
      console.error(err);
      setSetupError("Error evaluating answers.");
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary-500" />
      </div>
    );
  }

  if (violation) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 bg-destructive/10">
        <div className="bg-card p-8 rounded-2xl border border-destructive/30 text-center max-w-md">
          <AlertTriangle className="w-16 h-16 text-destructive mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Interview Terminated</h2>
          <p className="text-gray-400 mb-6">
            We detected that you switched tabs or left the browser window. For security and integrity, the interview has been cancelled.
          </p>
          <button 
            onClick={() => router.push("/dashboard")}
            className="bg-white text-black font-semibold px-6 py-3 rounded-lg hover:bg-gray-200 transition"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!isInterviewActive) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <h1 className="text-3xl font-bold mb-4">Ready for your Interview?</h1>
        <p className="text-gray-400 mb-8">
          We have generated {questions.length} questions based on your resume. 
          <br />
          Please ensure you are in a quiet environment. You will need to share your screen and camera.
          Do not switch tabs during the interview.
        </p>

        {(mediaError || setupError) && (
          <div className="bg-destructive/10 text-destructive border border-destructive/20 p-4 rounded-lg mb-6">
            {mediaError || setupError}
          </div>
        )}

        <button
          onClick={handleStart}
          className="bg-primary-600 hover:bg-primary-500 text-white font-bold py-4 px-8 rounded-full text-lg transition-transform hover:scale-105 flex items-center gap-2 mx-auto"
        >
          <Video className="w-5 h-5" />
          Start Interview Now
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {isSubmitting ? (
        <div className="min-h-[60vh] flex flex-col items-center justify-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary-500 mb-4" />
          <h2 className="text-2xl font-bold">Evaluating your answers...</h2>
          <p className="text-gray-400">Our AI is analyzing your responses.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Interview Area */}
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-effect rounded-2xl p-6 border border-white/5 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gray-800">
                <motion.div 
                  className="h-full bg-primary-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${((currentQuestionIndex) / questions.length) * 100}%` }}
                />
              </div>

              <div className="flex items-center justify-between mb-4 mt-2">
                <span className="text-sm font-medium text-primary-400 uppercase tracking-wider">
                  Question {currentQuestionIndex + 1} of {questions.length}
                </span>
                {isSpeaking ? (
                  <div className="flex items-center gap-2 text-primary-400 text-sm animate-pulse">
                    <Video className="w-4 h-4" /> AI Speaking...
                  </div>
                ) : isListening ? (
                  <div className="flex items-center gap-2 text-green-400 text-sm animate-pulse">
                    <Mic className="w-4 h-4" /> Listening...
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-gray-500 text-sm">
                    <MicOff className="w-4 h-4" /> Processing...
                  </div>
                )}
              </div>
              
              <h2 className="text-2xl md:text-3xl font-bold leading-relaxed mb-6">
                {questions[currentQuestionIndex].question}
              </h2>

              <div className="bg-input/30 rounded-xl p-4 min-h-[150px] border border-white/5">
                <p className="text-gray-300 whitespace-pre-wrap font-mono text-sm leading-relaxed">
                  {transcript || (isListening ? "Start speaking..." : "Waiting...")}
                </p>
              </div>

              <div className="mt-6 flex justify-between items-center">
                <button
                  onClick={() => {
                    stopListening();
                    speak(questions[currentQuestionIndex].question, () => {
                      startListening();
                    });
                  }}
                  disabled={isSpeaking || isSubmitting}
                  className="bg-primary-600/20 text-primary-400 hover:bg-primary-600/30 font-semibold px-6 py-3 rounded-xl transition flex items-center gap-2 disabled:opacity-50"
                >
                  Repeat Question
                </button>

                <button
                  onClick={handleNext}
                  className="bg-white text-black font-semibold px-8 py-3 rounded-xl hover:bg-gray-200 transition flex items-center gap-2"
                >
                  {currentQuestionIndex < questions.length - 1 ? (
                    "Next Question"
                  ) : (
                    <>Submit Interview <CheckCircle className="w-5 h-5" /></>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Sidebar with Media Streams */}
          <div className="space-y-4">
            <div className="bg-black rounded-2xl overflow-hidden aspect-video border border-white/10 relative">
              <video 
                ref={videoRef} 
                autoPlay 
                muted 
                playsInline 
                className="w-full h-full object-cover transform -scale-x-100" 
              />
              <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-sm px-3 py-1 rounded-lg flex items-center gap-2 text-xs font-medium text-white">
                <Video className="w-3 h-3" /> Camera
              </div>
            </div>

            <div className="bg-black rounded-2xl overflow-hidden aspect-video border border-white/10 relative">
              <video 
                ref={screenRef} 
                autoPlay 
                muted 
                playsInline 
                className="w-full h-full object-cover" 
              />
              <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-sm px-3 py-1 rounded-lg flex items-center gap-2 text-xs font-medium text-white">
                <Monitor className="w-3 h-3" /> Screen Share
              </div>
            </div>

            <div className="glass-effect rounded-2xl p-4 border border-white/5">
               <h3 className="text-sm font-semibold text-gray-300 flex items-center gap-2 mb-2">
                 <AlertTriangle className="w-4 h-4 text-yellow-500" /> Strict Proctoring Active
               </h3>
               <p className="text-xs text-gray-400">
                 Navigating away from this tab will automatically terminate your interview. Ensure you remain focused on this window.
               </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
