/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { DndContext, DragOverlay, closestCorners, PointerSensor, TouchSensor, useSensor, useSensors, defaultDropAnimationSideEffects, DropAnimation } from '@dnd-kit/core';
import { SortableContext, arrayMove, useSortable, rectSortingStrategy, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Menu, Volume2, VolumeX, X, RotateCcw, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';
import { Toaster, toast } from 'sonner';
import { StartScreen } from './components/StartScreen';
import { Leaderboard, ScoreEntry } from './components/Leaderboard';
import { TeacherDashboard } from './components/TeacherDashboard';

const ITEMS_DATA = [
  {
    id: 'lap-phuong-trinh', text: 'Lập phương trình biểu thị mối quan hệ giữa các đại lượng', type: 'action', color: 'bg-[#fde047]', border: 'border-[#eab308]', textCol: 'text-slate-800'
  },
  { id: 'chon-an', text: 'Chọn ẩn', type: 'action', color: 'bg-[#fde047]', border: 'border-[#eab308]', textCol: 'text-slate-800' },
  { id: 'bieu-dien', text: 'Biểu diễn các đại lượng chưa biết', type: 'action', color: 'bg-[#fde047]', border: 'border-[#eab308]', textCol: 'text-slate-800' },
  { id: 'giai-phuong-trinh', text: 'Giải phương trình', type: 'action', color: 'bg-[#fde047]', border: 'border-[#eab308]', textCol: 'text-slate-800' },
  { id: 'tra-loi', text: 'Trả lời', type: 'action', color: 'bg-[#fde047]', border: 'border-[#eab308]', textCol: 'text-slate-800' },
  { id: 'ro-muc-tieu', text: 'Rõ mục tiêu + đơn vị', type: 'warning', color: 'bg-[#ef4444]', border: 'border-[#b91c1c]', textCol: 'text-white' },
  { id: 'dieu-kien', text: 'Điều kiện phù hợp', type: 'warning', color: 'bg-[#ef4444]', border: 'border-[#b91c1c]', textCol: 'text-white' },
  { id: 'chuyen-ve', text: 'Quy tắc chuyển vế', type: 'warning', color: 'bg-[#ef4444]', border: 'border-[#b91c1c]', textCol: 'text-white' },
  { id: 'nhan-chia', text: 'Nhân chia đúng, cẩn thận', type: 'warning', color: 'bg-[#ef4444]', border: 'border-[#b91c1c]', textCol: 'text-white' },
  { id: 'doi-chieu', text: 'Đối chiếu điều kiện', type: 'warning', color: 'bg-[#ef4444]', border: 'border-[#b91c1c]', textCol: 'text-white' },
];

const EXACT_ORDER: Record<string, string[]> = {
  'step-1-action': ['chon-an', 'bieu-dien', 'lap-phuong-trinh'],
  'step-1-warning': ['ro-muc-tieu', 'dieu-kien'],
  'step-2-action': ['giai-phuong-trinh'],
  'step-2-warning': ['chuyen-ve', 'nhan-chia'],
  'step-3-action': ['tra-loi'],
  'step-3-warning': ['doi-chieu'],
};

const pointerSensorOptions = { activationConstraint: { distance: 5 } };
const touchSensorOptions = { activationConstraint: { delay: 100, tolerance: 5 } };

const dropAnimationConfig: DropAnimation = {
  sideEffects: defaultDropAnimationSideEffects({
    styles: { active: { opacity: '0.4' } },
  }),
  duration: 250,
  easing: 'cubic-bezier(0.18, 0.67, 0.6, 1.22)',
};

function ItemUI({ itemData, isOverlay = false, isDragging = false, setNodeRef, attributes, listeners, style }: any) {
  if (isDragging && !isOverlay) {
    return <div ref={setNodeRef} style={style} className="min-h-[48px] rounded-xl opacity-30 w-full max-w-[280px] bg-slate-200 border-2 border-dashed border-slate-400" />;
  }

  return (
    <div
      ref={!isOverlay ? setNodeRef : undefined}
      style={!isOverlay ? style : undefined}
      {...(!isOverlay ? listeners : {})}
      {...(!isOverlay ? attributes : {})}
      className={`
        touch-none relative flex items-center justify-center min-h-[44px] md:min-h-[48px] px-3 md:px-4 py-2 rounded-xl font-bold text-[13px] md:text-[15px] text-center
        cursor-grab select-none outline-none w-full max-w-[280px]
        ${itemData.color} ${itemData.textCol} border-2 ${itemData.border}
        ${isOverlay
          ? 'scale-105 rotate-2 shadow-2xl z-50 border-b-[4px] cursor-grabbing'
          : 'border-b-[4px] shadow-sm hover:-translate-y-[2px] hover:shadow-md'}
        [@media(max-height:600px)_and_(max-width:1024px)]:min-h-[32px] [@media(max-height:600px)_and_(max-width:1024px)]:text-[11px] [@media(max-height:600px)_and_(max-width:1024px)]:py-1 [@media(max-height:600px)_and_(max-width:1024px)]:px-2
      `}
    >
      <span className="leading-tight">{itemData.text}</span>
    </div>
  );
}

function SortableItem({ id, itemData }: any) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition: transition || 'transform 250ms cubic-bezier(0.18, 0.67, 0.6, 1.22)',
  };

  return <ItemUI itemData={itemData} isDragging={isDragging} setNodeRef={setNodeRef} attributes={attributes} listeners={listeners} style={style} />;
}

import { useDroppable } from '@dnd-kit/core';

function DroppableZone({ id, itemIds, items }: { id: string, itemIds: string[], items: any[] }) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <SortableContext items={itemIds} strategy={verticalListSortingStrategy}>
      <div
        ref={setNodeRef}
        className={`
          min-h-[80px] md:min-h-[120px] h-full w-full p-2 md:p-3 rounded-2xl flex flex-col gap-2 md:gap-3 items-center transition-colors duration-200
          ${isOver ? 'bg-blue-200/50 border-2 border-dashed border-blue-400 shadow-inner' : 'bg-transparent border-2 border-transparent'}
          [@media(max-height:600px)_and_(max-width:1024px)]:min-h-[40px] [@media(max-height:600px)_and_(max-width:1024px)]:p-1 [@media(max-height:600px)_and_(max-width:1024px)]:gap-1
        `}
      >
        {items.map((item) => (
          <SortableItem key={item.id} id={item.id} itemData={item} />
        ))}
      </div>
    </SortableContext>
  );
}

function SourceContainer({ itemIds, items }: { itemIds: string[], items: any[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: 'source' });

  return (
    <SortableContext items={itemIds} strategy={rectSortingStrategy}>
      <div
        ref={setNodeRef}
        className={`
          relative bg-white/90 backdrop-blur-sm border-4 border-slate-200 rounded-[2rem] p-3 md:p-6 flex flex-wrap gap-2 md:gap-4 shadow-xl min-h-[120px] md:min-h-[150px] w-full max-w-5xl justify-center items-center transition-colors duration-200
          ${isOver ? 'bg-blue-50/90 border-blue-300' : ''}
          [@media(max-height:600px)_and_(max-width:1024px)]:overflow-y-auto [@media(max-height:600px)_and_(max-width:1024px)]:max-h-[60vh] [@media(max-height:600px)_and_(max-width:1024px)]:p-2 [@media(max-height:600px)_and_(max-width:1024px)]:gap-1 [@media(max-height:600px)_and_(max-width:1024px)]:min-h-[80px]
        `}
      >
        {items.map((item: any) => (
          <SortableItem key={item.id} id={item.id} itemData={item} />
        ))}
        {items.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="absolute text-slate-400 font-bold text-xl flex items-center justify-center w-full h-full pointer-events-none"
          >
            Tuyệt vời! Hãy kiểm tra lại và nộp bài nhé! 🎉
          </motion.div>
        )}
      </div>
    </SortableContext>
  );
}

export default function App() {
  const [appState, setAppState] = useState<'start' | 'playing' | 'leaderboard' | 'teacher'>('start');
  const [playerName, setPlayerName] = useState('');
  const [isPortrait, setIsPortrait] = useState(window.innerHeight >= window.innerWidth);

  useEffect(() => {
    const handleResize = () => {
      setIsPortrait(window.innerHeight >= window.innerWidth);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const TOTAL_TIME = 600;

  const [itemsState, setItemsState] = useState<Record<string, string[]>>(() => {
    return {
      source: ITEMS_DATA.map(i => i.id),
      'step-1-action': [],
      'step-1-warning': [],
      'step-2-action': [],
      'step-2-warning': [],
      'step-3-action': [],
      'step-3-warning': [],
    };
  });

  const [activeId, setActiveId] = useState<string | null>(null);
  const [time, setTime] = useState(TOTAL_TIME);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Nhạc nền vui nhộn (nguồn miễn phí Public Domain)
  const BGM_URL = "/bg-music.mp3";

  // Hàm toggle nhạc
  const toggleMusic = () => {
    if (audioRef.current) {
      if (isMusicPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsMusicPlaying(!isMusicPlaying);
    }
  };

  const sensors = useSensors(
    useSensor(PointerSensor, pointerSensorOptions),
    useSensor(TouchSensor, touchSensorOptions)
  );

  useEffect(() => {
    if (appState !== 'playing') return;
    const timer = setInterval(() => {
      setTime(t => (t > 0 ? t - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [appState]);

  useEffect(() => {
    if (appState === 'playing' && audioRef.current && !isMusicPlaying) {
      audioRef.current.play().then(() => {
        setIsMusicPlaying(true);
      }).catch(console.error);
    }
  }, [appState]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const findContainer = (id: string) => {
    if (id in itemsState) return id;
    return Object.keys(itemsState).find((key) => itemsState[key].includes(id));
  };

  const handleDragStart = (event: any) => {
    setActiveId(event.active.id);
  };

  const handleDragOver = (event: any) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    const activeContainer = findContainer(activeId);
    const overContainer = findContainer(overId);

    if (!activeContainer || !overContainer || activeContainer === overContainer) {
      return;
    }

    setItemsState((prev) => {
      const activeItems = prev[activeContainer];
      const overItems = prev[overContainer];

      const activeIndex = activeItems.indexOf(activeId);
      const overIndex = overId in prev ? overItems.length : overItems.indexOf(overId);

      let newIndex;
      if (overId in prev) {
        newIndex = overItems.length + 1;
      } else {
        const isBelowOverItem =
          over &&
          active.rect.current.translated &&
          active.rect.current.translated.top > over.rect.top + over.rect.height;
        const modifier = isBelowOverItem ? 1 : 0;
        newIndex = overIndex >= 0 ? overIndex + modifier : overItems.length + 1;
      }

      return {
        ...prev,
        [activeContainer]: activeItems.filter((id) => id !== activeId),
        [overContainer]: [
          ...overItems.slice(0, newIndex),
          activeId,
          ...overItems.slice(newIndex),
        ],
      };
    });
  };

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    const activeContainer = findContainer(activeId);
    const overContainer = findContainer(overId);

    if (activeContainer && overContainer && activeContainer === overContainer) {
      const activeIndex = itemsState[activeContainer].indexOf(activeId);
      const overIndex = itemsState[overContainer].indexOf(overId);

      if (activeIndex !== overIndex) {
        setItemsState((prev) => ({
          ...prev,
          [activeContainer]: arrayMove(prev[activeContainer], activeIndex, overIndex),
        }));
      }
    }
  };

  const handleSubmit = () => {
    let score = 0;
    Object.keys(EXACT_ORDER).forEach(zone => {
      const currentItems = itemsState[zone];
      const correctItems = EXACT_ORDER[zone];

      if (zone.includes('action')) {
        for (let i = 0; i < correctItems.length; i++) {
          if (currentItems[i] === correctItems[i]) {
            score++;
          }
        }
      } else {
        for (const item of correctItems) {
          if (currentItems.includes(item)) {
            score++;
          }
        }
      }
    });

    const timeTaken = TOTAL_TIME - time;

    fetch('/api/scores', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name: playerName, score, timeTaken }),
    }).catch(console.error);

    if (score === 10) {
      toast.success(`Hoàn hảo! Bạn đạt 10/10 điểm trong ${formatTime(timeTaken)}! 🌟`);
      confetti({
        particleCount: 200,
        spread: 100,
        origin: { y: 0.5 },
        colors: ['#fde047', '#ef4444', '#3b82f6', '#4ade80', '#c084fc'],
        disableForReducedMotion: true
      });
    } else {
      toast.success(`Hoàn thành! Bạn đạt ${score}/10 điểm trong ${formatTime(timeTaken)}! 😊`);
    }

    setTimeout(() => {
      setAppState('leaderboard');
    }, 3000);
  };

  const handleReset = () => {
    setItemsState({
      source: ITEMS_DATA.map(i => i.id),
      'step-1-action': [],
      'step-1-warning': [],
      'step-2-action': [],
      'step-2-warning': [],
      'step-3-action': [],
      'step-3-warning': [],
    });
    setTime(TOTAL_TIME);
  };

  const getItemsForZone = (zoneId: string) => {
    return itemsState[zoneId].map(id => ITEMS_DATA.find(item => item.id === id)).filter(Boolean);
  };

  const sourceItems = getItemsForZone('source');
  const activeItemData = ITEMS_DATA.find(item => item.id === activeId);

  if (isPortrait && window.innerWidth < 800) {
    return (
      <div className="min-h-screen bg-[#f0f8ff] bg-[radial-gradient(#cbd5e1_2px,transparent_2px)] [background-size:30px_30px] flex items-center justify-center p-4 z-[9999] fixed inset-0">
        <div className="bg-white/95 backdrop-blur-md rounded-[2rem] border-4 border-slate-300 shadow-2xl p-8 max-w-sm text-center">
          <div className="text-6xl mb-6 flex justify-center">
            <span className="block" style={{ transform: 'rotate(-90deg)', fontSize: '4rem' }}>📱</span>
          </div>
          <h2 className="text-2xl font-black text-slate-800 mb-4 uppercase drop-shadow-sm">Xoay ngang màn hình</h2>
          <p className="text-slate-600 font-medium">Để chơi trải nghiệm mượt mà nhất, vui lòng xoay thiết bị của bạn nằm ngang nhé!</p>
        </div>
      </div>
    );
  }

  if (appState === 'start') {
    return <StartScreen onStart={(name) => { setPlayerName(name); handleReset(); setAppState('playing'); }} onTeacher={() => setAppState('teacher')} />;
  }

  if (appState === 'teacher') {
    return <TeacherDashboard onBack={() => setAppState('start')} />;
  }

  if (appState === 'leaderboard') {
    return <Leaderboard onBack={() => setAppState('start')} />;
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="min-h-screen bg-[#f0f8ff] bg-[radial-gradient(#cbd5e1_2px,transparent_2px)] [background-size:30px_30px] flex flex-col items-center py-6 font-sans selection:bg-blue-200 overflow-x-hidden">
        <Toaster position="top-right" richColors expand={true} />
        <audio ref={audioRef} src={BGM_URL} loop />

        {/* Header */}
        <div className="w-full max-w-5xl flex justify-between items-center px-4 md:px-6 mb-4 mt-2">
          <div className={`bg-white px-3 md:px-4 py-1.5 md:py-2 rounded-2xl shadow-sm border-2 flex items-center gap-1 md:gap-2 ${time === 0 ? 'border-red-400 animate-pulse' : 'border-slate-200'}`}>
            <img src="/icons/timer.png" alt="timer" className="w-6 h-6 md:w-8 md:h-8 object-contain" style={{ mixBlendMode: 'multiply' }} />
            <span className={`text-lg md:text-xl font-black ${time === 0 ? 'text-red-500' : 'text-slate-700'}`}>{formatTime(time)}</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setAppState('leaderboard')}
              className="bg-amber-100 px-3 md:px-4 py-1.5 md:py-2 rounded-2xl shadow-sm border-2 border-amber-300 flex items-center gap-1 md:gap-2 text-amber-800 hover:bg-amber-200 transition-colors font-bold active:scale-95 text-sm md:text-base"
            >
              <img src="/icons/trophy.png" alt="trophy" className="w-5 h-5 md:w-6 md:h-6 object-contain" style={{ mixBlendMode: 'multiply' }} /> <span className="hidden sm:inline">Bảng vàng</span>
            </button>
            <button
              onClick={handleReset}
              className="bg-white px-3 md:px-4 py-1.5 md:py-2 rounded-2xl shadow-sm border-2 border-slate-200 flex items-center gap-1 md:gap-2 text-slate-600 hover:bg-slate-50 hover:text-blue-600 transition-colors font-bold active:scale-95 text-sm md:text-base"
            >
              <RotateCcw size={18} className="md:w-[20px] md:h-[20px]" /> <span className="hidden sm:inline">Làm lại</span>
            </button>
          </div>
        </div>

        {/* Title */}
        <motion.h1
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-3xl md:text-5xl font-black text-slate-800 mb-4 md:mb-8 tracking-wider drop-shadow-md uppercase text-center [@media(max-height:600px)_and_(max-width:1024px)]:hidden"
          style={{ textShadow: '2px 2px 0px #fff, 4px 4px 0px #cbd5e1' }}
        >
          THẺ MẬT MÃ
        </motion.h1>

        {/* Form area: Side by side on mobile landscape */}
        <div className="flex flex-col [@media(max-height:600px)_and_(max-width:1024px)]:flex-row w-full max-w-5xl px-2 md:px-4 gap-4 pb-32">

          {/* Source Container */}
          <div className="w-full [@media(max-height:600px)_and_(max-width:1024px)]:w-[35%] flex justify-center z-10 relative">
            <SourceContainer itemIds={itemsState['source']} items={sourceItems} />
          </div>

          {/* Table Area */}
          <div className="w-full [@media(max-height:600px)_and_(max-width:1024px)]:w-[65%] relative flex flex-col items-center">

            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              className="w-full bg-white/90 backdrop-blur-md rounded-[2rem] border-4 border-slate-300 shadow-xl overflow-hidden flex flex-col"
            >
              {/* Table Header (Hidden on Mobile) */}
              <div className="hidden md:flex bg-[#3b82f6] text-white font-black text-xl border-b-4 border-slate-300 [@media(max-height:600px)_and_(max-width:1024px)]:hidden">
                <div className="w-24 p-4 flex items-center justify-center border-r-4 border-slate-300">Bước</div>
                <div className="flex-1 p-4 flex items-center justify-center border-r-4 border-slate-300">Hành động</div>
                <div className="flex-1 p-4 flex items-center justify-center">Cảnh báo</div>
              </div>

              {/* Table Rows */}
              {[1, 2, 3].map((step, index) => (
                <div key={step} className={`flex flex-col [@media(max-height:600px)_and_(max-width:1024px)]:flex-row ${index < 2 ? 'border-b-4 border-slate-300' : ''} bg-[#e0e7ff]`}>
                  <div className="w-full [@media(max-height:600px)_and_(max-width:1024px)]:w-20 md:w-24 p-1 md:p-4 flex items-center justify-center border-b-4 md:border-b-0 md:border-r-4 [@media(max-height:600px)_and_(max-width:1024px)]:border-b-0 [@media(max-height:600px)_and_(max-width:1024px)]:border-r-4 border-slate-300 font-black text-xl md:text-4xl text-slate-700 bg-blue-100 md:bg-transparent tracking-widest md:tracking-normal uppercase md:capitalize">
                    <span className="md:hidden [@media(max-height:600px)_and_(max-width:1024px)]:hidden mr-2">BƯỚC</span> {step}
                  </div>
                  <div className="flex-1 p-1 md:p-2 border-b-4 md:border-b-0 md:border-r-4 [@media(max-height:600px)_and_(max-width:1024px)]:border-b-0 [@media(max-height:600px)_and_(max-width:1024px)]:border-r-4 border-slate-300 bg-white/30 md:bg-transparent">
                    <div className="text-[10px] md:text-xs uppercase font-bold text-blue-600 mb-1 md:hidden [@media(max-height:600px)_and_(max-width:1024px)]:block text-center opacity-80 decoration-dashed underline decoration-blue-300 underline-offset-4">Hành động</div>
                    <DroppableZone id={`step-${step}-action`} itemIds={itemsState[`step-${step}-action`]} items={getItemsForZone(`step-${step}-action`)} />
                  </div>
                  <div className="flex-1 p-1 md:p-2 bg-rose-50/50 md:bg-transparent">
                    <div className="text-[10px] md:text-xs uppercase font-bold text-red-600 mb-1 md:hidden [@media(max-height:600px)_and_(max-width:1024px)]:block text-center opacity-80 decoration-dashed underline decoration-red-300 underline-offset-4">Cảnh báo</div>
                    <DroppableZone id={`step-${step}-warning`} itemIds={itemsState[`step-${step}-warning`]} items={getItemsForZone(`step-${step}-warning`)} />
                  </div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* Footer */}
        <div className="fixed bottom-0 w-full p-3 md:p-4 flex justify-between items-center bg-white border-t-4 border-slate-200 shadow-[0_-10px_30px_rgba(0,0,0,0.05)] z-50">
          <button className="hidden sm:block p-2 md:p-3 bg-slate-100 border-2 border-slate-300 rounded-2xl hover:bg-slate-200 text-slate-700 transition-all active:scale-95">
            <Menu size={20} className="md:w-[24px] md:h-[24px]" />
          </button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleSubmit}
            className="px-6 md:px-10 py-2 md:py-3 bg-blue-500 border-b-[4px] md:border-b-[6px] border-blue-700 active:border-b-0 active:translate-y-[4px] md:active:translate-y-[6px] rounded-2xl font-black text-white text-lg md:text-xl shadow-lg hover:brightness-110 transition-all mx-auto sm:mx-0"
          >
            NỘP BÀI
          </motion.button>

          <div className="flex gap-2 md:gap-3 absolute right-3 md:relative md:right-0">
            <button
              onClick={toggleMusic}
              className="p-2 md:p-3 bg-slate-100 border-2 border-slate-300 rounded-2xl hover:bg-slate-200 text-slate-700 transition-all active:scale-95"
            >
              {isMusicPlaying ? <Volume2 size={20} className="md:w-[24px] md:h-[24px]" /> : <VolumeX size={20} className="md:w-[24px] md:h-[24px]" />}
            </button>
            <button
              onClick={() => setAppState('start')}
              className="hidden sm:block p-2 md:p-3 bg-slate-100 border-2 border-slate-300 rounded-2xl hover:bg-slate-200 text-slate-700 transition-all active:scale-95"
            >
              <X size={20} className="md:w-[24px] md:h-[24px]" />
            </button>
          </div>
        </div>

        <DragOverlay dropAnimation={dropAnimationConfig}>
          {activeItemData ? <ItemUI itemData={activeItemData} isOverlay /> : null}
        </DragOverlay>
      </div>
    </DndContext>
  );
}

