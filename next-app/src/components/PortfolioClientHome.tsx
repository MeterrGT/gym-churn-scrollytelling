'use client';

import React, { useEffect } from 'react';
import { CyberCanvas } from '@/components/CyberCanvas';
import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/Hero';
import { About } from '@/components/About';
import { Skills } from '@/components/Skills';
import { Projects } from '@/components/Projects';
import { Contact } from '@/components/Contact';
import { Footer } from '@/components/Footer';
import { GlitchOverlay } from '@/components/GlitchOverlay';
import { useScrollspy } from '@/hooks/useScrollspy';
import { useHackerGlitch } from '@/hooks/useHackerGlitch';

export const PortfolioClientHome: React.FC = () => {
  const activeSection = useScrollspy(
    ['hero', 'about', 'skills', 'projects', 'contact'],
    200
  );

  const { isGlitchActive, displayedLines, handleNameClick, matrixCanvasRef } =
    useHackerGlitch();

  // Welcome console message (exact match to original portfolio)
  useEffect(() => {
    console.log(
      '%c[Metehan Gezer // Portfolyo] %cManisa Celal Bayar Üniversitesi Büyük Veri Analistliği',
      'color: #C77DFF; font-weight: bold; font-size: 13px;',
      'color: #94A3B8; font-size: 12px;'
    );
  }, []);

  return (
    <div className="portfolio-app-root">
      {/* Background Interactive Canvas and Ambient Glows */}
      <CyberCanvas />

      {/* 1. Navbar */}
      <Navbar activeSection={activeSection} />

      {/* 2. Hero Component */}
      <Hero onEasterEggClick={handleNameClick} />

      {/* 3. About Component ('Hakkımda') */}
      <About />

      {/* 4. Skills Component ('Beceriler') */}
      <Skills />

      {/* 5. Unified 2x3 Projects Grid */}
      <Projects />

      {/* 6. Contact Component ('İletişim') */}
      <Contact />

      {/* 7. Footer Component */}
      <Footer />

      {/* Hidden Easter Egg: Glitch & Hacker Mode Overlay */}
      <GlitchOverlay
        isActive={isGlitchActive}
        lines={displayedLines}
        canvasRef={matrixCanvasRef}
      />
    </div>
  );
};
