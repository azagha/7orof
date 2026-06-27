import { QRCodeSVG } from 'qrcode.react';

interface HostLobbyProps {
  category: string;
  onStart: () => void;
  onBack: () => void;
}

const categoryLabel = (cat: string) => {
  switch (cat) {
    case 'quran': return 'القرآن الكريم';
    case 'football': return 'كرة القدم';
    case 'series': return 'مسلسلات';
    default: return 'عام';
  }
};

export default function HostLobby({ category, onStart, onBack }: HostLobbyProps) {
  // ── THE FIX ──
  // We add "/#/" before the path so your App.tsx "isHost" check actually catches it!
  const hostUrl = `${window.location.origin}/#/host?category=${category}`;

  return (
    <div className="relative flex flex-col items-center justify-center text-center w-full min-h-screen px-4 overflow-hidden">
      
      {/* Background Decorative Elements */}
      <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-brand-orange/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Back Button */}
      <button 
        onClick={onBack}
        className="absolute top-8 left-8 bg-white/10 hover:bg-white/20 text-white w-14 h-14 rounded-full flex items-center justify-center text-3xl transition-all duration-200 border border-white/30 cursor-pointer z-50 shadow-xl"
      >
        ←
      </button>

      {/* Content Container */}
      <div className="relative z-10 flex flex-col items-center max-w-2xl w-full">
        <h2 className="text-5xl font-black mb-4 text-white drop-shadow-lg tracking-tight">
          امسح الكود للتحكم
        </h2>
        
        <p className="text-xl text-gray-400 mb-10 font-bold">
          الفئة المختارة: <span className="text-brand-orange">{categoryLabel(category)}</span>
        </p>

        {/* Premium QR Code Card */}
        <div 
          className="p-8 rounded-[2.5rem] mb-12 shadow-[0_30px_60px_rgba(0,0,0,0.6)] transition-all duration-500 hover:scale-[1.02] border border-white/10"
          style={{ 
            background: 'rgba(255, 255, 255, 0.98)', 
            backdropFilter: 'blur(20px)'
          }}
        >
          <QRCodeSVG 
            value={hostUrl} 
            size={260} 
            level="H"
            includeMargin={false}
          />
        </div>

        {/* Instructions */}
        <div className="flex flex-col gap-2 mb-12 text-gray-300">
          <div className="flex items-center gap-3 justify-center">
            <span className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center font-bold text-sm">1</span>
            <p className="font-bold">افتح الكاميرا على هاتفك الشخصي</p>
          </div>
          <div className="flex items-center gap-3 justify-center">
            <span className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center font-bold text-sm">2</span>
            <p className="font-bold">امسح الكود لتظهر لك الأسئلة والأجوبة</p>
          </div>
        </div>

        {/* Start Game Button */}
        <button
          onClick={onStart}
          className="group relative overflow-hidden text-3xl font-black rounded-2xl px-20 py-6 transition-all duration-300 hover:-translate-y-2 cursor-pointer border-none text-white shadow-[0_15px_40px_rgba(249,115,22,0.4)] hover:shadow-[0_20px_50px_rgba(249,115,22,0.6)]"
          style={{
            background: 'linear-gradient(135deg, #ff8c00, #e63900)',
          }}
        >
          <span className="relative z-10 flex items-center gap-3">
            ابدأ اللعبة 🚀
          </span>
          <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
        </button>
      </div>

    </div>
  );
}