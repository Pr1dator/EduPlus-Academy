import Navbar from './components/layout/Navbar';
import Hero from './components/home/Hero';
import Ecosystem from './components/home/Ecosystem';
import Features from './components/home/Features';
import StrategicInsights from './components/home/StrategicInsights';
import LiveClasses from './components/home/LiveClasses';
import Courses from './components/home/Courses';
import Testimonials from './components/home/Testimonials';
import CTA from './components/home/CTA';


function App() {
  return (
    <div className="min-h-screen bg-riot-obsidian text-white selection:bg-riot-teal/30">
      <Navbar />
      <main>
        <Hero />
        <Ecosystem />
        <Features />
        <StrategicInsights />
        <LiveClasses />
        <Courses />
        <Testimonials />
        <CTA />

        {/* Footer */}
        <footer className="py-24 bg-riot-obsidian relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />

          {/* Ambient Glow */}
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-logo-blue/5 blur-[100px] rounded-full pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 relative z-10 flex flex-col items-center">
            <div className="flex items-center gap-2 mb-8 opacity-80 grayscale hover:grayscale-0 transition-all duration-500">
              <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center font-black text-sm text-riot-obsidian">E</div>
              <span className="text-sm font-black tracking-tighter text-white italic">
                EDU <span className="text-logo-yellow">PLUS</span>
              </span>
            </div>

            <div className="mb-8 font-bold tracking-[0.4em] text-[11px] uppercase text-slate-500 flex items-center gap-4">
              <div className="h-px w-8 bg-white/10" />
              EDUPLUS ACADEMY E-LEARNING
              <div className="h-px w-8 bg-white/10" />
            </div>

            <p className="mb-8 font-medium text-slate-400 tracking-tight text-center max-w-md">
              Empowering the next generation of tech leaders through world-class education and mentorship.
            </p>

            <div className="text-[10px] uppercase font-bold tracking-[0.2em] text-slate-600 border-t border-white/5 pt-8 w-full text-center">
              &copy; 2026 EDUPLUS ACADEMY. ALL RIGHTS RESERVED.
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}

export default App;
