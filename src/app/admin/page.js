"use client";

import { useState, useEffect } from "react";
import { dbStore } from "@/lib/dbStore";
import { useRouter } from "next/navigation";

export default function AdminDashboard() {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [reservations, setReservations] = useState([]);
    const [facilities, setFacilities] = useState([]);
    
    // Status Filter
    const [resFilter, setResFilter] = useState("all");
    const [stats, setStats] = useState({
        total: 0,
        pending: 0,
        using: 0,
        noshow: 0,
        activeFacs: 0
    });

    const loadData = () => {
        dbStore.init();
        const activeUser = dbStore.getCurrentUser();
        
        // Guard check: must be admin to access
        if (!activeUser || activeUser.role !== "admin") {
            alert("관리자 권한이 없습니다. 관리자 계정으로 로그인해 주십시오.");
            router.push("/auth/login");
            return;
        }
        setUser(activeUser);

        const allRes = dbStore.getReservations();
        const allFacs = dbStore.getFacilities();

        setReservations(allRes.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
        setFacilities(allFacs);

        // Stats calculation
        setStats({
            total: allRes.length,
            pending: allRes.filter(r => r.status === "pending").length,
            using: allRes.filter(r => r.status === "using").length,
            noshow: allRes.filter(r => r.status === "noshow").length,
            activeFacs: allFacs.filter(f => f.is_active).length
        });
    };

    useEffect(() => {
        loadData();
    }, [router]);

    // Approve reservation
    const handleApprove = (id) => {
        dbStore.updateReservationStatus(id, "approved");
        loadData();
        alert("예약 승인이 처리되었습니다. 예약자에게 안내 문자가 발송되었습니다 (모사).");
    };

    // Reject reservation with reason (F-ADM-01)
    const handleReject = (id) => {
        const reason = prompt("반려 사유를 기입해 주세요 (예: 교내 공식 행사가 예정되어 있습니다):");
        if (reason === null) return; // cancel
        if (!reason.trim()) {
            alert("반려 사유는 필수 입력 사항입니다.");
            return;
        }
        dbStore.updateReservationStatus(id, "rejected", reason);
        loadData();
        alert("예약이 반려되었습니다.");
    };

    // Trigger No-Show Penalty (F-ADM-01 / F-USR-04)
    const handleNoShow = (id) => {
        if (confirm("미입실 노쇼(No-Show) 처리하시겠습니까? 예약자에게 벌점 1점이 즉시 가산됩니다.")) {
            dbStore.updateReservationStatus(id, "noshow");
            loadData();
            alert("노쇼 처리 완료 및 벌점이 적립되었습니다.");
        }
    };

    // Toggle facility rental block (F-ADM-02)
    const handleToggleFacilityActive = (id, currentStatus) => {
        const actionStr = currentStatus ? "점검중(대여 불가능)" : "예약가능";
        if (confirm(`시설 상태를 ${actionStr} 상태로 변경하시겠습니까?`)) {
            dbStore.updateFacility(id, { is_active: !currentStatus });
            loadData();
        }
    };

    // Filter reservation logic
    const filteredReservations = reservations.filter(r => {
        if (resFilter === "all") return true;
        return r.status === resFilter;
    });

    const getStatusLabel = (status) => {
        switch (status) {
            case "pending": return "승인 대기";
            case "approved": return "예약 확정";
            case "using": return "이용 중";
            case "completed": return "반납 완료";
            case "rejected": return "반려됨";
            case "cancelled": return "취소됨";
            case "noshow": return "노쇼";
            default: return status;
        }
    };

    return (
        <div className="flex flex-col gap-8">
            {/* Page Header */}
            <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">관리자 대시보드</h1>
                <p className="text-[12px] text-gray-400">시설 예약 요청을 승인하고 교내 시설물 임대 정책 및 가동률을 관리합니다.</p>
            </div>

            {/* Quick Stats Ticker */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {[
                    { label: "총 신청 건수", val: stats.total, color: "text-white" },
                    { label: "승인 대기 건", val: stats.pending, color: "text-[#f59e0b]" },
                    { label: "이용 중인 시설", val: stats.using, color: "text-[#06b6d4]" },
                    { label: "누적 노쇼 수", val: stats.noshow, color: "text-pink-500" },
                    { label: "운영 시설 수", val: `${stats.activeFacs}/${facilities.length}`, color: "text-[#10b981]" }
                ].map((item, idx) => (
                    <div key={idx} className="glass-card border border-[#243557] rounded-xl p-4 text-center">
                        <span className="block text-[11px] text-gray-400 mb-1">{item.label}</span>
                        <span className={`block text-[22px] font-bold ${item.color}`}>{item.val}</span>
                    </div>
                ))}
            </div>

            {/* Admin Action Panes Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                
                {/* Left Columns (Col Span 2) - Approvals & Bookings */}
                <div className="xl:col-span-2 flex flex-col gap-8">
                    
                    {/* 1. Pending Approvals Box */}
                    <div className="glass-card border border-[#243557] rounded-2xl flex flex-col gap-5">
                        <h3 className="text-[16px] font-bold text-white border-b border-[#243557] pb-3">
                            <i className="fa-solid fa-bell text-[#f59e0b] mr-1.5"></i> 시설 사용 대기 승인판 (특수 시설)
                        </h3>

                        {reservations.filter(r => r.status === "pending").length > 0 ? (
                            <div className="flex flex-col gap-4">
                                {reservations.filter(r => r.status === "pending").map((res) => (
                                    <div key={res.id} className="bg-[#0b0f19] border border-[#243557] p-5 rounded-xl flex flex-col md:flex-row justify-between gap-4">
                                        <div className="flex flex-col gap-1.5">
                                            <h4 className="text-[14px] font-bold text-white">{res.facility_name}</h4>
                                            <p className="text-[12px] text-gray-400">
                                                신청자: <span className="text-white font-semibold">{res.user_name} ({res.user_student_id})</span>
                                            </p>
                                            <p className="text-[12px] text-gray-400">
                                                대여 일시: <span className="text-white font-semibold">{res.reservation_date} / {res.start_time.substring(0,5)} ~ {res.end_time.substring(0,5)}</span>
                                            </p>
                                            <p className="text-[11px] text-gray-500">
                                                목적: {res.purpose}
                                            </p>
                                        </div>

                                        <div className="flex gap-2 items-center">
                                            <button 
                                                onClick={() => handleApprove(res.id)}
                                                className="btn btn-primary py-1.5 px-3 text-[11.5px] rounded-lg"
                                            >
                                                사용 승인
                                            </button>
                                            <button 
                                                onClick={() => handleReject(res.id)}
                                                className="btn btn-secondary py-1.5 px-3 text-[11.5px] border-red-500/40 text-red-400 hover:bg-red-500/10 rounded-lg"
                                            >
                                                반려
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="py-8 text-center text-gray-500 text-[12px]">
                                <i className="fa-solid fa-circle-check text-2xl text-emerald-500/50 mb-2"></i>
                                <p>승인을 대기 중인 예약건이 없습니다.</p>
                            </div>
                        )}
                    </div>

                    {/* 2. All Reservations History List */}
                    <div className="glass-card border border-[#243557] rounded-2xl flex flex-col gap-5">
                        <div className="flex justify-between items-center border-b border-[#243557] pb-3 flex-wrap gap-2">
                            <h3 className="text-[16px] font-bold text-white">전체 예약 리스트 관리</h3>
                            
                            {/* Filter Status Selector */}
                            <select 
                                value={resFilter} 
                                onChange={(e) => setResFilter(e.target.value)}
                                className="bg-[#0b0f19] text-white border border-[#243557] rounded-lg px-2.5 py-1.5 text-[11.5px] outline-none"
                            >
                                <option value="all">전체 예약 상태</option>
                                <option value="approved">예약 확정</option>
                                <option value="using">이용 중</option>
                                <option value="completed">반납 완료</option>
                                <option value="noshow">노쇼</option>
                                <option value="rejected">반려됨</option>
                                <option value="cancelled">취소됨</option>
                            </select>
                        </div>

                        {filteredReservations.length > 0 ? (
                            <div className="max-h-[500px] overflow-y-auto pr-2 flex flex-col gap-3">
                                {filteredReservations.map((res) => (
                                    <div key={res.id} className="bg-[#0b0f19]/60 border border-[#243557] p-4 rounded-xl flex items-center justify-between gap-4 text-[12.5px]">
                                        <div className="flex flex-col gap-1">
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold text-white">{res.facility_name}</span>
                                                <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                                                    res.status === 'approved' ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                                                    res.status === 'using' ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20" :
                                                    res.status === 'noshow' ? "bg-pink-500/10 text-pink-400 border border-pink-500/20" : "bg-slate-800 text-gray-400"
                                                }`}>
                                                    {getStatusLabel(res.status)}
                                                </span>
                                            </div>
                                            <p className="text-gray-400">
                                                신청자: {res.user_name} ({res.user_student_id}) | {res.reservation_date} | {res.start_time.substring(0,5)}~{res.end_time.substring(0,5)}
                                            </p>
                                        </div>

                                        {/* If approved and date passed / or for simulation: allow manual No-Show button trigger */}
                                        {res.status === "approved" && (
                                            <button 
                                                onClick={() => handleNoShow(res.id)}
                                                className="btn btn-secondary py-1 px-2.5 text-[11px] border-pink-500/30 text-pink-400 hover:bg-pink-500/10 rounded"
                                            >
                                                노쇼 지정
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-center text-gray-500 py-8 text-[12px]">일치하는 예약건이 없습니다.</p>
                        )}
                    </div>
                </div>

                {/* Right Column (Col Span 1) - Facility active/block configs */}
                <div className="xl:col-span-1 flex flex-col gap-6">
                    <div className="glass-card border border-[#243557] rounded-2xl flex flex-col gap-5">
                        <h3 className="text-[16px] font-bold text-white border-b border-[#243557] pb-3">
                            <i className="fa-solid fa-wrench text-[#10b981] mr-1.5"></i> 교내 시설 통제 및 점검 설정
                        </h3>
                        <p className="text-[11.5px] text-gray-400 leading-relaxed mb-1">
                            공식 학사 행사나 시설물 훼손 및 동절기 보수로 인해 예약을 차단해야 하는 경우, 활성화 토글을 비활성화(점검중)로 전환하여 일반 학생의 대여 신청을 차단할 수 있습니다.
                        </p>

                        <div className="flex flex-col gap-3">
                            {facilities.map((fac) => (
                                <div key={fac.id} className="bg-[#0b0f19] border border-[#243557] p-3.5 rounded-xl flex items-center justify-between gap-3">
                                    <div>
                                        <h4 className="text-[13px] font-bold text-white">{fac.name}</h4>
                                        <span className="text-[10px] text-gray-500">{fac.location}</span>
                                    </div>
                                    
                                    <div className="flex items-center gap-2">
                                        <span className={`text-[10.5px] font-bold ${fac.is_active ? "text-[#10b981]" : "text-red-500"}`}>
                                            {fac.is_active ? "예약가능" : "점검중"}
                                        </span>
                                        <button 
                                            onClick={() => handleToggleFacilityActive(fac.id, fac.is_active)}
                                            className={`w-10 h-6 rounded-full flex items-center p-0.5 cursor-pointer transition-all duration-300 ${
                                                fac.is_active ? "bg-[#10b981] justify-end" : "bg-red-500/20 justify-start border border-red-500/30"
                                            }`}
                                        >
                                            <div className="w-4 h-4 bg-white rounded-full shadow-md"></div>
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
