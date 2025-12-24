import React, { useMemo } from 'react';
import { Book } from '../types';

interface BookCardProps {
  book: Book;
  isActive: boolean;
  isExpanded: boolean;
  offset: number; // -1 (left), 0 (center), 1 (right)
  onClick: () => void;
}

const BookCard: React.FC<BookCardProps> = ({ book, isActive, isExpanded, offset, onClick }) => {
  // === 3D Configuration ===
  const BOOK_W = 400;
  const BOOK_H = 600;
  const BOOK_D = 50; 

  const getTransform = () => {
    // === EXPANDED STATE (Focus Mode) ===
    if (isExpanded) {
        if (isActive) {
            // More dynamic: Pull closer, slight lift (-Y), slight X rotation for 3D feel
            return `translateX(-55%) translateY(-2%) translateZ(120px) rotateY(-15deg) rotateX(2deg)`;
        } else {
            // Push others far away and scatter them slightly
            return `translateX(${offset * 150}%) translateZ(-1200px) rotateY(${offset * -30}deg)`;
        }
    }

    // === NORMAL CAROUSEL STATE ===
    const xBase = 120; // % spacing
    const zBase = -600; 
    const rBase = 50; 

    let translateX = offset * xBase;
    let translateZ = Math.abs(offset) * zBase;
    let rotateY = offset * -rBase;
    let rotateX = 0;
    
    if (offset === 0) {
        translateZ = 0;
        rotateY = 0;
        // Center item is flat
    } else {
        // Side items get a subtle tilt to emphasize depth
        rotateX = 5; 
    }

    return `translateX(${translateX}%) translateZ(${translateZ}px) rotateY(${rotateY}deg) rotateX(${rotateX}deg)`;
  };

  const absoluteCenter = "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2";

  // === Generative Cover Art Logic ===
  // Deterministically select a style based on book title length/char codes
  const coverArt = useMemo(() => {
    const seed = book.title.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const styleType = seed % 3; // 0: Portal, 1: Horizon, 2: Construct
    
    // Base colors derived from the book's suggested color but refined
    const baseColor = book.color;
    
    // Common overlay texture
    const textureOverlay = (
        <>
            <div className="absolute inset-0 opacity-[0.12] bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] mix-blend-overlay"></div>
            <div className="absolute inset-0 opacity-[0.05] bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] mix-blend-multiply"></div>
        </>
    );

    switch (styleType) {
        // Style 1: The Portal (Radial/Cosmic)
        case 0:
            return (
                <div className="w-full h-full relative overflow-hidden" style={{ background: '#1a1a1a' }}>
                    {/* Background Gradient */}
                    <div className="absolute inset-0" style={{ background: `radial-gradient(circle at 50% 30%, ${baseColor} 0%, #000 80%)`, opacity: 0.8 }}></div>
                    
                    {/* The Ring */}
                    <div className="absolute top-[30%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[280px] h-[280px] rounded-full border border-white/10 opacity-60"></div>
                    <div className="absolute top-[30%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[240px] h-[240px] rounded-full border-[0.5px] border-white/20 opacity-40"></div>
                    
                    {/* Abstract Blur */}
                    <div className="absolute bottom-[-10%] right-[-10%] w-[300px] h-[300px] rounded-full filter blur-[80px]" style={{ background: baseColor, opacity: 0.4 }}></div>
                    
                    {textureOverlay}
                    
                    {/* Typography Layout */}
                    <div className="absolute inset-0 p-8 flex flex-col justify-between items-center z-10">
                        <div className="mt-40 text-center relative">
                            <h1 className="text-5xl font-display font-bold text-white tracking-wider leading-tight drop-shadow-2xl mix-blend-overlay">{book.title}</h1>
                            <h1 className="text-5xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-b from-white via-white/80 to-transparent tracking-wider leading-tight absolute top-0 left-0 w-full">{book.title}</h1>
                        </div>
                        <div className="flex flex-col items-center gap-2 mb-8">
                            <div className="w-[1px] h-12 bg-gradient-to-b from-transparent via-white/50 to-transparent"></div>
                            <p className="font-serif text-lg tracking-[0.2em] uppercase text-white/70">{book.author}</p>
                        </div>
                    </div>
                </div>
            );

        // Style 2: The Horizon (Linear/Epic)
        case 1:
            return (
                <div className="w-full h-full relative overflow-hidden bg-[#0a0a0a]">
                    {/* Sky */}
                    <div className="absolute inset-0 h-[60%]" style={{ background: `linear-gradient(to bottom, #111 0%, ${baseColor}40 100%)` }}></div>
                    
                    {/* Sun/Moon */}
                    <div className="absolute top-[40%] left-1/2 -translate-x-1/2 w-32 h-32 rounded-full" style={{ background: `linear-gradient(to top, ${baseColor}, transparent)`, opacity: 0.6, filter: 'blur(20px)' }}></div>

                    {/* Ground/Terrain */}
                    <div className="absolute bottom-0 w-full h-[45%]" style={{ background: `linear-gradient(to top, #000 0%, ${baseColor} 100%)` }}>
                        <div className="absolute inset-0 bg-black/60"></div>
                    </div>
                    
                    {textureOverlay}

                    {/* Typography Layout */}
                    <div className="absolute inset-0 p-10 flex flex-col z-10">
                        <div className="flex-1 flex flex-col justify-center">
                            <p className="font-serif text-xs tracking-[0.3em] text-[#d4af37] mb-4 uppercase text-center opacity-80">Masterpiece Collection</p>
                            <h1 className="font-display font-bold text-6xl text-center text-[#e0e0e0] leading-[0.9]" style={{ textShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>
                                {book.title.split('').map((char, i) => (
                                    <span key={i} className="block">{char}</span>
                                ))}
                            </h1>
                        </div>
                        <div className="mt-auto border-t border-white/20 pt-6 flex justify-between items-end">
                            <p className="font-serif text-xl italic text-white/80">{book.author}</p>
                            <div className="w-8 h-8 border border-white/30 rounded-full flex items-center justify-center">
                                <span className="text-[10px] text-white/50">L</span>
                            </div>
                        </div>
                    </div>
                </div>
            );

        // Style 3: The Construct (Geometric/Modern)
        default:
            return (
                <div className="w-full h-full relative overflow-hidden bg-[#121212]">
                    {/* Geometric Shapes */}
                    <div className="absolute top-0 right-0 w-[80%] h-[120%] transform rotate-12 translate-x-1/3 -translate-y-1/4" style={{ background: baseColor, opacity: 0.8 }}></div>
                    <div className="absolute bottom-0 left-0 w-[60%] h-[60%] transform -rotate-6 -translate-x-1/4 translate-y-1/4 rounded-full mix-blend-multiply filter blur-3xl" style={{ background: '#000', opacity: 0.5 }}></div>
                    
                    {/* Grid Lines */}
                    <div className="absolute inset-0" style={{ 
                        backgroundImage: 'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
                        backgroundSize: '40px 40px'
                    }}></div>

                    {textureOverlay}

                    {/* Typography Layout */}
                    <div className="absolute inset-0 p-8 z-10 flex flex-col">
                        <div className="w-12 h-1 bg-white/80 mb-8"></div>
                        <h1 className="font-display font-black text-5xl text-white leading-tight mb-2 mix-blend-difference" style={{ writingMode: 'vertical-rl', textOrientation: 'upright' }}>
                            {book.title}
                        </h1>
                        <div className="absolute bottom-8 right-8 text-right">
                             <p className="font-serif text-2xl font-bold text-white mb-2 mix-blend-difference">{book.author}</p>
                             <div className="flex justify-end gap-2">
                                <span className="px-2 py-1 bg-white text-black text-[10px] font-bold uppercase tracking-wider">{book.tags[0]}</span>
                             </div>
                        </div>
                    </div>
                </div>
            );
    }
  }, [book]);

  return (
    <div
      className={`absolute flex items-center justify-center perspective-container 
        ${isActive ? 'cursor-pointer' : ''}`}
      onClick={isActive ? onClick : undefined}
      style={{
        width: `${BOOK_W}px`,
        height: `${BOOK_H}px`,
        transform: getTransform(),
        // Refined transition for better responsiveness and flow
        transition: "transform 0.9s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.6s ease",
        zIndex: isActive ? 50 : 30 - Math.abs(offset),
        // Hide non-active books when expanded
        opacity: isExpanded && !isActive ? 0 : (Math.abs(offset) > 2 ? 0 : 1),
        pointerEvents: isActive ? 'auto' : 'none',
        transformStyle: 'preserve-3d',
      }}
    >
        {/* Floor Shadow */}
        <div 
            className="absolute bottom-0 left-1/2 w-[300px] h-[300px] bg-black blur-3xl rounded-full"
            style={{
                transform: `translate(-40%, 160px) rotateX(90deg) scale(${isActive ? 1.2 : 0.8})`,
                opacity: isActive ? 0.5 : 0.2,
                transition: 'all 0.8s ease',
                pointerEvents: 'none'
            }}
        ></div>

        {/* The Book Mesh */}
        <div className="book-3d w-full h-full relative group" style={{ transformStyle: 'preserve-3d' }}>
            
            {/* --- FRONT COVER --- */}
            <div 
                className={`${absoluteCenter} overflow-hidden rounded-[2px] transition-all duration-500`}
                style={{
                    width: `${BOOK_W}px`,
                    height: `${BOOK_H}px`,
                    transform: `translate(-50%, -50%) translateZ(${BOOK_D / 2}px)`,
                    background: '#111', 
                    boxShadow: isExpanded ? 'inset 4px 0 20px rgba(0,0,0,0.6)' : 'inset 4px 0 10px rgba(0,0,0,0.5)' 
                }}
            >
                {/* Render the Generative Art */}
                {coverArt}

                {/* Lighting Gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-black/40 pointer-events-none z-20"></div>
                
                {/* Spine Groove Shadow */}
                <div className="absolute left-0 top-0 bottom-0 w-6 bg-gradient-to-r from-black/50 to-transparent z-20 mix-blend-multiply"></div>
                
                {/* Hover/Click Hint (Only when not expanded) */}
                {!isExpanded && isActive && (
                    <div className="absolute inset-0 bg-white/0 group-hover:bg-white/5 transition-colors duration-300 z-30 pointer-events-none flex items-center justify-center">
                         <div className="w-16 h-16 rounded-full border border-white/30 opacity-0 group-hover:opacity-100 transition-opacity scale-90 group-hover:scale-100 duration-500 flex items-center justify-center backdrop-blur-sm">
                             <span className="text-white/80 font-serif text-sm italic">Read</span>
                         </div>
                    </div>
                )}
            </div>

            {/* --- BACK COVER --- */}
            <div 
                className={`${absoluteCenter} rounded-[2px]`}
                style={{
                    width: `${BOOK_W}px`,
                    height: `${BOOK_H}px`,
                    transform: `translate(-50%, -50%) translateZ(-${BOOK_D / 2}px) rotateY(180deg)`,
                    background: book.color,
                }}
            >
                <div className="absolute inset-0 bg-black/80"></div>
                <div className="absolute inset-0 opacity-[0.1] bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]"></div>
                <div className="absolute inset-0 flex items-center justify-center opacity-30">
                    <span className="font-serif text-xs tracking-[0.2em] text-white">LINGXI ARCHIVE</span>
                </div>
            </div>

            {/* --- SPINE (LEFT) --- */}
            <div 
                className={`${absoluteCenter} flex items-center justify-center overflow-hidden`}
                style={{
                    width: `${BOOK_D}px`,
                    height: `${BOOK_H}px`,
                    transform: `translate(-50%, -50%) translateX(-${BOOK_W / 2}px) rotateY(-90deg)`,
                    transformOrigin: 'center', 
                    background: book.color,
                }}
            >
                <div className="absolute inset-0 bg-black/60"></div>
                <div className="absolute inset-0 opacity-[0.2] bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]"></div>
                
                <div className="w-[500px] flex items-center justify-between transform rotate-90 text-white/90">
                     <span className="text-[10px] uppercase tracking-widest opacity-50 truncate max-w-[100px]">{book.author}</span>
                     <span className="font-bold font-display tracking-wider truncate max-w-[280px] text-[#e0e0e0]">{book.title}</span>
                     <span className="w-1.5 h-1.5 rounded-full bg-white/50"></span>
                </div>
            </div>

            {/* --- PAGES (RIGHT) --- */}
            <div 
                className={`${absoluteCenter}`}
                style={{
                    width: `${BOOK_D - 4}px`, 
                    height: `${BOOK_H - 6}px`, 
                    transform: `translate(-50%, -50%) translateX(${BOOK_W / 2}px) rotateY(90deg)`,
                    transformOrigin: 'center',
                    background: '#fdfbf7',
                }}
            >
                <div className="w-full h-full" style={{
                    backgroundImage: 'repeating-linear-gradient(to right, #fdfbf7 0px, #e8e6e1 1px, #fdfbf7 3px)',
                    boxShadow: 'inset 0 0 10px rgba(0,0,0,0.1)'
                }}></div>
            </div>

            {/* --- TOP EDGE --- */}
            <div 
                className={`${absoluteCenter}`}
                style={{
                    width: `${BOOK_W - 2}px`,
                    height: `${BOOK_D - 4}px`,
                    transform: `translate(-50%, -50%) translateY(-${BOOK_H / 2}px) rotateX(90deg)`,
                    background: '#fdfbf7',
                }}
            >
                 <div className="w-full h-full" style={{
                    backgroundImage: 'repeating-linear-gradient(to bottom, #fdfbf7 0px, #e8e6e1 1px, #fdfbf7 3px)',
                }}></div>
            </div>

            {/* --- BOTTOM EDGE --- */}
            <div 
                className={`${absoluteCenter}`}
                style={{
                    width: `${BOOK_W - 2}px`,
                    height: `${BOOK_D - 4}px`,
                    transform: `translate(-50%, -50%) translateY(${BOOK_H / 2}px) rotateX(-90deg)`,
                    background: '#fdfbf7',
                }}
            >
                 <div className="w-full h-full" style={{
                    backgroundImage: 'repeating-linear-gradient(to bottom, #fdfbf7 0px, #e8e6e1 1px, #fdfbf7 3px)',
                }}></div>
            </div>

        </div>
    </div>
  );
};

export default BookCard;