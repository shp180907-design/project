"use client";

import { useState, useEffect } from "react";
import { dbStore } from "@/lib/dbStore";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function MyPage() {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [reservations, setReservations] = useState([]);
    
    // QR Code modal states
    const [activeQrRes, setActiveQrRes] = useState(null);
    const [error, setError] = useState("");

    const loadData = () => {
        dbStore.init();
        const activeUser = dbStore.getCurrentUser();
        if (!activeUser) {
            router.push("/auth/login");
            return;
        }
        setUser(activeUser);

        const allRes = dbStore.getReservations();
        // Get user reservations sorted by date & time descending
        const userRes = allRes.filter(r => r.user_id === activeUser.id)
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        setReservations(userRes);
    };

    useEffect(() => {
        loadData();
    }, [router]);

    const handleCancelReservation = (id) => {
        if (confirm("예약을 취소하시겠습니까?")) {
            dbStore.updateReservationStatus(id, "cancelled");
            loadData();
        }
    };

    // Simulate scanning check-in QR code at the door (F-USR-04)
    const handleSimulateCheckIn = (id) => {
        dbStore.checkIn(id);
        setActiveQrRes(null);
        loadData();
        alert("QR 코드가 정상 인증되었습니다. 시설 입실 처리와 함께 문이 열립니다.");
    };

    // Simulate Check-out (F-USR-04)
    const handleCheckOut = (id) => {
        if (confirm("퇴실 처리하시겠습니까? 퇴실 시 즉시 공간 대여가 마감됩니다.")) {
            dbStore.checkOut(id);
            loadData();
            alert("퇴실이 정상적으로 처리되었습니다. 이용해 주셔서 감사합니다.");
        }
    };

    const getStatusBadgeClass = (status) => {
        switch (status) {
            case "pending": return "badge-pending";
            case "approved": return "badge-approved";
            case "using": return "badge-using";
            case "completed": return "badge-completed";
            case "rejected": return "badge-rejected";
            case "cancelled": return "badge-completed";
            case "noshow": return "badge-noshow";
            default: return "badge-completed";
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case "pending": return "승인 대기";
            case "approved": return "예약 확정";
            case "using": return "이용 중";
            case "completed": return "반납 완료";
            case "rejected": return "반려됨";
            case "cancelled": return "취소됨";
            case "noshow": return "노쇼 (미입실)";
            default: return status;
        }
    };

    return (
        <div className="flex flex-col gap-8">
            {/* Page Header */}
            <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">마이페이지</h1>
                <p className="text-[12px] text-gray-400">내 예약 현황을 조회하고 입퇴실 체크인을 진행합니다.</p>
            </div>

            {/* Content Layout Grid */}
            <div className="dashboard-grid">
                
                {/* Left Side: Reservations List */}
                <div className="flex flex-col gap-6">
                    <div className="glass-card border border-[#243557] rounded-2xl flex flex-col gap-6">
                        <h3 className="text-[16px] font-bold text-white border-b border-[#243557] pb-3">예약 신청 내역</h3>

                        {reservations.length > 0 ? (
                            <div className="flex flex-col gap-4">
                                {reservations.map((res) => (
                                    <div key={res.id} className="bg-[#0b0f19] border border-[#243557] p-5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                        <div className="flex flex-col gap-2">
                                            <div className="flex items-center gap-2">
                                                <span className={`badge ${getStatusBadgeClass(res.status)}`}>
                                                    {getStatusLabel(res.status)}
                                                </span>
                                                <span className="text-[11px] text-gray-500">
                                                    신청일: {new Date(res.created_at).toLocaleDateString()}
                                                </span>
                                            </div>
                                            
                                            <h4 className="text-[15px] font-bold text-white">{res.facility_name}</h4>
                                            
                                            <p className="text-[12px] text-gray-400">
                                                <i className="fa-solid fa-clock text-[#10b981] mr-1"></i> {res.reservation_date} / {res.start_time.substring(0,5)} ~ {res.end_time.substring(0,5)}
                                            </p>
                                            
                                            <p className="text-[11px] text-gray-500">
                                                대여 목적: <span className="text-gray-300">{res.purpose}</span>
                                            </p>

                                            {res.rejection_reason && (
                                                <p className="text-[11px] text-red-400 bg-red-500/10 border border-red-500/20 p-2 rounded mt-1">
                                                    <strong>반려 사유:</strong> {res.rejection_reason}
                                                </p>
                                            )}
                                        </div>

                                        {/* Status dependent action buttons */}
                                        <div className="flex gap-2 sm:self-center">
                                            {res.status === "approved" && (
                                                <>
                                                    <button 
                                                        onClick={() => setActiveQrRes(res)}
                                                        className="btn btn-primary text-[12px] py-1.5 px-3 rounded-lg"
                                                    >
                                                        <i className="fa-solid fa-qrcode mr-1"></i> QR 입실 코드
                                                    </button>
                                                    <button 
                                                        onClick={() => handleCancelReservation(res.id)}
                                                        className="btn btn-secondary text-[12px] py-1.5 px-3 rounded-lg border-red-500/30 text-red-400 hover:bg-red-500/10"
                                                    >
                                                        취소
                                                    </button>
                                                </>
                                            )}

                                            {res.status === "using" && (
                                                <button 
                                                    onClick={() => handleCheckOut(res.id)}
                                                    className="btn btn-accent text-[12px] py-1.5 px-4 rounded-lg"
                                                >
                                                    <i className="fa-solid fa-right-from-bracket mr-1"></i> 퇴실하기
                                                </button>
                                            )}
                                            
                                            {res.status === "pending" && (
                                                <button 
                                                    onClick={() => handleCancelReservation(res.id)}
                                                    className="btn btn-secondary text-[12px] py-1.5 px-3 rounded-lg hover:bg-red-500/10"
                                                >
                                                    신청 취소
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="py-12 text-center text-gray-500">
                                <i className="fa-solid fa-calendar-minus text-3xl mb-3 text-gray-700"></i>
                                <p className="text-[13px]">신청된 예약 내역이 존재하지 않습니다.</p>
                                <Link href="/" className="btn btn-primary text-[12px] py-1.5 px-4 mt-3 rounded-lg decoration-none">
                                    시설 둘러보기
                                </Link>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Side: Profile Details & QR Modal Simulator */}
                <div className="flex flex-col gap-6">
                    {/* User profile details */}
                    {user && (
                        <div className="glass-card border border-[#243557] rounded-2xl flex flex-col gap-4">
                            <h3 className="text-[16px] font-bold text-white border-b border-[#243557] pb-3">학적 및 패널티 현황</h3>
                            
                            <div className="flex items-center gap-3">
                                <div className="bg-[#1e2d4a] w-12 h-12 rounded-xl flex items-center justify-center text-white border border-[#243557]">
                                    <i className="fa-solid fa-id-card text-lg text-[#10b981]"></i>
                                </div>
                                <div>
                                    <h4 className="text-[14px] text-white font-bold">{user.name}</h4>
                                    <p className="text-[11px] text-gray-400">{user.department}</p>
                                </div>
                            </div>

                            <div className="border-t border-[#243557] pt-3 flex flex-col gap-2 text-[12px]">
                                <div className="flex justify-between">
                                    <span className="text-gray-400">학번</span>
                                    <span className="text-white font-semibold">{user.student_id}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-400">연락처</span>
                                    <span className="text-white font-semibold">{user.phone}</span>
                                </div>
                            </div>

                            {/* Penalty Monitor (F-USR-04) */}
                            <div className="border-t border-[#243557] pt-4 mt-2">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-[12px] text-gray-400 font-semibold">노쇼 삼진 아웃 패널티 벌점</span>
                                    <span className={`text-[13px] font-bold ${user.penalty_points >= 3 ? "text-red-500" : "text-[#10b981]"}`}>
                                        {user.penalty_points}점
                                    </span>
                                </div>
                                
                                <div className="w-full bg-[#0b0f19] h-2 rounded-full overflow-hidden mb-3 border border-[#243557]">
                                    <div 
                                        className={`h-full rounded-full ${user.penalty_points >= 3 ? "bg-red-500" : "bg-[#10b981]"}`} 
                                        style={{ width: `${Math.min((user.penalty_points / 3) * 100, 100)}%` }}
                                    ></div>
                                </div>

                                {user.penalty_until && new Date(user.penalty_until) > new Date() ? (
                                    <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-[11px] p-3 rounded-lg">
                                        <i className="fa-solid fa-circle-exclamation mr-1"></i> 
                                        <strong>예약 잠금 상태:</strong> 3회 패널티 누적으로 인해 {new Date(user.penalty_until).toLocaleDateString()}까지 예약을 신청할 수 없습니다.
                                    </div>
                                ) : (
                                    <p className="text-[10px] text-gray-500">
                                        * 벌점이 3점 단위로 누적될 때마다 14일간 모든 교내 시설 예약이 자동으로 제한됩니다. (현재 대여 신청 가능 상태)
                                    </p>
                                )}
                            </div>
                        </div>
                    )}

                    {/* QR Code Scan Simulator Drawer/Modal */}
                    {activeQrRes && (
                        <div className="glass-card border border-[#10b981] rounded-2xl flex flex-col items-center gap-4 bg-[#10b981]/5 shadow-lg">
                            <div className="text-center w-full">
                                <div className="flex justify-between items-center mb-1">
                                    <h3 className="text-[14px] font-bold text-white text-left">모바일 QR 체크인 리더기</h3>
                                    <button 
                                        onClick={() => setActiveQrRes(null)}
                                        className="text-gray-500 hover:text-white bg-none border-none cursor-pointer"
                                    >
                                        <i className="fa-solid fa-xmark"></i>
                                    </button>
                                </div>
                                <p className="text-[10px] text-gray-400 text-left">예약 시간 기준 전후 10분 내에 도어 단말기에 인식하세요.</p>
                            </div>

                            {/* Animated QR frame */}
                            <div className="qr-frame">
                                <div className="qr-pulse-line"></div>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img 
                                    src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=dufirs-booking-${activeQrRes.id}`}
                                    alt="Check-in QR" 
                                    className="w-40 h-40"
                                />
                            </div>

                            <div className="text-center w-full">
                                <h4 className="text-[13px] font-bold text-white mb-0.5">{activeQrRes.facility_name}</h4>
                                <p className="text-[11px] text-gray-400">
                                    {activeQrRes.reservation_date} / {activeQrRes.start_time.substring(0,5)} ~ {activeQrRes.end_time.substring(0,5)}
                                </p>
                            </div>

                            <button 
                                onClick={() => handleSimulateCheckIn(activeQrRes.id)}
                                className="btn btn-primary w-full py-2 rounded-lg font-semibold text-[12px] bg-[#10b981]"
                            >
                                <i className="fa-solid fa-qrcode mr-1"></i> 현장 QR 문 리더기 태그 시뮬레이션
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
