import React, { useState, useEffect, useCallback, useRef } from 'react';
import { fetchBooks } from './services/geminiService';
import { Book, SwipeDirection } from './types';
import BookCard from './components/BookCard';
import MotionDetector from './components/MotionDetector';

export default function App() {
  const [books, setBooks] = useState<Book[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [direction, setDirection] = useState<SwipeDirection>(SwipeDirection.NONE);
  const [genre, setGenre] = useState("科幻");
  const [showDetails, setShowDetails] = useState(false); 
  const [showCatalog, setShowCatalog] = useState(false); 
  
  // Search State
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Ref for wheel throttling
  const lastWheelTime = useRef(0);

  // Load books on mount or genre change
  useEffect(() => {
    const loadBooks = async () => {
      setLoading(true);
      setShowDetails(false); 
      setShowCatalog(false);
      const data = await fetchBooks(genre);
      setBooks(data);
      setActiveIndex(0);
      setLoading(false);
    };
    loadBooks();
  }, [genre]);

  // Focus input when search opens
  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
        searchInputRef.current.focus();
    }
  }, [isSearchOpen]);

  const handleSwipe = useCallback((swipeDir: SwipeDirection) => {
    if (showDetails || showCatalog || isSearchOpen) return; 

    if (swipeDir === SwipeDirection.LEFT) {
      // Next book
      setDirection(SwipeDirection.LEFT);
      setActiveIndex((prev) => (prev < books.length - 1 ? prev + 1 : 0)); 
    } else if (swipeDir === SwipeDirection.RIGHT) {
      // Previous book
      setDirection(SwipeDirection.RIGHT);
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : books.length - 1)); 
    }

    // Reset direction indicator after animation
    setTimeout(() => setDirection(SwipeDirection.NONE), 800);
  }, [books.length, showDetails, showCatalog, isSearchOpen]);

  // Keyboard navigation fallback
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore navigation keys if user is typing in the search box
      if (e.target instanceof HTMLInputElement) {
          if (e.key === 'Escape') {
              setIsSearchOpen(false);
              e.target.blur();
          }
          return;
      }

      if (e.key === 'Escape') {
          if (showCatalog) setShowCatalog(false);
          else if (showDetails) setShowDetails(false);
          else if (isSearchOpen) setIsSearchOpen(false);
          return;
      }

      if (showDetails || showCatalog || isSearchOpen) return;

      if (e.key === 'ArrowRight') handleSwipe(SwipeDirection.LEFT);
      if (e.key === 'ArrowLeft') handleSwipe(SwipeDirection.RIGHT);
      if (e.key === 'Enter' || e.key === ' ') setShowDetails(true);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleSwipe, showDetails, showCatalog, isSearchOpen]);

  // Mouse Wheel navigation
  useEffect(() => {
      const handleWheel = (e: WheelEvent) => {
          // Disable wheel navigation if overlay is open
          if (showDetails || showCatalog || isSearchOpen) return;

          const now = Date.now();
          // Throttle: only allow swipe every 600ms
          if (now - lastWheelTime.current < 600) return;

          const threshold = 20; // Sensitivity threshold
          
          // Check for vertical or horizontal scroll
          if (Math.abs(e.deltaY) > threshold || Math.abs(e.deltaX) > threshold) {
              // Scroll Down (deltaY > 0) or Right (deltaX > 0) -> Next Book (Swipe Left visual)
              if (e.deltaY > 0 || e.deltaX > 0) {
                  handleSwipe(SwipeDirection.LEFT);
              } 
              // Scroll Up (deltaY < 0) or Left (deltaX < 0) -> Previous Book (Swipe Right visual)
              else {
                  handleSwipe(SwipeDirection.RIGHT);
              }
              lastWheelTime.current = now;
          }
      };

      window.addEventListener('wheel', handleWheel);
      return () => window.removeEventListener('wheel', handleWheel);
  }, [handleSwipe, showDetails, showCatalog, isSearchOpen]);

  const activeBook = books[activeIndex];

  // Helper to select book from catalog
  const handleSelectBook = (index: number) => {
      setActiveIndex(index);
      setShowCatalog(false);
      setShowDetails(false); // Reset to carousel view
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (searchInput.trim()) {
          setGenre(searchInput);
          setIsSearchOpen(false);
      }
  };

  return (
    <div className="min-h-screen bg-[#12100e] text-[#d4d4d4] overflow-hidden flex flex-col items-center justify-center relative perspective-container selection:bg-[#c5a065] selection:text-black">
      
      {/* Background Ambience Layer 1: Base Gradient */}
      <div className={`absolute inset-0 bg-gradient-to-b from-[#1a1816] via-[#12100e] to-[#0a0908] z-0 transition-opacity duration-1000 ${showDetails || showCatalog ? 'opacity-50' : 'opacity-100'}`}></div>
      
      {/* Darken overlay when details/catalog are shown */}
      <div className={`absolute inset-0 bg-black/80 z-0 pointer-events-none transition-opacity duration-1000 ${showDetails || showCatalog ? 'opacity-100' : 'opacity-0'}`}></div>

      {/* Background Ambience Layer 2: Texture */}
      <div className="absolute inset-0 opacity-5 z-0 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/wood-pattern.png')]"></div>

      {/* Background Ambience Layer 3: Atmospheric Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-[#8c7355] rounded-full blur-[120px] opacity-10 floating-light" style={{ animationDelay: '0s' }}></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[60vw] h-[60vw] bg-[#4a3b2a] rounded-full blur-[100px] opacity-10 floating-light" style={{ animationDelay: '4s' }}></div>

      {/* === CATALOG OVERLAY === */}
      <div className={`fixed inset-0 z-[100] bg-[#12100e]/95 backdrop-blur-xl transition-all duration-700 flex flex-col ${showCatalog ? 'opacity-100 pointer-events-auto clip-circle-in' : 'opacity-0 pointer-events-none clip-circle-out'}`}>
          {/* Catalog Header */}
          <div className="flex justify-between items-center p-10 border-b border-white/10">
              <h2 className="text-3xl font-display font-medium text-[#e6dace] tracking-wide">
                  藏书目录 <span className="text-[#8c7355] text-sm tracking-[0.3em] ml-4 font-serif uppercase">Index</span>
              </h2>
              <button onClick={() => setShowCatalog(false)} className="group flex items-center gap-2 text-[#666] hover:text-[#c5a065] transition-colors">
                  <span className="text-xs tracking-widest uppercase opacity-0 group-hover:opacity-100 transition-opacity">Close</span>
                  <div className="w-10 h-10 border border-white/10 rounded-full flex items-center justify-center group-hover:border-[#c5a065] transition-colors">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" /></svg>
                  </div>
              </button>
          </div>

          {/* Catalog Grid */}
          <div className="flex-1 overflow-y-auto p-10">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 max-w-7xl mx-auto">
                  {books.map((book, idx) => (
                      <button 
                        key={idx} 
                        onClick={() => handleSelectBook(idx)}
                        className={`group relative p-6 border text-left transition-all duration-300 hover:scale-[1.02] flex flex-col gap-4 overflow-hidden
                        ${activeIndex === idx 
                            ? 'border-[#c5a065] bg-[#c5a065]/10' 
                            : 'border-white/5 bg-white/5 hover:border-white/20 hover:bg-white/10'}`}
                      >
                          <div className="flex justify-between items-start">
                             <span className={`font-serif text-xs tracking-widest opacity-50 ${activeIndex === idx ? 'text-[#c5a065]' : ''}`}>NO. {String(idx + 1).padStart(2, '0')}</span>
                             {activeIndex === idx && <div className="w-1.5 h-1.5 rounded-full bg-[#c5a065] shadow-[0_0_8px_#c5a065]"></div>}
                          </div>
                          
                          <div>
                              <h3 className={`font-display font-bold text-xl mb-1 truncate ${activeIndex === idx ? 'text-white' : 'text-[#d4d4d4] group-hover:text-white'}`}>{book.title}</h3>
                              <p className="font-serif text-sm text-[#666] group-hover:text-[#888]">{book.author}</p>
                          </div>

                          <div className="mt-auto pt-4 border-t border-white/5 flex gap-2">
                             {book.tags.slice(0, 2).map(tag => (
                                 <span key={tag} className="text-[10px] uppercase tracking-wider px-2 py-0.5 border border-white/10 rounded-sm text-[#666]">
                                     {tag}
                                 </span>
                             ))}
                          </div>
                          
                          {/* Hover effect glow */}
                          <div className="absolute -right-10 -bottom-10 w-32 h-32 bg-white/5 rounded-full blur-2xl group-hover:bg-[#c5a065]/20 transition-colors duration-500 pointer-events-none"></div>
                      </button>
                  ))}
              </div>
          </div>
      </div>


      {/* === GESTURE FEEDBACK OVERLAYS === */}
      <div className={`fixed left-10 top-1/2 -translate-y-1/2 z-50 flex flex-col items-center gap-4 transition-all duration-500 ${direction === SwipeDirection.RIGHT ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-10 pointer-events-none'}`}>
          <div className="w-20 h-20 rounded-full border border-[#c5a065]/50 flex items-center justify-center bg-[#c5a065]/10 backdrop-blur-md shadow-[0_0_30px_rgba(197,160,101,0.3)]">
              <svg className="w-8 h-8 text-[#c5a065]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          </div>
          <span className="font-serif text-[#c5a065] tracking-[0.3em] text-sm uppercase">Previous</span>
      </div>

      <div className={`fixed right-10 top-1/2 -translate-y-1/2 z-50 flex flex-col items-center gap-4 transition-all duration-500 ${direction === SwipeDirection.LEFT ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-10 pointer-events-none'}`}>
          <div className="w-20 h-20 rounded-full border border-[#c5a065]/50 flex items-center justify-center bg-[#c5a065]/10 backdrop-blur-md shadow-[0_0_30px_rgba(197,160,101,0.3)]">
              <svg className="w-8 h-8 text-[#c5a065]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          </div>
          <span className="font-serif text-[#c5a065] tracking-[0.3em] text-sm uppercase">Next</span>
      </div>


      {/* Header */}
      <header className={`absolute top-0 left-0 right-0 p-10 z-40 flex justify-between items-start pointer-events-none transition-all duration-500 ${showDetails ? '-translate-y-full opacity-0' : 'translate-y-0 opacity-100'}`}>
        {/* Left: Logo */}
        <div className="flex flex-col pointer-events-auto select-none group">
            <h1 className="text-3xl font-display font-medium text-[#e6dace] tracking-wide leading-none group-hover:text-[#c5a065] transition-colors duration-500">
                灵犀<span className="text-[#8c7355] mx-2">·</span>书斋
            </h1>
            <span className="text-[10px] text-[#8c7355] tracking-[0.4em] uppercase mt-2 pl-1 border-t border-[#8c7355]/30 pt-2 w-full">
                Lingxi Library
            </span>
        </div>
        
        {/* Right: Controls */}
        <div className="flex items-center gap-8 pointer-events-auto pt-2">
            {/* Genre Nav (Hide on mobile or when search is expanding if needed, but keeping for desktop) */}
            <nav className={`flex gap-8 transition-opacity duration-300 ${isSearchOpen ? 'opacity-0 pointer-events-none hidden md:flex md:opacity-50' : 'opacity-100'}`}>
                {["科幻", "悬疑", "历史", "文学"].map((g) => (
                    <button 
                        key={g}
                        onClick={() => setGenre(g)}
                        className={`text-sm tracking-widest pb-1 transition-all duration-500 font-serif relative group overflow-hidden ${
                            genre === g 
                            ? 'text-[#c5a065]' 
                            : 'text-[#666] hover:text-[#999]'
                        }`}
                    >
                        {g}
                        <span className={`absolute bottom-0 left-0 w-full h-[1px] bg-[#c5a065] transition-transform duration-300 origin-left ${genre === g ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-50'}`}></span>
                    </button>
                ))}
            </nav>

            {/* Search Box (New) */}
            <div className="relative flex items-center">
                 <form 
                    onSubmit={handleSearchSubmit} 
                    className={`flex items-center transition-all duration-500 ease-in-out overflow-hidden ${isSearchOpen ? 'w-48 sm:w-64 opacity-100 mr-2' : 'w-0 opacity-0 mr-0'}`}
                 >
                    <input
                        ref={searchInputRef}
                        type="text"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        placeholder="Search topics..."
                        className="w-full bg-transparent border-b border-[#c5a065] text-[#e6dace] placeholder-[#666] focus:outline-none font-serif tracking-wide py-1 text-sm"
                    />
                 </form>
                 <button 
                    onClick={() => {
                        if (isSearchOpen && searchInput.trim()) {
                            handleSearchSubmit({ preventDefault: () => {} } as React.FormEvent);
                        } else {
                            setIsSearchOpen(!isSearchOpen);
                            if (!isSearchOpen) setTimeout(() => searchInputRef.current?.focus(), 100);
                        }
                    }}
                    className="group flex items-center justify-center w-10 h-10 text-[#e6dace] hover:text-[#c5a065] transition-colors"
                >
                    {isSearchOpen && !searchInput.trim() ? (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" /></svg>
                    ) : (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                    )}
                </button>
            </div>

            {/* Catalog Button */}
            <button 
                onClick={() => setShowCatalog(true)}
                className="group flex items-center gap-3 text-[#e6dace] hover:text-[#c5a065] transition-colors pl-8 border-l border-white/10"
                title="Open Catalog"
            >
                <span className="text-xs tracking-widest uppercase font-serif opacity-50 group-hover:opacity-100 transition-opacity hidden sm:block">目录</span>
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
            </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 w-full max-w-7xl h-[680px] flex items-center justify-center perspective-container">
        {loading ? (
            <div className="flex flex-col items-center gap-6 animate-pulse">
                <div className="w-16 h-24 border border-[#8c7355]/30 bg-[#8c7355]/5 rounded-sm flex items-center justify-center">
                    <div className="w-8 h-8 border-2 border-[#8c7355]/20 border-t-[#8c7355] rounded-full animate-spin"></div>
                </div>
                <p className="text-[#8c7355] font-serif text-xs tracking-[0.3em] uppercase">Retrieving Archives...</p>
                {genre !== "科幻" && genre !== "悬疑" && genre !== "历史" && genre !== "文学" && (
                    <p className="text-[#666] text-[10px] font-serif tracking-widest uppercase mt-[-10px]">Topic: {genre}</p>
                )}
            </div>
        ) : (
            <div className="relative w-full h-full flex items-center justify-center" style={{ transformStyle: 'preserve-3d' }}>
                {books.map((book, index) => {
                    const len = books.length;
                    // Calculate circular distance (shortest path)
                    let offset = index - activeIndex;
                    if (len > 0) {
                        if (offset > len / 2) offset -= len;
                        else if (offset < -len / 2) offset += len;
                    }
                    
                    if (!showDetails && Math.abs(offset) > 2) return null;
                    if (showDetails && index !== activeIndex) return null; 

                    return (
                        <BookCard 
                            key={`${book.title}-${index}`} 
                            book={book} 
                            isActive={index === activeIndex}
                            isExpanded={showDetails && index === activeIndex}
                            offset={offset}
                            onClick={() => index === activeIndex && setShowDetails(!showDetails)}
                        />
                    );
                })}

                {/* Details Panel */}
                <div 
                    className={`absolute right-[5%] top-1/2 -translate-y-1/2 w-[450px] flex flex-col items-start text-left z-50 pointer-events-auto transition-all duration-1000 ease-in-out ${showDetails ? 'opacity-100 translate-x-0 delay-300' : 'opacity-0 translate-x-20 pointer-events-none'}`}
                >
                    {activeBook && (
                        <>
                            <div className="w-12 h-[2px] bg-[#c5a065] mb-6"></div>
                            <h2 
                                className="text-6xl font-display font-bold text-white mb-4 leading-tight"
                                style={{ 
                                    background: 'linear-gradient(to bottom right, #fff 40%, #c5a065 100%)',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent' 
                                }}
                            >
                                {activeBook.title}
                            </h2>
                            <p className="text-xl font-serif italic text-[#c5a065] mb-8">{activeBook.author}</p>
                            <div className="flex gap-3 mb-8">
                                {activeBook.tags.map(tag => (
                                    <span key={tag} className="px-3 py-1 border border-white/20 text-xs tracking-widest uppercase text-white/60">
                                        {tag}
                                    </span>
                                ))}
                            </div>
                            <p className="text-[#a0a0a0] leading-loose font-serif text-lg mb-10 max-w-md border-l border-white/10 pl-6">
                                {activeBook.description}
                            </p>
                            <div className="flex gap-6 items-center">
                                <button className="px-8 py-3 bg-[#c5a065] text-[#12100e] font-serif font-bold tracking-widest hover:bg-[#dcc08e] transition-colors shadow-[0_0_20px_rgba(197,160,101,0.2)]">
                                    开始阅读
                                </button>
                                <button 
                                    onClick={() => setShowDetails(false)}
                                    className="px-6 py-3 border border-white/20 text-white/60 hover:text-white hover:border-white/50 transition-colors font-serif text-sm tracking-widest uppercase"
                                >
                                    返回书架
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        )}
      </main>

      {/* Footer / Controls Area */}
      
      {/* 1. Motion Detector */}
      <div className={`pointer-events-auto transition-opacity duration-500 ${showDetails || showCatalog ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
          <MotionDetector onSwipe={handleSwipe} isActive={!loading && !showDetails && !showCatalog && !isSearchOpen} />
      </div>

      {/* 2. Navigation Control */}
      <div className={`absolute bottom-12 left-1/2 -translate-x-1/2 z-50 flex items-center gap-16 px-12 py-4 pointer-events-auto transition-all duration-500 ${showDetails || showCatalog ? 'opacity-0 translate-y-10 pointer-events-none' : 'opacity-100 translate-y-0'}`}>
         <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#000]/40 to-transparent blur-xl"></div>
         <button 
            onClick={() => handleSwipe(SwipeDirection.RIGHT)} 
            className="group flex items-center gap-4 text-[#555] hover:text-[#c5a065] transition-colors relative z-10"
         >
            <span className="font-serif text-xs opacity-0 group-hover:opacity-100 transition-all -translate-x-4 group-hover:translate-x-0 duration-500 tracking-widest">PREV</span>
            <div className="w-12 h-[1px] bg-current opacity-50 group-hover:opacity-100 transition-all duration-300"></div>
         </button>
         <div className="flex flex-col items-center gap-2 relative z-10">
             <div className="w-1.5 h-1.5 rounded-full bg-[#8c7355] shadow-[0_0_10px_#8c7355]"></div>
         </div>
         <button 
            onClick={() => handleSwipe(SwipeDirection.LEFT)} 
            className="group flex items-center gap-4 text-[#555] hover:text-[#c5a065] transition-colors flex-row-reverse relative z-10"
         >
            <span className="font-serif text-xs opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0 duration-500 tracking-widest">NEXT</span>
            <div className="w-12 h-[1px] bg-current opacity-50 group-hover:opacity-100 transition-all duration-300"></div>
         </button>
      </div>

    </div>
  );
}