'use client';

import { useState } from 'react';
import { Heart, Bell, Menu } from 'lucide-react';
import Image from 'next/image';

export default function Home() {
  const [tab, setTab] = useState<'all' | 'mine'>('all');
  const [message, setMessage] = useState('');

  // Dummy data matching the image
  const posts = [
    {
      id: 1,
      authorName: '홍길동',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jane&style=circle',
      content: '안녕하세요! 새로운 프로젝트\n시작해서 너무 기대돼요 🚀\n모두 화이팅!',
      createdAt: '2026.05.20',
      likeCount: 12,
      isLiked: true,
    },
    {
      id: 2,
      authorName: '김민지',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John&style=circle',
      content: '오늘 수업도 정말 재미있었어요!\n다음 프로젝트도 기대할게요 😋',
      createdAt: '2026.05.20',
      likeCount: 8,
      isLiked: true,
    },
    {
      id: 3,
      authorName: '이서준',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah&style=circle',
      content: '새로운 프랙티자 성징적이에요!\n선생님 감사합니다 🙌',
      createdAt: '2026.05.19',
      likeCount: 15,
      isLiked: true,
    }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    console.log('Submit message:', message);
    setMessage('');
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#FDF9F4] font-sans pb-24">
      {/* App Bar */}
      <header className="flex items-center justify-between p-5 bg-[#FDF9F4] sticky top-0 z-10">
        <button className="text-black p-1">
          <Menu size={26} strokeWidth={2.5} />
        </button>
        <h1 className="text-lg font-bold text-gray-900">우리 반 방명록</h1>
        <button className="text-black p-1">
          <Bell size={24} strokeWidth={2.5} />
        </button>
      </header>

      {/* Tabs */}
      <div className="px-5 mb-4">
        <div className="flex bg-white rounded-full p-1 shadow-sm border border-orange-50/50">
          <button 
            onClick={() => setTab('all')}
            className={`flex-1 py-2.5 text-center text-sm font-bold rounded-full transition-colors ${
              tab === 'all' 
                ? 'bg-[#FFF3E8] text-[#D97746]' 
                : 'bg-transparent text-gray-500'
            }`}
          >
            전체 글
          </button>
          <button 
            onClick={() => setTab('mine')}
            className={`flex-1 py-2.5 text-center text-sm font-bold rounded-full transition-colors ${
              tab === 'mine' 
                ? 'bg-[#FFF3E8] text-[#D97746]' 
                : 'bg-transparent text-gray-500'
            }`}
          >
            내 글
          </button>
        </div>
      </div>

      {/* Content Area */}
      <main className="flex-1 px-5 space-y-4 overflow-y-auto">
        {posts.map((post) => (
          <div key={post.id} className="bg-white rounded-3xl p-5 shadow-sm">
            <div className="flex justify-between items-start mb-1">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-100 flex-shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={post.avatar} alt={post.authorName} className="w-full h-full object-cover" />
                </div>
                <div className="font-bold text-[15px] text-gray-900">{post.authorName}</div>
              </div>
              <div className="text-[13px] text-gray-400 font-medium mt-1">{post.createdAt}</div>
            </div>
            <p className="text-gray-800 text-[14px] leading-relaxed whitespace-pre-wrap ml-13 mt-2 pl-[52px]">
              {post.content}
            </p>
            <div className="mt-3 flex justify-end">
              <button className="flex items-center space-x-1.5 text-sm font-medium text-gray-600">
                <Heart size={18} className={post.isLiked ? 'fill-[#FF4B4B] text-[#FF4B4B]' : 'text-gray-400'} />
                <span>{post.likeCount}</span>
              </button>
            </div>
          </div>
        ))}
      </main>

      {/* Input Area (Fixed Bottom) */}
      <div className="fixed bottom-0 left-0 right-0 bg-[#FDF9F4] p-4 pb-8">
        <div className="bg-white rounded-full p-1.5 pr-2 flex items-center shadow-[0_4px_20px_rgba(0,0,0,0.05)] border border-gray-100">
          <form onSubmit={handleSubmit} className="w-full flex items-center">
            <input 
              type="text" 
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="메시지를 입력하세요..." 
              className="flex-1 bg-transparent border-none px-4 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-0"
              maxLength={500}
            />
            <button 
              type="submit"
              className="bg-black text-white rounded-full px-6 py-2.5 text-sm font-bold transition-transform active:scale-95 disabled:bg-gray-300 disabled:text-gray-500"
            >
              등록
            </button>
          </form>
        </div>
        {/* iOS Home Indicator mock line for design fidelity */}
        <div className="w-32 h-1 bg-black rounded-full mx-auto mt-6"></div>
      </div>
    </div>
  );
}
