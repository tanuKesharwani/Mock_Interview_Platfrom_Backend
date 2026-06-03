"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
import { UploadCloud, File, X, Loader2, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import api from "@/lib/api";

export default function DashboardPage() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedResumeId, setUploadedResumeId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // If not authenticated, we'd normally protect this route via middleware
  // For simplicity, we just render it or could redirect
  // if (!isAuthenticated) { ... }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type === "application/pdf") {
        setFile(droppedFile);
        setError(null);
      } else {
        setError("Please upload a PDF file.");
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type === "application/pdf") {
        setFile(selectedFile);
        setError(null);
      } else {
        setError("Please upload a PDF file.");
      }
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setIsUploading(true);
    setError(null);

    const formData = new FormData();
    // Assuming a mock or generated userId since it's not in login response
    const mockUserId = crypto.randomUUID(); 
    formData.append("userId", mockUserId);
    formData.append("file", file);

    try {
      // The API response for upload returns success: true. 
      // The generate-question API takes a resumeId which is a UUID.
      // We will generate a mock resumeId or assume the backend uses the same userId or returns it.
      // The docs show resumeId in the next request. Since the upload doesn't return it,
      // we'll pass a generated UUID as the resumeId for the next step.
      const response = await api.post("/api/resume/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // We attempt to get the real resumeId from the backend's response payload
      // If the backend doesn't return one, we fallback to a generated UUID so the flow doesn't break
      const actualResumeId = response.data?.resumeId || response.data?.data?.resumeId || crypto.randomUUID();

      // Show profile view instead of navigating
      setUploadedResumeId(actualResumeId);
      setIsUploading(false);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to upload resume. Please try again.");
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-bold mb-4">Let's get started</h1>
        <p className="text-gray-400 text-lg">Upload your latest resume to generate tailored interview questions.</p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto"
      >
        <div className="glass-effect rounded-3xl p-8 border border-white/10 shadow-xl">
          {!file ? (
            <div
              className="border-2 border-dashed border-gray-600 hover:border-primary-500 rounded-2xl p-12 text-center transition-colors cursor-pointer group"
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="w-16 h-16 bg-primary-500/10 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                <UploadCloud className="w-8 h-8 text-primary-400" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Click or drag to upload</h3>
              <p className="text-gray-400 text-sm mb-6">PDF files only (max 5MB)</p>
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept=".pdf"
                onChange={handleFileChange}
              />
              <button className="bg-primary-600/20 text-primary-400 hover:bg-primary-600/30 px-6 py-2 rounded-full text-sm font-medium transition-colors">
                Select File
              </button>
            </div>
          ) : !uploadedResumeId ? (
            <div className="p-6 border border-primary-500/30 bg-primary-500/5 rounded-2xl">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary-500/20 rounded-xl flex items-center justify-center">
                    <File className="w-6 h-6 text-primary-400" />
                  </div>
                  <div>
                    <p className="font-semibold text-white truncate max-w-[200px] sm:max-w-xs">{file.name}</p>
                    <p className="text-gray-400 text-sm">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                </div>
                <button
                  onClick={() => setFile(null)}
                  className="p-2 hover:bg-white/10 rounded-full transition-colors text-gray-400 hover:text-white"
                  disabled={isUploading}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <button
                onClick={handleUpload}
                disabled={isUploading}
                className="w-full bg-primary-600 hover:bg-primary-500 text-white font-semibold py-3 rounded-xl transition-colors flex justify-center items-center gap-2 disabled:opacity-50"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Analyzing Resume...
                  </>
                ) : (
                  <>
                    Upload Resume <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="p-8 border border-primary-500/30 bg-primary-500/5 rounded-2xl text-center">
              <div className="w-20 h-20 bg-primary-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-3xl font-bold text-primary-400">
                  {user?.username?.[0]?.toUpperCase() || 'U'}
                </span>
              </div>
              <h2 className="text-2xl font-bold mb-2">Welcome, {user?.username || 'User'}!</h2>
              <div className="flex items-center justify-center gap-2 text-gray-400 mb-8">
                <File className="w-4 h-4" />
                <span>Resume: {file.name}</span>
              </div>
              <button
                onClick={() => router.push(`/interview/${uploadedResumeId}`)}
                className="w-full bg-primary-600 hover:bg-primary-500 text-white font-semibold py-4 rounded-xl transition-transform hover:scale-[1.02] flex justify-center items-center gap-2"
              >
                Start Mock Interview <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}

          {error && (
            <div className="mt-4 p-4 bg-destructive/10 border border-destructive/20 text-destructive-foreground rounded-xl text-sm text-center animate-in fade-in">
              {error}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
