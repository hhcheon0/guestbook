'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Heart, Bell, Menu, LogOut, User, Loader2, BookOpen, Sparkles, Check } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface Department {
  id: number;
  name: string;
  code: string;
}

interface Profile {
  id: string;
  email: string;
  display_name: string;
  avatar_url: string;
  department_id: number;
  departments?: Department;
}

interface Post {
  id: number;
  department_id: number;
  author_id: string;
  content: string;
  like_count: number;
  created_at: string;
  profiles: {
    display_name: string;
    avatar_url: string;
  };
  isLiked?: boolean;
}

export default function Home() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [tab, setTab] = useState<'all' | 'mine'>('all');
  const [message, setMessage] = useState('');
  
  // Loading states
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isProfileLoading, setIsProfileLoading] = useState(false);
  const [isDataLoading, setIsDataLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Setup Form State
  const [setupName, setSetupName] = useState('');
  const [setupDeptId, setSetupDeptId] = useState('');
  const [setupError, setSetupError] = useState('');
  const [isSavingSetup, setIsSavingSetup] = useState(false);

  // 1. Check Authentication & User Session
  useEffect(() => {
    const checkSession = async () => {
      try {
        const { data: { user }, error } = await supabase.auth.getUser();
        if (error || !user) {
          router.push('/login');
        } else {
          setUser(user);
          await loadProfile(user.id);
        }
      } catch (err) {
        console.error('Session check failed:', err);
        router.push('/login');
      } finally {
        setIsAuthLoading(false);
      }
    };

    checkSession();
  }, [router]);

  // 2. Load User Profile & Departments list if needed
  const loadProfile = async (userId: string) => {
    setIsProfileLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*, departments:department_id(*)')
        .eq('id', userId)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setProfile(data as Profile);
        await loadPostsAndLikes(data.department_id, userId);
      } else {
        // Fetch departments for the setup screen
        await fetchDepartments();
      }
    } catch (err) {
      console.error('Failed to load profile:', err);
    } finally {
      setIsProfileLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const { data, error } = await supabase
        .from('departments')
        .select('*')
        .order('name', { ascending: true });
      if (error) throw error;
      setDepartments(data || []);
    } catch (err) {
      console.error('Failed to fetch departments:', err);
    }
  };

  // 3. Load Posts and User's Likes
  const loadPostsAndLikes = async (departmentId: number, userId: string) => {
    setIsDataLoading(true);
    try {
      // Fetch posts
      const { data: postsData, error: postsError } = await supabase
        .from('posts')
        .select('*, profiles:author_id(display_name, avatar_url)')
        .eq('department_id', departmentId)
        .order('created_at', { ascending: false });

      if (postsError) throw postsError;

      // Fetch user's likes
      const { data: likesData, error: likesError } = await supabase
        .from('post_likes')
        .select('*')
        .eq('user_id', userId);

      if (likesError) throw likesError;

      const likedIds = new Set(likesData?.map(like => like.post_id));

      const processedPosts = (postsData || []).map((post: any) => ({
        ...post,
        isLiked: likedIds.has(post.id)
      }));

      setPosts(processedPosts);
    } catch (err) {
      console.error('Failed to fetch posts:', err);
    } finally {
      setIsDataLoading(false);
    }
  };

  // 4. Handle Profile/Department Setup Submission
  const handleProfileSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setSetupError('');
    if (!setupName.trim() || setupName.length < 2) {
      setSetupError('닉네임은 2자 이상 입력해 주세요.');
      return;
    }
    if (!setupDeptId) {
      setSetupError('학과를 선택해 주세요.');
      return;
    }

    setIsSavingSetup(true);
    try {
      const newProfile = {
        id: user.id,
        email: user.email,
        display_name: setupName.trim(),
        avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(setupName.trim())}&style=circle`,
        department_id: parseInt(setupDeptId)
      };

      const { data, error } = await supabase
        .from('profiles')
        .upsert(newProfile)
        .select('*, departments:department_id(*)')
        .single();

      if (error) throw error;

      setProfile(data as Profile);
      await loadPostsAndLikes(data.department_id, user.id);
    } catch (err: any) {
      console.error('Failed to save profile setup:', err);
      setSetupError('프로필 저장 에러: ' + (err.message || err.details || JSON.stringify(err)));
    } finally {
      setIsSavingSetup(false);
    }
  };

  // 5. Handle Guestbook Message Registration
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !profile || !user) return;
    if (message.length > 500) {
      alert('메시지는 최대 500자까지 작성할 수 있습니다.');
      return;
    }

    const currentMsg = message;
    setMessage('');
    setIsSubmitting(true);

    try {
      const { data, error } = await supabase
        .from('posts')
        .insert({
          content: currentMsg.trim(),
          department_id: profile.department_id,
          author_id: user.id
        })
        .select('*, profiles:author_id(display_name, avatar_url)')
        .single();

      if (error) throw error;

      setPosts(prev => [
        {
          ...data,
          isLiked: false,
          like_count: 0
        } as Post,
        ...prev
      ]);
    } catch (err: any) {
      console.error('Failed to insert post:', err);
      alert('방명록 등록에 실패했습니다. 다시 시도해 주세요.');
      setMessage(currentMsg); // restore text
    } finally {
      setIsSubmitting(false);
    }
  };

  // 6. Handle Like Toggle with Optimistic UI updates
  const handleLikeToggle = async (postId: number, currentLiked: boolean, currentCount: number) => {
    if (!user) return;

    // Optimistically update UI
    setPosts(prev => prev.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          isLiked: !currentLiked,
          like_count: currentCount + (currentLiked ? -1 : 1)
        };
      }
      return post;
    }));

    try {
      if (currentLiked) {
        // Unlike: delete row
        const { error } = await supabase
          .from('post_likes')
          .delete()
          .eq('post_id', postId)
          .eq('user_id', user.id);

        if (error) throw error;
      } else {
        // Like: insert row
        const { error } = await supabase
          .from('post_likes')
          .insert({
            post_id: postId,
            user_id: user.id
          });

        if (error) throw error;
      }
    } catch (err) {
      console.error('Like toggle failed, rolling back:', err);
      // Rollback: Reload from DB
      if (profile) {
        await loadPostsAndLikes(profile.department_id, user.id);
      }
    }
  };

  // 7. Handle Logout
  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      router.push('/login');
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  // Helper: Format Date beautifully
  const formatDate = (dateString: string) => {
    try {
      const d = new Date(dateString);
      return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
    } catch {
      return dateString;
    }
  };

  // Filter posts based on current active tab
  const displayedPosts = tab === 'all' 
    ? posts 
    : posts.filter(post => post.author_id === user?.id);

  // Loading Screen
  if (isAuthLoading || isProfileLoading) {
    return (
      <div className="flex flex-col min-h-screen items-center justify-center bg-[#FDF9F4] font-sans">
        <Loader2 className="w-10 h-10 text-[#D97746] animate-spin mb-4" />
        <p className="text-[14px] text-gray-500 font-medium">데이터를 안전하게 동기화하고 있습니다...</p>
      </div>
    );
  }

  // Profile & Department Setup Screen (If user profile doesn't exist)
  if (user && !profile) {
    return (
      <div className="flex flex-col min-h-screen bg-[#FDF9F4] font-sans justify-center items-center px-5">
        <div className="bg-white rounded-[32px] p-8 w-full max-w-md shadow-[0_8px_30px_rgba(0,0,0,0.03)] border border-orange-50/50">
          <div className="flex justify-center mb-4">
            <span className="w-14 h-14 bg-[#FFF3E8] rounded-2xl flex items-center justify-center text-[26px]">🎓</span>
          </div>
          
          <h2 className="text-[22px] font-bold text-gray-900 text-center mb-1">최초 프로필 설정</h2>
          <p className="text-[13px] text-gray-500 text-center mb-6">서비스 이용을 위해 닉네임과 학과를 설정해주세요</p>

          <form onSubmit={handleProfileSetup} className="space-y-4">
            <div>
              <label className="block text-[13px] font-bold text-gray-600 mb-1.5 ml-1">이메일 계정</label>
              <input
                type="text"
                disabled
                value={user?.email || ''}
                className="w-full bg-gray-50 border-transparent rounded-2xl px-4 py-3.5 text-[14px] text-gray-400 cursor-not-allowed outline-none"
              />
            </div>

            <div>
              <label className="block text-[13px] font-bold text-gray-600 mb-1.5 ml-1">닉네임</label>
              <input
                type="text"
                required
                value={setupName}
                onChange={(e) => setSetupName(e.target.value)}
                placeholder="닉네임을 입력해 주세요 (예: 홍길동)"
                className="w-full bg-[#FDF9F4] border-transparent rounded-2xl px-4 py-3.5 text-[14px] text-gray-900 focus:border-orange-200 focus:ring-2 focus:ring-orange-100 outline-none transition-all placeholder-gray-400"
              />
            </div>

            <div>
              <label className="block text-[13px] font-bold text-gray-600 mb-1.5 ml-1">소속 학과</label>
              <select
                required
                value={setupDeptId}
                onChange={(e) => setSetupDeptId(e.target.value)}
                className="w-full bg-[#FDF9F4] border-transparent rounded-2xl px-4 py-3.5 text-[14px] text-gray-900 focus:border-orange-200 focus:ring-2 focus:ring-orange-100 outline-none transition-all appearance-none"
              >
                <option value="">소속 학과를 선택하세요</option>
                {departments.length === 0 ? (
                  <option disabled value="">등록된 학과 정보가 없습니다 (DB 시드 필요)</option>
                ) : (
                  departments.map((dept) => (
                    <option key={dept.id} value={dept.id}>{dept.name}</option>
                  ))
                )}
              </select>
            </div>

            {setupError && (
              <p className="text-[12px] text-red-500 font-bold ml-1">{setupError}</p>
            )}

            <button
              type="submit"
              disabled={isSavingSetup || (departments.length === 0 && setupDeptId === '')}
              className="w-full bg-[#1A1A1A] hover:bg-black text-white rounded-2xl py-4 text-[15px] font-bold mt-4 transition-transform active:scale-95 flex items-center justify-center space-x-2 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {isSavingSetup ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>설정 저장 중...</span>
                </>
              ) : (
                <>
                  <Check className="w-5 h-5" />
                  <span>방명록 시작하기</span>
                </>
              )}
            </button>
          </form>
          
          <button 
            onClick={handleLogout}
            className="w-full text-center text-[13px] text-gray-400 hover:text-red-500 font-bold mt-6 flex items-center justify-center space-x-1.5 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>다른 계정으로 로그인</span>
          </button>
        </div>
      </div>
    );
  }

  // Guestbook Main Screen
  return (
    <div className="flex flex-col min-h-screen bg-[#FDF9F4] font-sans pb-24 relative overflow-x-hidden">
      
      {/* 8. Slide Drawer Menu (Sidebar) */}
      <div 
        className={`fixed inset-0 z-40 transition-opacity duration-300 ${
          isMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="absolute inset-0 bg-black/25 backdrop-blur-[2px]" onClick={() => setIsMenuOpen(false)}></div>
        <aside 
          className={`absolute left-0 top-0 bottom-0 w-72 bg-white shadow-2xl p-6 flex flex-col justify-between z-50 transform transition-transform duration-350 ease-out ${
            isMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div>
            <div className="flex items-center space-x-3 mb-8">
              <span className="w-10 h-10 bg-[#FFF3E8] rounded-xl flex items-center justify-center text-xl">🎓</span>
              <h2 className="text-base font-black text-gray-900">우리 학과 방명록</h2>
            </div>

            {/* Profile Info */}
            <div className="bg-[#FDF9F4] rounded-2xl p-4 border border-orange-50/50 mb-6">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-12 h-12 rounded-full overflow-hidden border border-white shadow-sm flex-shrink-0 bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={profile?.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-[14px] text-gray-900 truncate">{profile?.display_name}</div>
                  <div className="text-[11px] text-gray-500 truncate">{profile?.email}</div>
                </div>
              </div>
              <div className="pt-2 border-t border-orange-100 flex items-center space-x-1.5">
                <BookOpen className="w-4 h-4 text-[#D97746]" />
                <span className="text-[12px] font-bold text-[#D97746]">{profile?.departments?.name}</span>
              </div>
            </div>
          </div>

          <div>
            <button 
              onClick={handleLogout}
              className="w-full flex items-center justify-center space-x-2 py-3.5 bg-red-50 hover:bg-red-100 text-red-500 rounded-xl text-[14px] font-bold transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>로그아웃</span>
            </button>
          </div>
        </aside>
      </div>

      {/* App Bar */}
      <header className="flex items-center justify-between p-5 bg-[#FDF9F4] sticky top-0 z-10">
        <button className="text-black p-1 active:scale-90 transition-transform" onClick={() => setIsMenuOpen(true)}>
          <Menu size={26} strokeWidth={2.5} />
        </button>
        <div className="flex flex-col items-center">
          <h1 className="text-lg font-bold text-gray-900">우리 반 방명록</h1>
          <span className="text-[11px] text-[#D97746] font-bold -mt-0.5">{profile?.departments?.name}</span>
        </div>
        <button className="text-black p-1 active:scale-90 transition-transform relative">
          <Bell size={24} strokeWidth={2.5} />
          {/* Notification Badge Dot (Visual mockup decoration) */}
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#D97746] rounded-full border border-[#FDF9F4]"></span>
        </button>
      </header>

      {/* Tabs */}
      <div className="px-5 mb-4">
        <div className="flex bg-white rounded-full p-1 shadow-sm border border-orange-50/50">
          <button 
            onClick={() => setTab('all')}
            className={`flex-1 py-2.5 text-center text-sm font-bold rounded-full transition-all ${
              tab === 'all' 
                ? 'bg-[#FFF3E8] text-[#D97746]' 
                : 'bg-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            전체 글
          </button>
          <button 
            onClick={() => setTab('mine')}
            className={`flex-1 py-2.5 text-center text-sm font-bold rounded-full transition-all ${
              tab === 'mine' 
                ? 'bg-[#FFF3E8] text-[#D97746]' 
                : 'bg-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            내 글
          </button>
        </div>
      </div>

      {/* Content Area */}
      <main className="flex-1 px-5 space-y-4 overflow-y-auto min-h-0">
        {isDataLoading ? (
          // Loading Skeletons
          Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="bg-white rounded-3xl p-5 shadow-sm animate-pulse space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gray-100 rounded-full"></div>
                  <div className="h-4 w-16 bg-gray-100 rounded"></div>
                </div>
                <div className="h-3 w-16 bg-gray-100 rounded"></div>
              </div>
              <div className="space-y-2 pl-[52px]">
                <div className="h-4 bg-gray-100 rounded w-5/6"></div>
                <div className="h-4 bg-gray-100 rounded w-2/3"></div>
              </div>
              <div className="flex justify-end pt-2">
                <div className="h-4 w-10 bg-gray-100 rounded"></div>
              </div>
            </div>
          ))
        ) : displayedPosts.length === 0 ? (
          // Empty State
          <div className="bg-white rounded-[32px] p-10 shadow-sm border border-orange-50/50 flex flex-col items-center justify-center text-center">
            <span className="text-[32px] mb-2 animate-bounce">✍️</span>
            <h3 className="font-bold text-gray-800 text-[15px] mb-1">아직 방명록 글이 없습니다</h3>
            <p className="text-[12px] text-gray-400">우리 학과에 제일 먼저 따뜻한 메시지를 남겨보세요!</p>
          </div>
        ) : (
          displayedPosts.map((post) => (
            <div key={post.id} className="bg-white rounded-3xl p-5 shadow-sm border border-orange-50/10 hover:shadow-md transition-shadow relative overflow-hidden group">
              
              {/* Highlight own post (subtle left colored line) */}
              {post.author_id === user?.id && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#D97746]"></div>
              )}

              <div className="flex justify-between items-start mb-1">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-100 flex-shrink-0 border border-gray-100 shadow-sm">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={post.profiles?.avatar_url} alt={post.profiles?.display_name} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <div className="font-bold text-[15px] text-gray-900 flex items-center space-x-1.5">
                      <span>{post.profiles?.display_name}</span>
                      {post.author_id === user?.id && (
                        <span className="bg-[#FFF3E8] text-[#D97746] text-[10px] px-1.5 py-0.5 rounded-full font-black">내 글</span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-[13px] text-gray-400 font-medium mt-1">{formatDate(post.created_at)}</div>
              </div>
              
              <p className="text-gray-800 text-[14px] leading-relaxed whitespace-pre-wrap pl-[52px] mt-2">
                {post.content}
              </p>
              
              <div className="mt-3 flex justify-end">
                <button 
                  onClick={() => handleLikeToggle(post.id, !!post.isLiked, post.like_count)}
                  className={`flex items-center space-x-1.5 text-sm font-medium transition-all py-1 px-2.5 rounded-full ${
                    post.isLiked 
                      ? 'bg-red-50 text-red-500 scale-105' 
                      : 'hover:bg-gray-50 text-gray-500'
                  }`}
                >
                  <Heart size={18} className={post.isLiked ? 'fill-red-500 text-red-500' : 'text-gray-400 group-hover:scale-110 transition-transform'} />
                  <span>{post.like_count}</span>
                </button>
              </div>
            </div>
          ))
        )}
      </main>

      {/* Input Area (Fixed Bottom) */}
      <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-t from-[#FDF9F4] via-[#FDF9F4] to-transparent p-4 pb-8 pt-6 z-30">
        <div className="bg-white rounded-full p-1.5 pr-2 flex items-center shadow-[0_8px_30px_rgba(217,119,70,0.06)] border border-orange-100 max-w-xl mx-auto">
          <form onSubmit={handleSubmit} className="w-full flex items-center">
            <input 
              type="text" 
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={`${profile?.display_name || '사용자'}님, 메시지를 작성해보세요...`} 
              className="flex-1 bg-transparent border-none px-4 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-0"
              maxLength={500}
              disabled={isSubmitting}
            />
            <button 
              type="submit"
              disabled={isSubmitting || !message.trim()}
              className="bg-black text-white rounded-full px-6 py-2.5 text-sm font-bold transition-transform active:scale-95 disabled:bg-gray-100 disabled:text-gray-400 flex items-center space-x-1.5"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-orange-200 fill-orange-200" />
                  <span>등록</span>
                </>
              )}
            </button>
          </form>
        </div>
        {/* iOS Home Indicator mock line */}
        <div className="w-32 h-1 bg-black rounded-full mx-auto mt-6"></div>
      </div>
    </div>
  );
}
