'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) {
      alert(error.message);
    } else {
      alert('회원가입 성공! 로그인해주세요.');
      router.push('/login');
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#FDF9F4] font-sans">
      <header className="p-5 sticky top-0 z-10 flex items-center space-x-2">
        <span className="text-xl">🎓</span>
        <h1 className="text-lg font-bold text-gray-900">학과 방명록</h1>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-5 pb-20">
        <div className="bg-white rounded-[32px] p-8 w-full max-w-sm shadow-[0_8px_30px_rgb(0,0,0,0.04)] text-center">
          <h2 className="text-[22px] font-bold text-gray-900 mb-1">환영합니다!</h2>
          <p className="text-[13px] text-gray-500 mb-8">새로운 계정을 만들어보세요</p>

          <form onSubmit={handleSignup} className="space-y-4 text-left">
            <div>
              <label className="block text-[13px] font-bold text-gray-600 mb-1.5 ml-1">이메일</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="test@daegu.ac.kr"
                className="w-full bg-[#FDF9F4] border-transparent rounded-2xl px-4 py-3.5 text-[14px] text-gray-900 focus:border-orange-200 focus:ring-2 focus:ring-orange-100 outline-none transition-all placeholder-gray-400"
              />
            </div>
            <div>
              <label className="block text-[13px] font-bold text-gray-600 mb-1.5 ml-1">비밀번호</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="w-full bg-[#FDF9F4] border-transparent rounded-2xl px-4 py-3.5 text-[14px] text-gray-900 focus:border-orange-200 focus:ring-2 focus:ring-orange-100 outline-none transition-all placeholder-gray-400"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-[#1A1A1A] text-white rounded-2xl py-4 text-[15px] font-bold mt-8 transition-transform active:scale-95"
            >
              회원가입
            </button>
          </form>

          <div className="mt-7 text-[13px] text-gray-500">
            이미 계정이 있으신가요? <Link href="/login" className="text-gray-900 font-bold ml-1">로그인</Link>
          </div>
        </div>
      </main>
    </div>
  );
}
