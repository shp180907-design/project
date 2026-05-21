"use client";

import { useState } from "react";
import { dbStore } from "@/lib/dbStore";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Signup() {
    const [studentId, setStudentId] = useState("");
    const [name, setName] = useState("");
    const [department, setDepartment] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const router = useRouter();

    const handleSignup = (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        // Validation
        if (!studentId || studentId.length !== 8 || isNaN(studentId)) {
            setError("올바른 학번 8자리를 입력해 주세요.");
            return;
        }
        if (!name || !department || !phone || !email || !password) {
            setError("모든 필드를 기입해 주세요.");
            return;
        }

        // Email Domain Validation (PRD Requirement: F-USR-01)
        const isOfficialEmail = email.endsWith("@daegu.ac.kr") || email.endsWith("@office.daegu.ac.kr");
        if (!isOfficialEmail) {
            setError("이메일은 대구대학교 포털 메일(@daegu.ac.kr 또는 @office.daegu.ac.kr) 형식이어야 합니다.");
            return;
        }

        try {
            const newUser = dbStore.createUser({
                student_id: studentId,
                name,
                department,
                phone,
                email
            });

            setSuccess("회원가입이 완료되었습니다! 잠시 후 로그인 처리됩니다.");
            
            // Auto login after success
            setTimeout(() => {
                dbStore.setCurrentUser(newUser);
                window.dispatchEvent(new Event("auth-change"));
                router.push("/");
            }, 1500);

        } catch (err) {
            setError(err.message || "회원가입 과정 중 요류가 발생했습니다.");
        }
    };

    return (
        <div className="max-w-xl mx-auto my-8">
            <div className="glass-card border border-[#243557] rounded-2xl p-8 flex flex-col gap-6">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-white mb-1">학번 인증 회원가입</h2>
                    <p className="text-[12px] text-gray-400">대구대학교 시설 통합 예약 서비스를 이용하기 위한 신규 계정 등록</p>
                </div>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-[12px] p-3 rounded-lg flex items-center gap-2">
                        <i className="fa-solid fa-circle-exclamation"></i>
                        <span>{error}</span>
                    </div>
                )}

                {success && (
                    <div className="bg-emerald-500/10 border border-emerald-500/20 text-[#10b981] text-[12px] p-3 rounded-lg flex items-center gap-2">
                        <i className="fa-solid fa-circle-check"></i>
                        <span>{success}</span>
                    </div>
                )}

                <form onSubmit={handleSignup} className="flex flex-col gap-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                            <label className="text-[12px] font-semibold text-gray-400">학번 (8자리)</label>
                            <input 
                                type="text" 
                                maxLength={8}
                                placeholder="예: 22222043" 
                                value={studentId}
                                onChange={(e) => setStudentId(e.target.value)}
                                className="w-full bg-[#0b0f19] text-white border border-[#243557] rounded-lg px-3 py-2 text-[13px] outline-none focus:border-[#10b981]"
                            />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-[12px] font-semibold text-gray-400">이름</label>
                            <input 
                                type="text" 
                                placeholder="예: 김대구" 
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full bg-[#0b0f19] text-white border border-[#243557] rounded-lg px-3 py-2 text-[13px] outline-none focus:border-[#10b981]"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-[12px] font-semibold text-gray-400">소속 학과</label>
                        <input 
                            type="text" 
                            placeholder="예: 컴퓨터소프트웨어학과" 
                            value={department}
                            onChange={(e) => setDepartment(e.target.value)}
                            className="w-full bg-[#0b0f19] text-white border border-[#243557] rounded-lg px-3 py-2 text-[13px] outline-none focus:border-[#10b981]"
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-[12px] font-semibold text-gray-400">연락처</label>
                        <input 
                            type="text" 
                            placeholder="예: 010-1234-5678" 
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="w-full bg-[#0b0f19] text-white border border-[#243557] rounded-lg px-3 py-2 text-[13px] outline-none focus:border-[#10b981]"
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-[12px] font-semibold text-gray-400">대구대 이메일 주소</label>
                        <input 
                            type="email" 
                            placeholder="ID@office.daegu.ac.kr" 
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full bg-[#0b0f19] text-white border border-[#243557] rounded-lg px-3 py-2 text-[13px] outline-none focus:border-[#10b981]"
                        />
                        <span className="text-[10px] text-gray-500">
                            * @daegu.ac.kr 혹은 @office.daegu.ac.kr 도메인만 승인됩니다.
                        </span>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-[12px] font-semibold text-gray-400">비밀번호</label>
                        <input 
                            type="password" 
                            placeholder="비밀번호 설정" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-[#0b0f19] text-white border border-[#243557] rounded-lg px-3 py-2 text-[13px] outline-none focus:border-[#10b981]"
                        />
                    </div>

                    <button type="submit" className="btn btn-primary w-full py-2.5 mt-2 rounded-lg font-bold text-[14px]">
                        가입 및 시작하기
                    </button>
                </form>

                <div className="border-t border-[#243557] pt-4 text-center">
                    <p className="text-[12px] text-gray-400">
                        이미 계정이 있으신가요? <Link href="/auth/login" className="text-[#10b981] font-semibold decoration-none">로그인 페이지로</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
