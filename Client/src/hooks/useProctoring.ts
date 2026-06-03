import { useEffect } from 'react';

export function useProctoring(onViolation: () => void, isActive: boolean) {
  useEffect(() => {
    if (!isActive) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        // User switched tabs or minimized the browser
        onViolation();
      }
    };

    const handleBlur = () => {
      // User clicked outside the window (another monitor, app, etc.)
      onViolation();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
    };
  }, [isActive, onViolation]);
}
