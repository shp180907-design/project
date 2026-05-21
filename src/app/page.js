"use client";

import { useState, useEffect } from "react";
import { dbStore } from "@/lib/dbStore";
import Link from "next/link";

export default function Home() {
    const [facilities, setFacilities] = useState([]);
    const [categoryFilter, setCategoryFilter] = useState("전체");
    const [buildingFilter, setBuildingFilter] = useState("전체");
    const [capacityFilter, setCapacityFilter] = useState("");
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        dbStore.init();
        setFacilities(dbStore.getFacilities());
    }, []);

    // Filter Logic
    const filteredFacilities = facilities.filter(f => {
        const matchesCategory = categoryFilter === "전체" || f.category === categoryFilter;
        
        let matchesBuilding = true;
        if (buildingFilter !== "전체") {
            matchesBuilding = f.location.includes(buildingFilter);
        }

        const matchesCapacity = !capacityFilter || f.capacity >= parseInt(capacityFilter);
        const matchesSearch = !searchQuery || f.name.toLowerCase().includes(searchQuery.toLowerCase()) || f.location.toLowerCase().includes(searchQuery.toLowerCase());

        return matchesCategory && matchesBuilding && matchesCapacity && matchesSearch;
    });

    return (
        <div className="flex flex-col gap-8">
            {/* Hero / Welcome Banner */}
            <div className="glass-card bg-gradient-to-r from-[#0f5132]/30 via-[#151f32] to-[#151f32] border border-[#243557] rounded-2xl p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-white mb-2 tracking-tight">대구대학교 스마트 교내 공간 예약</h1>
                    <p className="text-[14px] text-gray-400 max-w-xl leading-relaxed">
                        웅지관, 경상관, 종합정보센터 등 교내 주요 학업 및 운동 시설을 실시간으로 확인하고 빠르게 대여해 보세요.
                    </p>
                </div>
                <div className="flex gap-3">
                    <div className="bg-[#1e2d4a] border border-[#243557] p-4 rounded-xl text-center min-w-[100px]">
                        <span className="block text-[20px] font-bold text-[#10b981]">{facilities.filter(f => f.is_active).length}개</span>
                        <span className="text-[10px] text-gray-400">대여 가능 시설</span>
                    </div>
                    <div className="bg-[#1e2d4a] border border-[#243557] p-4 rounded-xl text-center min-w-[100px]">
                        <span className="block text-[20px] font-bold text-[#f59e0b]">{facilities.filter(f => f.requires_approval).length}개</span>
                        <span className="text-[10px] text-gray-400">승인 대상 시설</span>
                    </div>
                </div>
            </div>

            {/* Main Content Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                
                {/* Search & Filters Column */}
                <div className="lg:col-span-1 flex flex-col gap-6">
                    <div className="glass-card flex flex-col gap-5">
                        <h3 className="text-[16px] font-bold text-white border-b border-[#243557] pb-3">시설 상세 검색</h3>
                        
                        {/* Search Input */}
                        <div className="flex flex-col gap-2">
                            <label className="text-[12px] font-semibold text-gray-400">시설명 / 위치 키워드</label>
                            <div className="relative">
                                <input 
                                    type="text" 
                                    placeholder="예: 웅지관, 스터디룸" 
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full bg-[#0b0f19] text-white border border-[#243557] rounded-lg px-3 py-2 text-[13px] outline-none focus:border-[#10b981]"
                                />
                                <i className="fa-solid fa-magnifying-glass absolute right-3 top-3 text-gray-500 text-[13px]"></i>
                            </div>
                        </div>

                        {/* Building Select Box */}
                        <div className="flex flex-col gap-2">
                            <label className="text-[12px] font-semibold text-gray-400">건물별 필터</label>
                            <select 
                                value={buildingFilter} 
                                onChange={(e) => setBuildingFilter(e.target.value)}
                                className="w-full bg-[#0b0f19] text-white border border-[#243557] rounded-lg px-3 py-2 text-[13px] outline-none focus:border-[#10b981] cursor-pointer"
                            >
                                <option value="전체">전체 건물</option>
                                <option value="웅지관">웅지관 (학생회관)</option>
                                <option value="종합정보센터">종합정보센터</option>
                                <option value="경상대학">경상대학</option>
                                <option value="대운동장">대운동장 (야외)</option>
                            </select>
                        </div>

                        {/* Minimum Capacity Input */}
                        <div className="flex flex-col gap-2">
                            <label className="text-[12px] font-semibold text-gray-400">최소 수용 인원</label>
                            <input 
                                type="number" 
                                min="1" 
                                placeholder="예: 4" 
                                value={capacityFilter}
                                onChange={(e) => setCapacityFilter(e.target.value)}
                                className="w-full bg-[#0b0f19] text-white border border-[#243557] rounded-lg px-3 py-2 text-[13px] outline-none focus:border-[#10b981]"
                            />
                        </div>
                    </div>
                </div>

                {/* Facilities List Column */}
                <div className="lg:col-span-3 flex flex-col gap-6">
                    {/* Category Selector Tabs */}
                    <div className="flex flex-wrap gap-2 border-b border-[#243557] pb-4">
                        {["전체", "스터디룸", "세미나실", "체육시설"].map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setCategoryFilter(cat)}
                                className={`btn text-[13px] py-2 px-4 rounded-xl cursor-pointer ${
                                    categoryFilter === cat 
                                        ? "bg-[#10b981] text-white font-semibold" 
                                        : "bg-[#151f32] text-gray-400 hover:text-white border border-[#243557]"
                                }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    {/* Facility Cards Grid */}
                    {filteredFacilities.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                            {filteredFacilities.map((fac) => (
                                <Link 
                                    href={`/facilities/${fac.id}`} 
                                    key={fac.id}
                                    className="glass-card glass-card-hover decoration-none flex flex-col justify-between overflow-hidden p-0 border border-[#243557] rounded-2xl cursor-pointer"
                                >
                                    {/* Facility Image & Tags */}
                                    <div className="relative h-44 w-full">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img 
                                            src={fac.image_url} 
                                            alt={fac.name} 
                                            className="w-full h-full object-cover"
                                        />
                                        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                                            <span className="bg-[#0b0f19]/80 backdrop-blur text-white text-[10px] font-bold px-2 py-0.5 rounded">
                                                {fac.category}
                                            </span>
                                            {fac.requires_approval ? (
                                                <span className="bg-[#f59e0b] text-white text-[10px] font-bold px-2 py-0.5 rounded shadow">
                                                    승인 필요
                                                </span>
                                            ) : (
                                                <span className="bg-[#10b981] text-white text-[10px] font-bold px-2 py-0.5 rounded shadow">
                                                    즉시 확정
                                                </span>
                                            )}
                                        </div>
                                        <div className="absolute top-3 right-3">
                                            {fac.is_active ? (
                                                <span className="badge badge-approved text-[10px]">예약가능</span>
                                            ) : (
                                                <span className="badge badge-rejected text-[10px]">점검중</span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Facility Info Body */}
                                    <div className="p-5 flex-grow flex flex-col justify-between gap-4">
                                        <div>
                                            <h3 className="text-[16px] text-white font-bold mb-1 line-clamp-1">{fac.name}</h3>
                                            <p className="text-[12px] text-gray-400 flex items-center gap-1.5 mb-3">
                                                <i className="fa-solid fa-location-dot text-[#10b981] text-[11px]"></i> {fac.location}
                                            </p>
                                            
                                            {/* Equipments list */}
                                            <div className="flex flex-wrap gap-1.5">
                                                {fac.equipment.map((eq, idx) => (
                                                    <span key={idx} className="text-[10px] bg-[#0b0f19] text-gray-400 px-2 py-0.5 rounded">
                                                        {eq}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="border-t border-[#243557] pt-4 flex justify-between items-center text-[12px]">
                                            <span className="text-gray-400">
                                                <i className="fa-solid fa-users mr-1"></i> 정원 {fac.capacity}명
                                            </span>
                                            <span className="text-[#10b981] font-bold">
                                                자세히 보기 <i className="fa-solid fa-chevron-right text-[10px] ml-0.5"></i>
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="glass-card py-16 text-center border border-[#243557] rounded-2xl">
                            <i className="fa-solid fa-circle-exclamation text-gray-600 text-3xl mb-4"></i>
                            <h4 className="text-white text-[16px] font-bold mb-1">검색 조건에 맞는 시설이 없습니다.</h4>
                            <p className="text-gray-400 text-[12px]">다른 필터를 선택하거나 검색어를 변경해 주세요.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
