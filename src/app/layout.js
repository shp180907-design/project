"use client";

import { useEffect, useState } from "react";
import { dbStore } from "@/lib/dbStore";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import "./globals.css";

export default function RootLayout({ children }) {
    const [user, setUser] = useState(null);
    const pathname = usePathname();
    const router = useRouter();

    useEffect(() => {
        // Initialize localStorage database tables
        dbStore.init();
        
        // Load active session
        const currentUser = dbStore.getCurrentUser();
        setUser(currentUser);

        // Listen for login/logout state changes across pages
        const handleAuthChange = () => {
            setUser(dbStore.getCurrentUser());
        };
        window.addEventListener("auth-change", handleAuthChange);
        return () => window.removeEventListener("auth-change", handleAuthChange);
    }, [pathname]);

    const handleLogout = () => {
        dbStore.logout();
        setUser(null);
        window.dispatchEvent(new Event("auth-change"));
        router.push("/auth/login");
    };

    return (
        <html lang="ko">
            <head>
                <title>DU-FIRS 대구대학교 시설 통합 예약 시스템</title>
                <meta name="description" content="대구대학교 학생들을 위한 간편 실시간 공간 예약 및 승인 관리 시스템" />
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="true" />
                <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@500;700;800&family=Noto+Sans+KR:wght@300;400;500;700&display=swap" rel="stylesheet" />
                <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
            </head>
            <body>
                <div className="flex flex-col min-h-screen">
                    {/* Navigation Header */}
                    <header className="no-print bg-[#151f32] border-b border-[#243557] sticky top-0 z-50 px-6 py-4">
                        <div className="max-w-7xl mx-auto flex justify-between items-center">
                            {/* Logo */}
                            <Link href="/" className="flex items-center gap-3 decoration-none">
                                <div className="bg-gradient-to-br from-[#10b981] to-[#f59e0b] w-10 h-10 rounded-xl flex flex-col items-center justify-center font-bold text-white shadow-lg">
                                    <span className="text-[14px] leading-none">DU</span>
                                    <span className="text-[8px] tracking-wide opacity-90">FIRS</span>
                                </div>
                                <div className="text-white">
                                    <h2 className="text-[16px] font-bold tracking-tight">대구대학교</h2>
                                    <p className="text-[10px] text-gray-400">시설 통합 예약 시스템</p>
                                </div>
                            </Link>

                            {/* Nav menu links */}
                            <nav className="hidden md:flex items-center gap-8">
                                <Link href="/" className={`text-[14px] font-medium decoration-none transition-colors ${pathname === "/" ? "text-[#10b981]" : "text-gray-300 hover:text-white"}`}>
                                    <i className="fa-solid fa-list-ul mr-1.5"></i> 시설 목록
                                </Link>
                                <Link href="/mypage" className={`text-[14px] font-medium decoration-none transition-colors ${pathname === "/mypage" ? "text-[#10b981]" : "text-gray-300 hover:text-white"}`}>
                                    <i className="fa-solid fa-user mr-1.5"></i> 마이페이지
                                </Link>
                                {user?.role === "admin" && (
                                    <Link href="/admin" className={`text-[14px] font-medium decoration-none transition-colors ${pathname === "/admin" ? "text-[#f59e0b]" : "text-gray-300 hover:text-white"}`}>
                                        <i className="fa-solid fa-shield-halved mr-1.5"></i> 관리자 대시보드
                                    </Link>
                                )}
                            </nav>

                            {/* User authentication states */}
                            <div className="flex items-center gap-4">
                                {user ? (
                                    <div className="flex items-center gap-4">
                                        <div className="hidden sm:block text-right">
                                            <p className="text-[13px] font-semibold text-white">{user.name} ({user.student_id})</p>
                                            <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20">
                                                {user.role === "admin" ? "관리자" : "학생"}
                                            </span>
                                        </div>
                                        <button onClick={handleLogout} className="btn btn-secondary py-1.5 px-3.5 text-[12px] bg-slate-800 text-white border-none rounded-lg cursor-pointer">
                                            로그아웃
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2">
                                        <Link href="/auth/login" className="btn btn-secondary py-1.5 px-4 text-[12px] decoration-none rounded-lg text-white border-none bg-slate-800">
                                            로그인
                                        </Link>
                                        <Link href="/auth/signup" className="btn btn-primary py-1.5 px-4 text-[12px] decoration-none rounded-lg">
                                            회원가입
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>
                    </header>

                    {/* Main contents container */}
                    <main className="flex-grow max-w-7xl w-full mx-auto px-4 py-8">
                        {children}
                    </main>

                    {/* Footer */}
                    <footer className="no-print bg-[#0b0f19] border-t border-[#243557] py-6 px-6 text-center text-[12px] text-gray-500">
                        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
                            <p>© 2026 Daegu University. All rights reserved. (DU-FIRS v1.0.0)</p>
                            <div className="flex gap-6">
                                <span className="hover:text-white cursor-pointer">이용약관</span>
                                <span className="hover:text-white cursor-pointer">개인정보처리방침</span>
                                <span className="hover:text-white cursor-pointer">학생지원팀 053-850-5000</span>
                            </div>
                        </div>
                    </footer>
                </div>
            </body>
        </html>
    );
}
