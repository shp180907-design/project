"use client";

import { useState, useEffect } from "react";
import { dbStore } from "@/lib/dbStore";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";

const TIME_SLOTS = [
    "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", 
    "15:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00"
];

export default function FacilityDetail() {
    const router = useRouter();
    const params = useParams();
    const facilityId = parseInt(params.id);

    const [user, setUser] = useState(null);
    const [facility, setFacility] = useState(null);
    const [selectedDate, setSelectedDate] = useState("");
    const [selectedSlots, setSelectedSlots] = useState([]);
    const [purpose, setPurpose] = useState("");
    const [companions, setCompanions] = useState("");
    const [agreed, setAgreed] = useState(false);
    
    const [existingReservations, setExistingReservations] = useState([]);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Generate date options (today + next 6 days)
    const [dateOptions, setDateOptions] = useState([]);

    useEffect(() => {
        dbStore.init();
        const activeUser = dbStore.getCurrentUser();
        setUser(activeUser);

        const fac = dbStore.getFacilityById(facilityId);
        if (fac) {
            setFacility(fac);
        }

        // Generate date list
        const dates = [];
        for (let i = 0; i < 7; i++) {
            const d = new Date();
            d.setDate(d.getDate() + i);
            const yyyy = d.getFullYear();
            const mm = String(d.getMonth() + 1).padStart(2, '0');
            const dd = String(d.getDate()).padStart(2, '0');
            dates.push(`${yyyy}-${mm}-${dd}`);
        }
        setDateOptions(dates);
        setSelectedDate(dates[0]);
    }, [facilityId]);

    // Fetch existing reservations for selected facility and date
    useEffect(() => {
        if (selectedDate && facilityId) {
            const allRes = dbStore.getReservations();
            const filtered = allRes.filter(r => 
                r.facility_id === facilityId && 
                r.reservation_date === selectedDate &&
                r.status !== 'rejected' &&
                r.status !== 'cancelled'
            );
            setExistingReservations(filtered);
            setSelectedSlots([]); // Reset slot selection when date changes
            setError("");
        }
    }, [selectedDate, facilityId]);

    // Check if slot is already booked
    const isSlotBooked = (time) => {
        return existingReservations.some(r => {
            const start = r.start_time.substring(0, 5);
            const end = r.end_time.substring(0, 5);
            return time >= start && time < end;
        });
    };

    // Toggle Slot Selection with rule: maximum 3 continuous slots
    const handleSlotClick = (time) => {
        setError("");
        if (isSlotBooked(time)) return;

        if (selectedSlots.includes(time)) {
            setSelectedSlots(selectedSlots.filter(s => s !== time));
            return;
        }

        // Max 3 slots check (F-USR-03 policy: 3 hours max)
        if (selectedSlots.length >= 3) {
            setError("시설물 예약은 1일 최대 3시간(3개 타임 슬롯)까지만 이용 가능합니다.");
            return;
        }

        // Enforce continuity
        if (selectedSlots.length > 0) {
            const slotIndexes = [...selectedSlots, time].map(t => TIME_SLOTS.indexOf(t)).sort((a, b) => a - b);
            const isContinuous = slotIndexes[slotIndexes.length - 1] - slotIndexes[0] === slotIndexes.length - 1;
            
            if (!isContinuous) {
                setError("연속된 시간대의 타임 슬롯만 예약할 수 있습니다.");
                return;
            }
        }

        setSelectedSlots([...selectedSlots, time].sort());
    };

    const handleBooking = (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!user) {
            setError("예약을 진행하려면 먼저 통합 로그인이 필요합니다.");
            return;
        }

        // Penalty points check (F-USR-04 policy)
        if (user.penalty_until && new Date(user.penalty_until) > new Date()) {
            const unlockDate = new Date(user.penalty_until).toLocaleString();
            setError(`노쇼 누적으로 패널티가 부여되었습니다. (${unlockDate}까지 예약 금지)`);
            return;
        }

        if (selectedSlots.length === 0) {
            setError("예약하실 이용 시간 타임 슬롯을 최소 1개 이상 선택해 주세요.");
            return;
        }

        if (!purpose) {
            setError("이용 목적을 상세히 기재해 주세요.");
            return;
        }

        if (!agreed) {
            setError("교내 공공시설물 이용 준수 서약서에 동의해 주세요.");
            return;
        }

        // Calculate start and end times
        const sortedSlots = [...selectedSlots].sort();
        const start = sortedSlots[0];
        
        // End time is start time of next slot (or +1 hour)
        const lastSlotIdx = TIME_SLOTS.indexOf(sortedSlots[sortedSlots.length - 1]);
        const end = lastSlotIdx === TIME_SLOTS.length - 1 ? "22:00" : TIME_SLOTS[lastSlotIdx + 1];

        const parsedCompanions = companions 
            ? companions.split(',').map(id => id.trim()).filter(id => id.length > 0)
            : [];

        try {
            dbStore.createReservation({
                user_id: user.id,
                user_name: user.name,
                user_student_id: user.student_id,
                facility_id: facilityId,
                facility_name: facility.name,
                reservation_date: selectedDate,
                start_time: `${start}:00`,
                end_time: `${end}:00`,
                purpose,
                companion_ids: parsedCompanions
            });

            setSuccess(facility.requires_approval 
                ? "예약 신청이 접수되었습니다! 관리자 승인 완료 후 문자가 발송됩니다." 
                : "예약이 확정되었습니다! 마이페이지에서 QR 코드를 확인하세요."
            );

            setTimeout(() => {
                router.push("/mypage");
            }, 1800);

        } catch (err) {
            setError(err.message || "동시성 오류가 발생했습니다. 다른 시간 슬롯을 선택해 주십시오.");
        }
    };

    if (!facility) {
        return (
            <div className="text-center py-16">
                <i className="fa-solid fa-triangle-exclamation text-red-500 text-3xl mb-4"></i>
                <h3 className="text-white font-bold">존재하지 않는 시설입니다.</h3>
                <Link href="/" className="btn btn-secondary mt-4">메인 홈으로 이동</Link>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-8">
            {/* Header info */}
            <div>
                <Link href="/" className="text-[#10b981] font-semibold text-[13px] decoration-none flex items-center gap-1.5 mb-2 hover:underline">
                    <i className="fa-solid fa-arrow-left"></i> 시설 목록으로 돌아가기
                </Link>
                <div className="flex items-center gap-3 flex-wrap">
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">{facility.name}</h1>
                    <span className="bg-[#151f32] border border-[#243557] text-[#10b981] text-[11px] font-bold px-3 py-1 rounded-full">
                        {facility.category}
                    </span>
                    {facility.requires_approval ? (
                        <span className="bg-amber-500/20 text-[#f59e0b] border border-amber-500/30 text-[11px] font-bold px-3 py-1 rounded-full">
                            관리자 승인 대상
                        </span>
                    ) : (
                        <span className="bg-emerald-500/20 text-[#10b981] border border-emerald-500/30 text-[11px] font-bold px-3 py-1 rounded-full">
                            예약 즉시 확정
                        </span>
                    )}
                </div>
            </div>

            {/* Content Details Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Left Side: Facility Info Cover Card */}
                <div className="lg:col-span-1 flex flex-col gap-6">
                    <div className="glass-card border border-[#243557] p-0 rounded-2xl overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img 
                            src={facility.image_url} 
                            alt={facility.name} 
                            className="w-full h-56 object-cover"
                        />
                        <div className="p-6 flex flex-col gap-4">
                            <div>
                                <h4 className="text-[12px] text-gray-400 mb-1">시설 위치</h4>
                                <p className="text-[14px] text-white font-semibold">
                                    <i className="fa-solid fa-location-dot text-[#10b981] mr-1.5"></i> {facility.location}
                                </p>
                            </div>
                            
                            <div>
                                <h4 className="text-[12px] text-gray-400 mb-1">수용 인원</h4>
                                <p className="text-[14px] text-white font-semibold">
                                    <i className="fa-solid fa-users text-[#10b981] mr-1.5"></i> 최대 수용 {facility.capacity}명
                                </p>
                            </div>

                            <div>
                                <h4 className="text-[12px] text-gray-400 mb-2">구비 기자재 목록</h4>
                                <div className="flex flex-wrap gap-1.5">
                                    {facility.equipment.map((eq, idx) => (
                                        <span key={idx} className="text-[11px] bg-[#0b0f19] text-gray-300 px-2.5 py-1 rounded border border-[#243557]">
                                            {eq}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div className="border-t border-[#243557] pt-4 bg-[#1e2d4a]/10 p-4 rounded-xl">
                                <h4 className="text-[12px] font-bold text-[#f59e0b] mb-1.5">
                                    <i className="fa-solid fa-circle-exclamation mr-1.5"></i> 대여 및 패널티 규정
                                </h4>
                                <ul className="list-none text-[11px] text-gray-400 flex flex-col gap-1.5 pl-0">
                                    <li>1. 1회 예약 시 최대 3시간까지 신청할 수 있습니다.</li>
                                    <li>2. 예약 시작 시간 기준 15분 내 체크인이 없으면 자동으로 <strong>노쇼(No-Show)</strong> 처리됩니다.</li>
                                    <li>3. 노쇼 3회 누적 시 학칙에 의해 14일간 모든 시설 예약이 차단됩니다.</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Side: Slots Picker & Reservation Form */}
                <div className="lg:col-span-2 flex flex-col gap-6">
                    <div className="glass-card border border-[#243557] rounded-2xl flex flex-col gap-6">
                        <h3 className="text-[18px] font-bold text-white border-b border-[#243557] pb-3">예약 정보 기입 및 신청</h3>
                        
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

                        {!user && (
                            <div className="bg-amber-500/10 border border-amber-500/20 text-[#f59e0b] text-[12px] p-4 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <span><i className="fa-solid fa-triangle-exclamation mr-1.5"></i> 시설 예약을 작성하려면 로그인이 필요합니다.</span>
                                <Link href="/auth/login" className="btn btn-accent py-1.5 px-3 text-[11px] font-bold text-white decoration-none rounded-lg text-center">
                                    로그인 페이지로 가기
                                </Link>
                            </div>
                        )}

                        <form onSubmit={handleBooking} className="flex flex-col gap-5">
                            {/* Date Picker */}
                            <div className="flex flex-col gap-2">
                                <label className="text-[12px] font-semibold text-gray-400">1. 대여 일자 선택</label>
                                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
                                    {dateOptions.map((date) => {
                                        const dateObj = new Date(date);
                                        const weekDay = ["일", "월", "화", "수", "목", "금", "토"][dateObj.getDay()];
                                        const dayStr = dateObj.getDate();
                                        return (
                                            <button
                                                type="button"
                                                key={date}
                                                onClick={() => setSelectedDate(date)}
                                                className={`btn flex-col gap-1 py-2 px-4 rounded-xl min-w-[70px] cursor-pointer ${
                                                    selectedDate === date 
                                                        ? "bg-[#10b981] text-white" 
                                                        : "bg-[#0b0f19] text-gray-400 border border-[#243557]"
                                                }`}
                                            >
                                                <span className="text-[10px]">{weekDay}</span>
                                                <span className="text-[16px] font-bold">{dayStr}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Time Slots Selector */}
                            <div className="flex flex-col gap-2">
                                <div className="flex justify-between items-center">
                                    <label className="text-[12px] font-semibold text-gray-400">2. 대여 시간대 선택 (연속된 최대 3개 선택)</label>
                                    <span className="text-[11px] text-gray-500">
                                        선택된 시간: {selectedSlots.length > 0 ? `${selectedSlots.length}시간 선택됨` : "없음"}
                                    </span>
                                </div>

                                <div className="time-grid">
                                    {TIME_SLOTS.map((time) => {
                                        const isBooked = isSlotBooked(time);
                                        const isSelected = selectedSlots.includes(time);
                                        
                                        return (
                                            <div
                                                key={time}
                                                onClick={() => handleSlotClick(time)}
                                                className={`slot-box ${
                                                    isBooked 
                                                        ? "booked" 
                                                        : isSelected 
                                                            ? "selected" 
                                                            : "available"
                                                }`}
                                            >
                                                <span className="block text-[13px] font-bold">{time}</span>
                                                <span className="text-[9px] block opacity-85 mt-0.5">
                                                    {isBooked ? "대여불가" : isSelected ? "선택됨" : "대여가능"}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Rental Purpose */}
                            <div className="flex flex-col gap-1.5">
                                <label className="text-[12px] font-semibold text-gray-400">3. 대여 목적 기재</label>
                                <textarea
                                    rows="3"
                                    placeholder="조별 연구 및 학과 과제 세미나 등 목적을 구체적으로 적어주세요."
                                    value={purpose}
                                    onChange={(e) => setPurpose(e.target.value)}
                                    className="w-full bg-[#0b0f19] text-white border border-[#243557] rounded-lg px-3 py-2 text-[13px] outline-none focus:border-[#10b981] resize-none"
                                ></textarea>
                            </div>

                            {/* Companion IDs */}
                            <div className="flex flex-col gap-1.5">
                                <label className="text-[12px] font-semibold text-gray-400">4. 동반 사용 팀원 학번 입력 (선택)</label>
                                <input
                                    type="text"
                                    placeholder="학번을 콤마(,)로 구분하여 입력하세요 (예: 22204001, 22204002)"
                                    value={companions}
                                    onChange={(e) => setCompanions(e.target.value)}
                                    className="w-full bg-[#0b0f19] text-white border border-[#243557] rounded-lg px-3 py-2 text-[13px] outline-none focus:border-[#10b981]"
                                />
                            </div>

                            {/* Rules Checkbox */}
                            <div className="bg-[#0b0f19] p-4 rounded-xl border border-[#243557] flex items-start gap-3 mt-2">
                                <input 
                                    type="checkbox" 
                                    id="agree-rules"
                                    checked={agreed}
                                    onChange={(e) => setAgreed(e.target.checked)}
                                    className="mt-1 accent-[#10b981] cursor-pointer"
                                />
                                <label htmlFor="agree-rules" className="text-[11.5px] text-gray-400 cursor-pointer select-none leading-relaxed">
                                    본인은 교내 공공 사용 규정 및 물품 보호 서약을 정독하였으며, 퇴실 지연이나 고의 훼손, 노쇼 패널티(3회 적발 시 2주 차단) 부과 시 이의를 제기하지 않고 규칙을 준수할 것을 약속합니다.
                                </label>
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={!user || (facility && !facility.is_active)}
                                className={`btn btn-primary py-3 rounded-lg font-bold text-[14px] w-full ${
                                    (!user || (facility && !facility.is_active)) ? "opacity-50 cursor-not-allowed bg-gray-700" : ""
                                }`}
                            >
                                <i className="fa-solid fa-calendar-check mr-1.5"></i> 
                                {facility.requires_approval ? "예약 승인 신청 접수" : "실시간 예약 확정하기"}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
