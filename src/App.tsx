import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { LEVELS } from './game/levels';
import { PlayablePrototype } from './components/PlayablePrototype';
import {
  CaseStudyHeader,
  GateStatesInspector,
  HeroSchematic,
  HowItWorksSection,
  LevelProgressionSection,
  ParticleSandbox,
  ScalabilitySection,
} from './components/CaseStudySections';

export default function App() {
  const [activeLevelId, setActiveLevelId] = useState<number>(1);
  const prototypeRef = useRef<HTMLElement | null>(null);

  const jumpToPrototype = (levelId?: number) => {
    if (typeof levelId === 'number') {
      setActiveLevelId(levelId);
    }
    prototypeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      prototypeRef.current?.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#F4EBDC] text-[#6B4F3B]">
      <CaseStudyHeader onJumpToPrototype={() => jumpToPrototype()} />

      <main>
        {/* 1. Hero — Switch Gate Introduction */}
        <section id="hero" className="py-12 sm:py-16">
          <div className="max-w-[1160px] mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6">
              <p className="text-xs font-display font-extrabold uppercase tracking-[0.14em] text-[#B58222]">
                01. New Obstacle Concept · Amaze GO!
              </p>
              <h1
                className="font-display font-black text-[#4A3325] mt-3 leading-[1.08] tracking-tight"
                style={{
                  fontSize: 'clamp(2.25rem, 4.2vw, 3.5rem)',
                  textWrap: 'balance',
                }}
              >
                Switch Gate
              </h1>
              <p className="text-base sm:text-lg text-[#6B4F3B] leading-relaxed mt-4 max-w-xl">
                An internal passage barrier paired with Key Arrows. Players
                unblock remote lanes by clearing the right arrow in sequence—adding
                causal puzzle depth while preserving Amaze GO!’s calm, uncluttered
                craft.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  data-start="true"
                  onClick={() => jumpToPrototype(1)}
                  className="px-6 py-3 rounded-2xl bg-[#D4A13B] hover:bg-[#C18F2D] text-white font-display font-extrabold text-[15px] shadow-[0_3px_0_#A6791F] active:translate-y-0.5 transition-all flex items-center gap-2 cursor-pointer"
                >
                  Play Interactive Prototype
                  <ArrowDown className="w-4 h-4" />
                </button>
                <a
                  href="#problem"
                  className="px-4 py-3 text-sm font-display font-bold text-[#6B4F3B] hover:text-[#4A3325] underline underline-offset-4 decoration-[#D4C2AA] transition-colors"
                >
                  Read Design Case Study
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroSchematic />
            </div>
          </div>
        </section>

        {/* 2. Design Problem & 3. Obstacle Concept */}
        <section id="problem" className="py-16 border-t border-[#E4D6C1]">
          <div className="max-w-[1160px] mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6">
              <p className="text-xs font-display font-extrabold uppercase tracking-[0.14em] text-[#B58222]">
                02. Design Problem
              </p>
              <h2 className="font-display font-black text-3xl text-[#4A3325] mt-2">
                Adding Causal Sequencing Beyond Local Ray Blocking
              </h2>
              <p className="text-[15px] text-[#6B4F3B] leading-relaxed mt-3">
                Standard Amaze GO! puzzles rely strictly on geometric overlap:
                arrow A blocks arrow B only when B’s exit ray passes directly
                through A’s body. On larger boards, players often clear edges
                mindlessly before untangling the core.
              </p>
              <p className="text-[15px] text-[#6B4F3B] leading-relaxed mt-3">
                Switch Gate introduces non-local dependency. An unblocked lane
                remains sealed behind an internal barrier until a specific Key
                Arrow elsewhere on the board is freed and exits first.
              </p>
            </div>

            <div
              id="concept"
              className="lg:col-span-6 rounded-[28px] bg-[#FBF7F0] border border-[#E4D6C1] p-6 sm:p-8"
            >
              <p className="text-xs font-display font-extrabold uppercase tracking-[0.14em] text-[#B58222]">
                03. Obstacle Concept
              </p>
              <h3 className="font-display font-black text-2xl text-[#4A3325] mt-2">
                Internal Barrier · 1:1 Key Pairing
              </h3>
              <ul className="space-y-3 mt-4 text-sm text-[#6B4F3B] leading-relaxed">
                <li>
                  <strong className="text-[#4A3325]">Placed inside the grid:</strong>{' '}
                  A horizontal or vertical barrier spans a specific internal
                  corridor seam—never sitting on the outer exit border.
                </li>
                <li>
                  <strong className="text-[#4A3325]">Key Arrows carry the match:</strong>{' '}
                  A crisp warm-gold key emblem sits on the tail of one arrow,
                  visually tied to its single target gate.
                </li>
                <li>
                  <strong className="text-[#4A3325]">Exit-activated unlock:</strong>{' '}
                  Merely tapping a blocked Key Arrow won’t trigger the key; it
                  must completely exit the board to launch its key toward the
                  gate.
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* 4. How It Works */}
        <HowItWorksSection />

        {/* 5. Playable Prototype (Main Focus) */}
        <section
          id="prototype"
          ref={prototypeRef}
          className="scroll-mt-14 py-10 sm:py-12 border-t border-[#E4D6C1] bg-[#EFE4D1]/55"
        >
          <div className="max-w-[1160px] mx-auto px-5 sm:px-8">
            <div className="text-center max-w-2xl mx-auto mb-5">
              <p className="text-xs font-display font-extrabold uppercase tracking-[0.14em] text-[#B58222]">
                05. Playable Prototype
              </p>
              <h2 className="font-display font-black text-2xl sm:text-3xl text-[#4A3325] mt-1.5">
                Test Switch Gate Live
              </h2>
              <p className="text-sm text-[#6B4F3B] mt-1.5">
                Tap arrows directly on the board to slide them off. Avoid closed
                gates and blocking arrows—or use Hint to reveal the next valid
                move.
              </p>

              {/* Direct Level Switcher Tabs */}
              <div
                role="tablist"
                aria-label="Prototype levels"
                className="inline-flex flex-wrap justify-center items-center gap-1.5 p-1.5 mt-4 rounded-2xl bg-[#E7DAC5] border border-[#DCCBB0]"
              >
                {LEVELS.map((lvl) => {
                  const isActive = lvl.id === activeLevelId;
                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveLevelId(lvl.id)}
                      className={`px-3 sm:px-4 py-2 rounded-xl text-xs font-display font-extrabold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-[#FFFDF9] text-[#4A3325] shadow-sm'
                          : 'text-[#7C614C] hover:text-[#4A3325]'
                      }`}
                    >
                      <span>{lvl.numberLabel}</span>
                      <span className="hidden sm:inline"> · {lvl.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Centerpiece Mobile-First Portrait Frame */}
            <PlayablePrototype
              activeLevelId={activeLevelId}
              onSelectLevel={setActiveLevelId}
            />

            <p className="text-center text-xs text-[#8C715B] mt-5">
              Hover a Key Arrow to preview its paired Switch Gate · Toggle grid
              dots or tap Hint below the board
            </p>
          </div>
        </section>

        {/* 6. Level Progression */}
        <LevelProgressionSection
          activeLevelId={activeLevelId}
          onSelectAndScroll={(id) => jumpToPrototype(id)}
        />

        {/* 7. Graphics & Animation */}
        <section id="graphics" className="py-16 border-t border-[#E4D6C1]">
          <div className="max-w-[1160px] mx-auto px-5 sm:px-8">
            <div className="max-w-2xl mb-8">
              <p className="text-xs font-display font-extrabold uppercase tracking-[0.14em] text-[#B58222]">
                07. Graphics &amp; Animation
              </p>
              <h2 className="font-display font-black text-3xl text-[#4A3325] mt-2">
                Integrated Into the Dotted Board Language
              </h2>
              <p className="text-[15px] text-[#6B4F3B] mt-2 leading-relaxed">
                Switch Gate borrows Amaze GO!’s warm wood-brown strokes, cream
                separation halos, and warm gold accents—avoiding harsh neon or
                heavy metal grates so unrelated paths remain readable.
              </p>
            </div>

            <GateStatesInspector />
          </div>
        </section>

        {/* 8. Particles & Special Effects */}
        <section id="effects" className="py-16 border-t border-[#E4D6C1]">
          <div className="max-w-[1160px] mx-auto px-5 sm:px-8">
            <div className="max-w-2xl mb-8">
              <p className="text-xs font-display font-extrabold uppercase tracking-[0.14em] text-[#B58222]">
                08. Particles &amp; Special Effects
              </p>
              <h2 className="font-display font-black text-3xl text-[#4A3325] mt-2">
                Key Flight, Lock Flash &amp; Barrier Dissolve
              </h2>
              <p className="text-[15px] text-[#6B4F3B] mt-2 leading-relaxed">
                Every state transition communicates cause and effect in under a
                second. Trigger each feedback sequence directly below or toggle
                slow motion to inspect the motion curve.
              </p>
            </div>

            <ParticleSandbox />
          </div>
        </section>

        {/* 9. Design Considerations */}
        <ScalabilitySection />
      </main>

      <footer className="border-t border-[#E4D6C1] py-8">
        <div className="max-w-[1160px] mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8C715B]">
          <div>
            <span className="font-display font-black text-[#6B4F3B]">
              Amaze{' '}
            </span>
            <span className="font-display font-black text-[#D4A13B]">GO!</span>
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            <span>Switch Gate Interactive Game Design Case Study</span>
          </div>
          <button
            type="button"
            onClick={() => jumpToPrototype()}
            className="font-display font-bold text-[#6B4F3B] hover:text-[#4A3325] cursor-pointer"
          >
            Back to Playable Prototype ↑
          </button>
        </div>
      </footer>
    </div>
  );
}
