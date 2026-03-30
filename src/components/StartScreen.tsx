import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface StartScreenProps {
  onStart: (name: string) => void;
  onTeacher: () => void;
}

export function StartScreen({ onStart, onTeacher }: StartScreenProps) {
  const [name, setName] = useState('');

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      try {
        if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen().catch(err => console.log(err));
        }
        if (window.screen && window.screen.orientation && (window.screen.orientation as any).lock) {
          await (window.screen.orientation as any).lock('landscape').catch((err: any) => console.log(err));
        }
      } catch (err) {
        console.warn('Cannot lock orientation', err);
      }
      onStart(name.trim());
    }
  };

  return (
    <div className="min-h-screen bg-[#f0f8ff] bg-[radial-gradient(#cbd5e1_2px,transparent_2px)] [background-size:30px_30px] flex items-center justify-center p-4 selection:bg-blue-200">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white/95 backdrop-blur-md rounded-[2rem] border-4 border-slate-300 shadow-2xl p-6 md:p-10 w-full max-w-2xl text-center relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-100 rounded-full blur-3xl -mr-16 -mt-16 opacity-60"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-yellow-100 rounded-full blur-3xl -ml-16 -mb-16 opacity-60"></div>

        <div className="relative z-10">
          <h1 className="text-4xl md:text-6xl font-black text-slate-800 mb-6 tracking-wide uppercase drop-shadow-sm pb-6 border-b-4 border-dashed border-slate-200" style={{ textShadow: '2px 2px 0px #fff, 4px 4px 0px #cbd5e1' }}>
            THẺ MẬT MÃ
          </h1>

          <div className="bg-blue-50/80 border-2 border-blue-200 rounded-2xl p-5 md:p-6 mb-8 text-left text-slate-700 shadow-inner">
            <h2 className="text-xl md:text-2xl font-black text-blue-700 mb-3 uppercase tracking-wider flex items-center gap-2">
              <img src="/icons/scroll.png" alt="scroll" className="w-6 h-6 md:w-8 md:h-8 object-contain" style={{ mixBlendMode: 'multiply' }} /> Hướng dẫn chơi:
            </h2>
            <ul className="space-y-3 font-medium text-base md:text-lg">
              <li className="flex items-start gap-2">
                <span className="text-blue-500 font-bold">•</span>
                <span>Kéo thả các <strong>Hành động</strong> và <strong>Cảnh báo</strong> vào đúng các Bước.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 font-bold">•</span>
                <span>Hành động cần phải đặt <strong>đúng thứ tự</strong> theo từng bước.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 font-bold">•</span>
                <span>Cảnh báo chỉ cần nằm <strong>đúng bước</strong>, không phân biệt thứ tự.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 font-bold">•</span>
                <span>Bấm <strong>NỘP BÀI</strong> để hoàn thành giải cứu thẻ mật mã! Xin mời!</span>
              </li>
            </ul>
          </div>

          <form onSubmit={handleStart} className="flex flex-col items-center gap-5">
            <div className="w-full max-w-md relative">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nhập tên của bạn..."
                className="w-full px-6 py-4 text-xl font-bold text-slate-700 border-4 border-slate-300 rounded-2xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 focus:outline-none transition-all placeholder:font-medium placeholder:text-slate-400 bg-white"
                required
                maxLength={30}
              />
            </div>
            <div className="w-full max-w-md mt-2">
              <button
                type="submit"
                className="w-full bg-blue-500 border-b-[6px] border-blue-700 hover:bg-blue-400 active:border-b-0 active:translate-y-[6px] rounded-2xl font-black text-white text-xl px-4 py-4 transition-all tracking-wider shadow-sm uppercase flex items-center justify-center gap-2"
              >
                <span>CHƠI NGAY</span>
                <img src="/icons/rocket.png" alt="rocket" className="w-6 h-6 md:w-8 md:h-8 object-contain" style={{ mixBlendMode: 'multiply' }} />
              </button>
            </div>
          </form>

          <div className="mt-8 flex justify-center">
            <button
              onClick={onTeacher}
              type="button"
              className="text-slate-500 hover:text-slate-700 font-bold text-sm tracking-wide transition-colors flex items-center gap-2 mt-4"
            >
              <img src="/icons/teacher.png" alt="teacher" className="w-6 h-6 object-contain" style={{ mixBlendMode: 'multiply' }} />
              <span>Tài khoản Giáo viên</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
