import { useState, useEffect, useRef } from 'react';

function NotchApp() {
  const [script, setScript] = useState('');
  const [settings, setSettings] = useState({
    speed: 4,
    fontSize: 16,
    textColor: '#FFFFFF',
    bgColor: '#000000',
    mirrorMode: false,
    notchMode: true
  });
  
  const [translateY, setTranslateY] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const contentRef = useRef(null);
  const requestRef = useRef(null);
  const prevTimeRef = useRef(null);

  useEffect(() => {
    // Load initial values from main process store
    window.electronAPI?.getStoreValue('script').then(s => {
      if (s) setScript(s.content);
    }).catch(console.error);
    
    window.electronAPI?.getStoreValue('settings').then(s => {
      if (s) setSettings(s);
    }).catch(console.error);

    // Listen to updates from Control Window
    window.electronAPI?.onUpdateScript((content) => setScript(content));
    window.electronAPI?.onUpdateSettings((settings) => setSettings(settings));
    
    // Playback commands
    window.electronAPI?.onPlay(() => setIsPlaying(true));
    window.electronAPI?.onPause(() => setIsPlaying(false));
    window.electronAPI?.onReset(() => {
      setTranslateY(settings.notchMode ? 38 : 80); // Reset to bottom boundary
    });
  }, [settings.notchMode]);

  useEffect(() => {
    const containerHeight = settings.notchMode ? 38 : 80;
    const pixelsPerFrame = settings.speed * 0.4;
    
    if (!isPlaying && requestRef.current) {
       cancelAnimationFrame(requestRef.current);
       prevTimeRef.current = null;
       return;
    }

    const animate = (time) => {
      if (prevTimeRef.current != null) {
        setTranslateY((prev) => {
          let textHeight = contentRef.current ? contentRef.current.offsetHeight : 0;
          let newY = prev - pixelsPerFrame;
          
          if (newY < -textHeight) {
            newY = containerHeight;
          }
          return newY;
        });
      }
      prevTimeRef.current = time;
      requestRef.current = requestAnimationFrame(animate);
    }
    
    if (isPlaying) {
      requestRef.current = requestAnimationFrame(animate);
    }

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    }
  }, [isPlaying, settings.speed, settings.notchMode, script]);

  // Initial translateY set
  useEffect(() => {
    setTranslateY(settings.notchMode ? 38 : 80);
  }, [settings.notchMode]);

  return (
    <div 
      className="w-screen h-screen overflow-hidden flex justify-center text-center transition-colors relative"
      style={{
        backgroundColor: settings.bgColor,
        borderRadius: settings.notchMode ? '0 0 12px 12px' : '0 0 22px 22px', // Tighter radius for notch mode
        maskImage: 'linear-gradient(to bottom, transparent, black 10%, black 90%, transparent)',
        WebkitMaskImage: 'linear-gradient(to bottom, transparent, black 10%, black 90%, transparent)'
      }}
      onMouseEnter={() => window.electronAPI?.trackMouseEvents(false)}
      onMouseLeave={() => window.electronAPI?.trackMouseEvents(true)}
    >
      <div 
        ref={contentRef}
        className="absolute w-full px-4 flex justify-center items-center font-mono whitespace-pre-wrap leading-relaxed"
        style={{
          transform: `translateY(${translateY}px) ${settings.mirrorMode ? 'scaleX(-1)' : ''}`,
          color: settings.textColor,
          fontSize: `${settings.fontSize}px`,
          textShadow: '0 0 2px rgba(255,255,255,0.3)',
          willChange: 'transform'
        }}
      >
        {script || 'NotchPrompter is Ready'}
      </div>
    </div>
  );
}

export default NotchApp;
