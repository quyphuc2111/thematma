import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface LeaderboardProps {
  onBack: () => void;
  isTeacher?: boolean;
}

export interface ScoreEntry {
  name: string;
  score: number;
  timeTaken: number;
  created_at?: string;
}

export function Leaderboard({ onBack, isTeacher = false }: LeaderboardProps) {
  const [scores, setScores] = useState<ScoreEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchScores = () => {
    setLoading(true);
    fetch('/api/scores')
      .then(res => res.json())
      .then(data => {
        setScores(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch leaderboard", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchScores();
  }, []);

  const handleResetScores = () => {
    if (window.confirm('Bạn có chắc chắn muốn xoá toàn bộ bảng xếp hạng?')) {
      fetch('/api/scores', {
        method: 'DELETE',
        headers: {
          'Authorization': 'Bearer fake-jwt-token-123'
        }
      })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          fetchScores();
          alert('Đã xoá bảng xếp hạng thành công!');
        } else {
          alert('Có lỗi xảy ra: ' + data.error);
        }
      })
      .catch(console.error);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-[#f0f8ff] bg-[radial-gradient(#cbd5e1_2px,transparent_2px)] [background-size:30px_30px] flex justify-center py-10 px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white/95 backdrop-blur-md rounded-[2rem] border-4 border-slate-300 shadow-2xl w-full max-w-2xl px-6 py-8 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-100 rounded-full blur-3xl -mr-16 -mt-16 opacity-60"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-100 rounded-full blur-3xl -ml-16 -mb-16 opacity-60"></div>

        <div className="relative z-10">
          <h1 className="text-3xl md:text-5xl font-black text-slate-800 mb-8 tracking-wider uppercase text-center border-b-4 border-dashed border-slate-200 pb-6 drop-shadow-sm flex items-center justify-center gap-3" style={{ textShadow: '2px 2px 0px #fff, 4px 4px 0px #cbd5e1' }}>
            <img src="/icons/trophy.png" alt="trophy" className="w-10 h-10 md:w-16 md:h-16 object-contain" style={{ mixBlendMode: 'multiply' }} />
            BẢNG XẾP HẠNG
          </h1>

          {loading ? (
            <div className="text-center text-slate-500 text-xl font-bold py-16 px-4 animate-pulse">
              Đang tải danh sách bảng vàng...
            </div>
          ) : scores.length === 0 ? (
            <div className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-2xl text-center text-slate-500 text-xl font-bold py-16 px-4">
              Chưa có ai hoàn thành. Bạn hãy là người xuất sắc đầu tiên nhé!
            </div>
          ) : (
            <div className="space-y-3 mb-8">
              <div className="flex justify-between items-center font-black text-slate-500 uppercase px-4 pb-3 border-b-2 border-slate-200 text-sm md:text-base tracking-wider">
                <span className="w-14 text-center">Hạng</span>
                <span className="flex-1 text-left pl-2">Người chơi</span>
                <span className="w-20 text-center">Điểm</span>
                <span className="w-24 text-right">Thời gian</span>
              </div>
              <div className="max-h-[50vh] overflow-y-auto pr-2 space-y-3 custom-scrollbar">
                {scores.map((score, index) => (
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    key={`${score.name}-${score.created_at}-${index}`}
                    className={`flex justify-between items-center p-4 rounded-2xl border-4 transition-all hover:-translate-y-1 hover:shadow-md
                      ${index === 0 ? 'bg-yellow-100 border-yellow-400 shadow-sm' :
                        index === 1 ? 'bg-slate-100 border-slate-400 shadow-sm' :
                          index === 2 ? 'bg-orange-50 border-orange-300 shadow-sm' : 'bg-white border-slate-200'}
                    `}
                  >
                    <div className="w-14 text-center flex items-center justify-center drop-shadow-sm">
                      {index === 0 ? <img src="/icons/gold_medal.png" alt="gold" className="w-8 h-8 md:w-10 md:h-10 object-contain" style={{ mixBlendMode: 'multiply' }} /> : 
                       index === 1 ? <img src="/icons/silver_medal.png" alt="silver" className="w-8 h-8 md:w-10 md:h-10 object-contain" style={{ mixBlendMode: 'multiply' }} /> : 
                       index === 2 ? <img src="/icons/bronze_medal.png" alt="bronze" className="w-8 h-8 md:w-10 md:h-10 object-contain" style={{ mixBlendMode: 'multiply' }} /> : 
                       <span className="text-slate-500 font-bold text-lg md:text-xl">#{index + 1}</span>}
                    </div>
                    <div className={`flex-1 font-black text-lg md:text-xl text-left pl-3 truncate ${index === 0 ? 'text-yellow-700' : 'text-slate-800'}`}>
                      {score.name}
                    </div>
                    <div className="w-20 font-bold text-lg md:text-xl text-slate-700 text-center">{score.score}/10</div>
                    <div className="w-24 font-black text-xl md:text-2xl text-blue-600 text-right font-mono tracking-tight">{formatTime(score.timeTaken)}</div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row justify-center mt-6 gap-4">
            <button
              onClick={onBack}
              className="w-full max-w-sm bg-slate-200 border-b-[6px] border-slate-400 hover:bg-slate-300 active:border-b-0 active:translate-y-[6px] rounded-2xl font-black text-slate-700 text-xl px-4 py-4 transition-all tracking-wider uppercase flex items-center justify-center gap-2"
            >
              <span className="flex items-center gap-2"><img src="/icons/back.png" alt="back" className="w-6 h-6 object-contain" style={{ mixBlendMode: 'multiply' }} /> QUAY LẠI</span>
            </button>
            {isTeacher && (
              <button
                onClick={handleResetScores}
                className="w-full max-w-sm bg-red-500 border-b-[6px] border-red-700 hover:bg-red-400 active:border-b-0 active:translate-y-[6px] rounded-2xl font-black text-white text-xl px-4 py-4 transition-all tracking-wider uppercase flex items-center justify-center gap-2"
              >
                <span className="flex items-center gap-2"><img src="/icons/trash.png" alt="trash" className="w-6 h-6 object-contain" style={{ mixBlendMode: 'multiply' }} /> RESET ĐIỂM</span>
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
