// 로컬 스토리지 기반 데이터베이스 시뮬레이터 (DU-FIRS Mock DB Store)

const INITIAL_FACILITIES = [
    {
        id: 1,
        name: "웅지관 스터디룸 A",
        location: "웅지관 3층 학생지원팀 옆",
        category: "스터디룸",
        capacity: 6,
        image_url: "https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&q=80&w=400",
        requires_approval: false,
        is_active: true,
        equipment: ["빔프로젝터", "화이트보드", "멀티탭"]
    },
    {
        id: 2,
        name: "웅지관 스터디룸 B",
        location: "웅지관 3층 학생지원팀 옆",
        category: "스터디룸",
        capacity: 4,
        image_url: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=400",
        requires_approval: false,
        is_active: true,
        equipment: ["화이트보드", "PC 모니터"]
    },
    {
        id: 3,
        name: "종합정보센터 세미나실",
        location: "종합정보센터 1층 로비 우측",
        category: "세미나실",
        capacity: 15,
        image_url: "https://images.unsplash.com/photo-1431540015161-0bf868a2d407?auto=format&fit=crop&q=80&w=400",
        requires_approval: true,
        is_active: true,
        equipment: ["대형 빔프로젝터", "음향 장비", "마이크", "화이트보드"]
    },
    {
        id: 4,
        name: "경상대학 조별학습실 201호",
        location: "경상대학 2층 복도 끝",
        category: "스터디룸",
        capacity: 8,
        image_url: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=400",
        requires_approval: false,
        is_active: true,
        equipment: ["화이트보드", "멀티탭", "난방기"]
    },
    {
        id: 5,
        name: "대구대학교 대운동장",
        location: "서문 체육관 뒤편 야외 구장",
        category: "체육시설",
        capacity: 100,
        image_url: "https://images.unsplash.com/photo-1587280501635-68a0e82cd5ff?auto=format&fit=crop&q=80&w=400",
        requires_approval: true,
        is_active: true,
        equipment: ["축구 골대", "조명 타워", "야외 벤치"]
    },
    {
        id: 6,
        name: "경상대학 테니스 코트",
        location: "경상대학 야외 스포츠 존",
        category: "체육시설",
        capacity: 10,
        image_url: "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&q=80&w=400",
        requires_approval: true,
        is_active: true,
        equipment: ["테니스 네트", "심판대"]
    }
];

const INITIAL_USERS = [
    {
        id: "student-uuid-1",
        student_id: "22222043",
        name: "김대구",
        department: "컴퓨터소프트웨어학과",
        phone: "010-1234-5678",
        role: "student",
        penalty_points: 0,
        penalty_until: null
    },
    {
        id: "admin-uuid-1",
        student_id: "admin",
        name: "학생지원팀 관리자",
        department: "학생지원팀",
        phone: "053-850-5000",
        role: "admin",
        penalty_points: 0,
        penalty_until: null
    }
];

// Helper to safely access localStorage
const isBrowser = typeof window !== 'undefined';

function getStorage(key, defaultValue) {
    if (!isBrowser) return defaultValue;
    try {
        const stored = localStorage.getItem(`du_firs_${key}`);
        return stored ? JSON.parse(stored) : defaultValue;
    } catch (e) {
        console.error(e);
        return defaultValue;
    }
}

function setStorage(key, value) {
    if (!isBrowser) return;
    try {
        localStorage.setItem(`du_firs_${key}`, JSON.stringify(value));
    } catch (e) {
        console.error(e);
    }
}

export const dbStore = {
    init: () => {
        if (!isBrowser) return;
        if (!localStorage.getItem("du_firs_initialized")) {
            setStorage("facilities", INITIAL_FACILITIES);
            setStorage("users", INITIAL_USERS);
            setStorage("reservations", []);
            localStorage.setItem("du_firs_initialized", "true");
        }
    },

    // Users API
    getUsers: () => getStorage("users", INITIAL_USERS),
    
    getUserByStudentId: (studentId) => {
        const users = dbStore.getUsers();
        return users.find(u => u.student_id === studentId) || null;
    },

    createUser: (user) => {
        const users = dbStore.getUsers();
        if (users.some(u => u.student_id === user.student_id)) {
            throw new Error("이미 존재하는 학번입니다.");
        }
        const newUser = {
            id: `user-${Date.now()}`,
            penalty_points: 0,
            penalty_until: null,
            role: "student",
            ...user
        };
        users.push(newUser);
        setStorage("users", users);
        return newUser;
    },

    getCurrentUser: () => {
        return getStorage("currentUser", null);
    },

    setCurrentUser: (user) => {
        setStorage("currentUser", user);
    },

    logout: () => {
        if (isBrowser) {
            localStorage.removeItem("du_firs_currentUser");
        }
    },

    // Facilities API
    getFacilities: () => getStorage("facilities", INITIAL_FACILITIES),
    
    getFacilityById: (id) => {
        const facilities = dbStore.getFacilities();
        return facilities.find(f => f.id === parseInt(id)) || null;
    },

    addFacility: (facility) => {
        const facilities = dbStore.getFacilities();
        const newFacility = {
            id: Date.now(),
            is_active: true,
            equipment: [],
            ...facility
        };
        facilities.push(newFacility);
        setStorage("facilities", facilities);
        return newFacility;
    },

    updateFacility: (id, updatedFields) => {
        const facilities = dbStore.getFacilities();
        const index = facilities.findIndex(f => f.id === parseInt(id));
        if (index !== -1) {
            facilities[index] = { ...facilities[index], ...updatedFields };
            setStorage("facilities", facilities);
        }
    },

    // Reservations API
    getReservations: () => getStorage("reservations", []),
    
    createReservation: (resData) => {
        const reservations = dbStore.getReservations();
        
        // Concurrency Check (Check if slot is already taken)
        const overlap = reservations.some(r => 
            r.facility_id === parseInt(resData.facility_id) &&
            r.reservation_date === resData.reservation_date &&
            r.status !== 'rejected' &&
            r.status !== 'cancelled' &&
            (
                (resData.start_time >= r.start_time && resData.start_time < r.end_time) ||
                (resData.end_time > r.start_time && resData.end_time <= r.end_time) ||
                (resData.start_time <= r.start_time && resData.end_time >= r.end_time)
            )
        );

        if (overlap) {
            throw new Error("선택하신 시간대에 이미 다른 예약이 존재합니다.");
        }

        const facility = dbStore.getFacilityById(resData.facility_id);
        const newRes = {
            id: Date.now(),
            status: facility?.requires_approval ? "pending" : "approved",
            created_at: new Date().toISOString(),
            check_in_time: null,
            check_out_time: null,
            ...resData
        };
        
        reservations.push(newRes);
        setStorage("reservations", reservations);
        return newRes;
    },

    updateReservationStatus: (id, status, reason = "") => {
        const reservations = dbStore.getReservations();
        const index = reservations.findIndex(r => r.id === parseInt(id));
        if (index !== -1) {
            reservations[index].status = status;
            if (reason) {
                reservations[index].rejection_reason = reason;
            }
            
            // Check penalty points for no-show
            if (status === 'noshow') {
                const userId = reservations[index].user_id;
                dbStore.applyPenalty(userId);
            }

            setStorage("reservations", reservations);
        }
    },

    checkIn: (id) => {
        const reservations = dbStore.getReservations();
        const index = reservations.findIndex(r => r.id === parseInt(id));
        if (index !== -1) {
            reservations[index].status = 'using';
            reservations[index].check_in_time = new Date().toISOString();
            setStorage("reservations", reservations);
        }
    },

    checkOut: (id) => {
        const reservations = dbStore.getReservations();
        const index = reservations.findIndex(r => r.id === parseInt(id));
        if (index !== -1) {
            reservations[index].status = 'completed';
            reservations[index].check_out_time = new Date().toISOString();
            setStorage("reservations", reservations);
        }
    },

    applyPenalty: (userId) => {
        const users = dbStore.getUsers();
        const index = users.findIndex(u => u.id === userId);
        if (index !== -1) {
            users[index].penalty_points += 1;
            // 3 penalties = lock booking for 14 days
            if (users[index].penalty_points % 3 === 0) {
                const lockUntil = new Date();
                lockUntil.setDate(lockUntil.getDate() + 14);
                users[index].penalty_until = lockUntil.toISOString();
            }
            setStorage("users", users);
            
            // Update current user session if it matches
            const currentUser = dbStore.getCurrentUser();
            if (currentUser && currentUser.id === userId) {
                dbStore.setCurrentUser(users[index]);
            }
        }
    }
};
