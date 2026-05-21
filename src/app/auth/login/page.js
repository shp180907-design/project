"use client";

import { useState, useEffect } from "react";
import { dbStore } from "@/lib/dbStore";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Login() {
    const [studentId, setStudentId] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const router = useRouter();

    useEffect(() => {
        dbStore.init();
        // Redirect if already logged in
        if (dbStore.getCurrentUser()) {
            router.push("/");
        }
    }, [router]);

    const handleLogin = (e) => {
        e.preventDefault();
        setError("");

        if (!studentId) {
            setError("학번 또는 ID를 입력해 주세요.");
            return;
        }

        const user = dbStore.getUserByStudentId(studentId);
        if (user) {
            dbStore.setCurrentUser(user);
            // Trigger layout header session re-render
            window.dispatchEvent(new Event("auth-change"));
            
            if (user.role === 'admin') {
                router.push("/admin");
            } else {
                router.push("/");
            }
        } else {
            setError("등록되지 않은 학번/ID입니다. 회원가입을 먼저 진행해 주세요.");
        }
    };

    const handleQuickLogin = (id) => {
        setStudentId(id);
        setPassword("password123!");
        
        const user = dbStore.getUserByStudentId(id);
        if (user) {
            dbStore.setCurrentUser(user);
            window.dispatchEvent(new Event("auth-change"));
            if (user.role === 'admin') {
                router.push("/admin");
            } else {
                router.push("/");
            }
        }
    };

    return (
        <div className="max-w-4xl mx-auto my-12 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            
            {/* Left Column: Login Card */}
            <div className="glass-card border border-[#243557] rounded-2xl p-8 flex flex-col gap-6">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-white mb-1">통합로그인</h2>
                    <p className="text-[12px] text-gray-400">대구대학교 시설 통합 예약 시스템 로그인</p>
                </div>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-[12px] p-3 rounded-lg flex items-center gap-2">
                        <i className="fa-solid fa-circle-exclamation"></i>
                        <span>{error}</span>
                    </div>
                )}

                <form onSubmit={handleLogin} className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-[12px] font-semibold text-gray-400">학번 (또는 사번)</label>
                        <input 
                            type="text" 
                            placeholder="학번 8자리를 입력하세요" 
                            value={studentId}
                            onChange={(e) => setStudentId(e.target.value)}
                            className="w-full bg-[#0b0f19] text-white border border-[#243557] rounded-lg px-3 py-2.5 text-[13px] outline-none focus:border-[#10b981]"
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-[12px] font-semibold text-gray-400">비밀번호</label>
                        <input 
                            type="password" 
                            placeholder="비밀번호를 입력하세요" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-[#0b0f19] text-white border border-[#243557] rounded-lg px-3 py-2.5 text-[13px] outline-none focus:border-[#10b981]"
                        />
                    </div>

                    <button type="submit" className="btn btn-primary w-full py-2.5 mt-2 rounded-lg font-bold text-[14px]">
                        로그인
                    </button>
                </form>

                <div className="border-t border-[#243557] pt-4 text-center">
                    <p className="text-[12px] text-gray-400">
                        처음 방문하셨나요? <Link href="/auth/signup" className="text-[#10b981] font-semibold decoration-none">학번 인증 회원가입</Link>
                    </p>
                </div>
            </div>

            {/* Right Column: Demo quick helper guide */}
            <div className="glass-card border border-[#243557] rounded-2xl p-8 bg-[#1e2d4a]/20 flex flex-col gap-6">
                <div>
                    <h3 className="text-[16px] font-bold text-white mb-2">테스트용 간편 로그인 계정</h3>
                    <p className="text-[12px] text-gray-400 leading-relaxed">
                        실제 포털 연동 없이 예약 및 관리자 동작을 바로 확인하실 수 있도록 모의 계정 퀵 버튼을 제공합니다.
                    </p>
                </div>

                <div className="flex flex-col gap-3">
                    <button 
                        onClick={() => handleQuickLogin("22222043")}
                        className="btn btn-secondary justify-between w-full text-left bg-[#151f32]/80 hover:bg-[#1e2d4a]"
                    >
                        <div className="flex items-center gap-3">
                            <i className="fa-solid fa-graduation-cap text-[#10b981] text-lg"></i>
                            <div>
                                <span className="block text-[13px] font-bold text-white">김대구 (학생용 테스트 계정)</span>
                                <span className="text-[10px] text-gray-400">학번: 22222043</span>
                            </div>
                        </div>
                        <i className="fa-solid fa-chevron-right text-gray-500 text-[12px]"></i>
                    </button>

                    <button 
                        onClick={() => handleQuickLogin("admin")}
                        className="btn btn-secondary justify-between w-full text-left bg-[#151f32]/80 hover:bg-[#1e2d4a] border-[#f59e0b]/30"
                    >
                        <div className="flex items-center gap-3">
                            <i className="fa-solid fa-user-shield text-[#f59e0b] text-lg"></i>
                            <div>
                                <span className="block text-[13px] font-bold text-white">학생지원팀 (관리자용 계정)</span>
                                <span className="text-[10px] text-gray-400">사번: admin</span>
                            </div>
                        </div>
                        <i className="fa-solid fa-chevron-right text-gray-500 text-[12px]"></i>
                    </button>
                </div>

                <div className="bg-[#151f32]/40 p-4 rounded-xl border border-[#243557]">
                    <h4 className="text-[12px] font-bold text-[#f59e0b] mb-1.5">
                        <i className="fa-solid fa-triangle-exclamation mr-1"></i> 서비스 주요 안내
                    </h4>
                    <ul className="list-none text-[11px] text-gray-400 flex flex-col gap-1.5 pl-0">
                        <li>• 일반 스터디룸은 예약 즉시 확정 상태로 활성화됩니다.</li>
                        <li>• 대운동장, 세미나실 등 대형 시설은 관리자 승인 대기 상태로 예약됩니다. 사번 `admin`으로 로그인하여 승인 처리를 하실 수 있습니다.</li>
                    </ul>
                </div>
            </div>
        </div>
    );
}
