import React, { useEffect, useRef, useState, useCallback } from 'react';
import { SwipeDirection } from '../types';

interface MotionDetectorProps {
  onSwipe: (direction: SwipeDirection) => void;
  isActive: boolean;
}

// === 配置参数 ===
const CAPTURE_WIDTH = 64;   
const CAPTURE_HEIGHT = 48;
const MIN_PIXELS = 80;      
const SMOOTHING = 0.6;      

// === 区域定义 (0.0 - 1.0) ===
const ZONE_LEFT_EDGE = 0.25;
const ZONE_RIGHT_EDGE = 0.75;
const ZONE_CENTER_MIN = 0.4;
const ZONE_CENTER_MAX = 0.6;

const MotionDetector: React.FC<MotionDetectorProps> = ({ onSwipe, isActive }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const [machineState, setMachineState] = useState<'ready' | 'triggered_left' | 'triggered_right' | 'lost'>('lost');
  const [cursorX, setCursorX] = useState<number>(50);

  const requestRef = useRef<number>();
  const prevFrameRef = useRef<Uint8ClampedArray | null>(null);
  const smoothXRef = useRef<number>(50);

  useEffect(() => {
    const startVideo = async () => {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ 
          video: { 
            width: { ideal: 320 }, 
            height: { ideal: 240 },
            facingMode: "user",
            frameRate: { ideal: 30 }
          } 
        });
        setStream(s);
        if (videoRef.current) videoRef.current.srcObject = s;
        setError(null);
      } catch (err) {
        console.error(err);
        setError("无法访问摄像头");
      }
    };

    if (isActive) startVideo();
    else {
        if (stream) stream.getTracks().forEach(t => t.stop());
        setStream(null);
    }

    return () => {
        if (stream) stream.getTracks().forEach(t => t.stop());
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive]);

  const processFrame = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    if (video.readyState !== 4) {
        requestRef.current = requestAnimationFrame(processFrame);
        return;
    }

    const ctx = canvasRef.current.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, CAPTURE_WIDTH, CAPTURE_HEIGHT);
    const frame = ctx.getImageData(0, 0, CAPTURE_WIDTH, CAPTURE_HEIGHT);
    const data = frame.data;
    const len = data.length;

    if (!prevFrameRef.current) {
        prevFrameRef.current = new Uint8ClampedArray(data);
        requestRef.current = requestAnimationFrame(processFrame);
        return;
    }

    let sumX = 0;
    let count = 0;
    const prevData = prevFrameRef.current;

    for (let i = 0; i < len; i += 4) {
        const gray = (data[i] + data[i+1] + data[i+2]) / 3;
        const prevGray = (prevData[i] + prevData[i+1] + prevData[i+2]) / 3;
        
        if (Math.abs(gray - prevGray) > 20) {
            const x = (i / 4) % CAPTURE_WIDTH;
            sumX += x;
            count++;
        }
    }

    prevFrameRef.current.set(data);

    if (count > MIN_PIXELS) {
        // Mirror X
        const rawX = 1.0 - (sumX / count) / CAPTURE_WIDTH;
        const currX = smoothXRef.current / 100;
        const newX = currX * SMOOTHING + rawX * (1 - SMOOTHING);
        smoothXRef.current = newX * 100;
        
        setCursorX(Math.round(smoothXRef.current));

        setMachineState(prev => {
            if (prev === 'lost') return 'ready';

            if (prev === 'ready') {
                if (newX < ZONE_LEFT_EDGE) {
                    onSwipe(SwipeDirection.RIGHT);
                    return 'triggered_left';
                } 
                else if (newX > ZONE_RIGHT_EDGE) {
                    onSwipe(SwipeDirection.LEFT);
                    return 'triggered_right';
                }
            } 
            else if (prev === 'triggered_left' || prev === 'triggered_right') {
                if (newX > ZONE_CENTER_MIN && newX < ZONE_CENTER_MAX) {
                    return 'ready';
                }
            }
            return prev;
        });
    }

    requestRef.current = requestAnimationFrame(processFrame);
  }, [onSwipe]);

  useEffect(() => {
    if (stream) {
        requestRef.current = requestAnimationFrame(processFrame);
    }
    return () => {
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [stream, processFrame]);

  const getStatusText = () => {
      if (machineState === 'lost') return "手势感应...";
      if (machineState === 'triggered_left') return "请归位";
      if (machineState === 'triggered_right') return "请归位";
      return "就绪";
  };

  const isReady = machineState === 'ready';

  return (
    <div className="fixed bottom-10 right-10 z-50 flex flex-col items-center gap-3">
      {/* Frame Container */}
      <div 
        className={`relative w-28 h-20 bg-[#1a1816] transition-all duration-500 overflow-hidden
        ${machineState === 'ready' ? 'border border-[#8c7355]/50 shadow-[0_0_15px_rgba(140,115,85,0.2)]' : 'border border-[#444] opacity-50'}`}
      >
        <video ref={videoRef} autoPlay playsInline muted className="hidden" />
        <canvas ref={canvasRef} width={CAPTURE_WIDTH} height={CAPTURE_HEIGHT} className="hidden" />

        {/* Decorative Corner Markers (Viewfinder style) */}
        <div className="absolute top-1 left-1 w-2 h-2 border-t border-l border-[#8c7355]/60"></div>
        <div className="absolute top-1 right-1 w-2 h-2 border-t border-r border-[#8c7355]/60"></div>
        <div className="absolute bottom-1 left-1 w-2 h-2 border-b border-l border-[#8c7355]/60"></div>
        <div className="absolute bottom-1 right-1 w-2 h-2 border-b border-r border-[#8c7355]/60"></div>

        {/* Zones (Subtle) */}
        <div className="absolute inset-0 flex">
            <div className={`w-1/4 h-full border-r border-[#8c7355]/10 transition-colors ${machineState === 'triggered_left' ? 'bg-[#8c7355]/20' : ''}`}></div>
            <div className="w-2/4 h-full"></div>
            <div className={`w-1/4 h-full border-l border-[#8c7355]/10 transition-colors ${machineState === 'triggered_right' ? 'bg-[#8c7355]/20' : ''}`}></div>
        </div>

        {/* Cursor - A simple classic dot */}
        {machineState !== 'lost' && (
            <div 
                className={`absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-full transition-all duration-100 ease-out flex items-center justify-center
                ${isReady ? 'bg-[#c5a065]' : 'bg-[#555]'}`}
                style={{ 
                    left: `${cursorX}%`,
                    transform: `translate(-50%, -50%)`
                }}
            />
        )}

        {/* Error overlay */}
        {error && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#2c1b1b] text-[8px] text-[#e57373] tracking-widest">
                无法连接
            </div>
        )}
      </div>

      {/* Text Label */}
      <div className={`text-[10px] font-serif tracking-[0.2em] transition-colors duration-300
          ${isReady ? 'text-[#c5a065]' : 'text-[#666]'}`}>
          {getStatusText()}
      </div>
    </div>
  );
};

export default MotionDetector;