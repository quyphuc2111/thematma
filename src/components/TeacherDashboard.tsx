import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Leaderboard } from './Leaderboard';

interface TeacherDashboardProps {
  onBack: () => void;
}

export function TeacherDashboard({ onBack }: TeacherDashboardProps) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // If there is no proxy, fetching /api/login in local will fail depending on the setup.
    // The previous implementation mapped /api to the backend in nginx.
    fetch('/api/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ password }),
    })
      .then(res => res.json())
      .then(data => {
        setLoading(false);
        if (data.success) {
          setIsLoggedIn(true);
        } else {
          setError(data.error || 'Sai mật khẩu');
        }
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
        setError('Lỗi kết nối đến máy chủ');
      });
  };

  if (isLoggedIn) {
    return <Leaderboard onBack={onBack} isTeacher={true} />;
  }

  return (
    <div className="min-h-screen bg-[#f0f8ff] bg-[radial-gradient(#cbd5e1_2px,transparent_2px)] [background-size:30px_30px] flex items-center justify-center p-4 selection:bg-blue-200">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white/95 backdrop-blur-md rounded-[2rem] border-4 border-slate-300 shadow-2xl p-6 md:p-10 w-full max-w-md text-center relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-100 rounded-full blur-3xl -mr-16 -mt-16 opacity-60"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-yellow-100 rounded-full blur-3xl -ml-16 -mb-16 opacity-60"></div>
        
        <div className="relative z-10">
          <h1 className="text-3xl md:text-4xl font-black text-slate-800 mb-2 tracking-wide uppercase drop-shadow-sm pb-4 border-b-4 border-dashed border-slate-200" style={{ textShadow: '2px 2px 0px #fff, 4px 4px 0px #cbd5e1' }}>
            Giáo viên
          </h1>
          <p className="text-slate-500 font-medium mb-6 mt-2">Đăng nhập để xem danh sách điểm và quản lý bảng xếp hạng.</p>

          <form onSubmit={handleLogin} className="flex flex-col items-center gap-5">
            <div className="w-full relative">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu..."
                className="w-full px-6 py-4 text-xl font-bold text-slate-700 border-4 border-slate-300 rounded-2xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 focus:outline-none transition-all placeholder:font-medium placeholder:text-slate-400 bg-white"
                required
              />
            </div>
            {error && <div className="text-red-500 font-bold text-sm bg-red-50 py-2 px-4 rounded-xl border-2 border-red-200 w-full">{error}</div>}
            
            <div className="w-full mt-2 space-y-3">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-500 border-b-[6px] border-blue-700 hover:bg-blue-400 active:border-b-0 active:translate-y-[6px] disabled:opacity-70 disabled:active:border-b-[6px] disabled:active:translate-y-0 rounded-2xl font-black text-white text-xl px-4 py-4 transition-all tracking-wider shadow-sm uppercase flex items-center justify-center gap-2"
              >
                <span>{loading ? 'ĐANG ĐĂNG NHẬP...' : 'ĐĂNG NHẬP'}</span>
                {!loading && <img src="/icons/lock.png" alt="lock" className="w-6 h-6 object-contain" style={{ mixBlendMode: 'multiply' }} />}
              </button>

              <button
                type="button"
                onClick={onBack}
                className="w-full bg-slate-200 border-b-[6px] border-slate-400 hover:bg-slate-300 active:border-b-0 active:translate-y-[6px] rounded-2xl font-black text-slate-700 text-xl px-4 py-4 transition-all tracking-wider uppercase flex items-center justify-center gap-2"
              >
                <img src="/icons/back.png" alt="back" className="w-6 h-6 object-contain" style={{ mixBlendMode: 'multiply' }} />
                <span>QUAY LẠI</span>
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
