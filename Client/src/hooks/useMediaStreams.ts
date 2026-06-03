import { useState, useCallback } from 'react';

export function useMediaStreams() {
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [screenStream, setScreenStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);

  const requestPermissions = useCallback(async () => {
    setError(null);
    try {
      const cam = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setCameraStream(cam);

      const screen = await navigator.mediaDevices.getDisplayMedia({ video: true });
      setScreenStream(screen);
      
      // Listen for screen share stop from browser UI
      screen.getVideoTracks()[0].onended = () => {
        setError("Screen sharing was stopped. This is required for the interview.");
        setScreenStream(null);
      };

      return true;
    } catch (err: any) {
      setError("Failed to access camera or screen share. Permissions are required.");
      console.error(err);
      return false;
    }
  }, []);

  const stopStreams = useCallback(() => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    if (screenStream) {
      screenStream.getTracks().forEach(track => track.stop());
      setScreenStream(null);
    }
  }, [cameraStream, screenStream]);

  return {
    cameraStream,
    screenStream,
    error,
    requestPermissions,
    stopStreams
  };
}
