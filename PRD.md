# [PRD] 대구대학교 시설 통합 예약 시스템 (DU-FIRS)
> **Product Requirement Document (제품 요구사항 정의서)**  
> **버전:** v1.0.0  
> **대상:** 대구대학교 대학생 및 관리자  
> **기획자:** 시니어 IT 서비스 기획자  
> **최종 수정일:** 2026-05-21  

---

## 1. 프로젝트 개요 (Overview) & 5W1H 분석

본 서비스는 대구대학교 학생들의 교내 시설(스터디룸, 강당, 운동장, 복지관 동아리방 등) 예약 프로세스를 디지털화하고 일원화하는 **"대구대학교 시설 통합 예약 시스템 (DU-FIRS)"**입니다. 기존의 종이 신청서 작성, 개별 학과 사무실 방문 등 아날로그식 예약의 비효율성을 극복하고 모바일 중심의 실시간 예약 환경을 제공합니다.

### 5W1H 분석 매트릭스

| 구분 | 질문 | 정의 및 세부 내용 |
| :--- | :--- | :--- |
| **Who** | **누가 사용하는가?** | **사용자:** 대구대학교 재학생, 대학원생, 교직원 (학번/사번 연동 인증)<br>**관리자:** 학생지원팀, 학과 사무실, 시설 관리팀 |
| **What** | **무엇을 구축하는가?** | 모바일 우선(Mobile-First) 반응형 웹 기반의 **교내 공공/학업 시설 실시간 예약 및 승인 관리 시스템** |
| **Why** | **왜 필요한가?** | 1. 시설 예약 현황의 실시간 파악 불가능 해소<br>2. 예약 중복 및 오프라인 승인 절차의 번거로움 해소<br>3. 미사용 예약(No-Show) 방지 및 공정한 시설 이용 기회 보장 |
| **When** | **언제 사용하는가?** | 1. 조별 과제, 세미나, 동아리 활동을 위해 공간이 필요할 때<br>2. 체육대회나 행사를 위해 운동장/강당을 대여할 때<br>3. 예약된 시간에 현장 도달하여 QR 코드로 입/퇴실할 때 |
| **Where** | **어디서 사용하는가?** | 교내외 언제 어디서나 스마트폰 또는 PC 브라우저를 통해 접속 |
| **How** | **어떻게 작동하는가?** | Next.js 프론트엔드와 Supabase 백엔드를 연동하여 실시간 예약 현황을 반영하고, QR 코드 체크인 및 푸시/알림톡을 통해 노쇼(No-Show)를 방지하는 구조로 작동 |

---

## 2. 기술 스택 (Tech Stack) 및 시스템 아키텍처

개발 및 운영 효율성을 최적화하기 위해 검증된 Serverless 및 PaaS 스택을 채택합니다.

```
[ Next.js (Front-end & Serverless API) ] <---> [ Supabase (Auth, DB, Realtime, Storage) ]
              |                                            |
      [ Vercel Hosting ]                            [ GitHub repository ]
```

*   **프론트엔드 Framework:** `Next.js 14+ (App Router)`
    *   **이유:** SSR/ISR을 통한 빠른 초기 로딩 속도 및 SEO 최적화, API Routes를 활용한 백엔드 프록시 처리 용이.
*   **스타일링:** `Vanilla CSS (Modern Custom CSS)`
    *   **이유:** CSS 변수 기반의 테마 제어 및 성능 최적화, 커스텀 디자인의 유연성 확보.
*   **백엔드 & 데이터베이스:** `Supabase`
    *   **Auth:** 대구대학교 이메일(@office.daegu.ac.kr / @daegu.ac.kr) 및 학번 기반 간편 로그인.
    *   **Database:** PostgreSQL (Row Level Security 적용으로 개인정보 및 예약 정보 보안 확보).
    *   **Realtime:** 스터디룸 및 시설의 실시간 예약 현황 동기화 (Websocket 기반).
    *   **Storage:** 시설 이미지 및 사용 증빙 서류 업로드 보관.
*   **버전 관리 및 협업:** `GitHub`
    *   **이유:** GitHub Actions를 활용한 테스트 자동화 및 Vercel 배포 파이프라인 구축.
*   **호스팅 & 인프라:** `Vercel`
    *   **이유:** Next.js와 최적화된 호환성, Pull Request별 Preview 배포 제공으로 빠른 피드백 반영 가능.

---

## 3. 기능 상세 정의 (Functional Specifications)

### 3.1. 사용자 기능 정의

#### [F-USR-01] 학번 기반 인증 및 프로필 관리
*   **기능 개요:** 대구대학교 학생 및 교직원을 위한 회원가입 및 로그인 시스템.
*   **상세 요구사항:**
    *   Supabase Auth를 활용하여 가입 시 이메일 도메인 검증 기능 적용 (`*@daegu.ac.kr`, `*@office.daegu.ac.kr` 필터링).
    *   가입 정보 입력: 학번(아이디로 활용), 이름, 학과, 연락처.
    *   최초 로그인 후 비밀번호 재설정 기능 제공.
*   **예외 처리:** 이미 등록된 학번인 경우 가입 불가 안내 및 비밀번호 찾기 링크 연결.

#### [F-USR-02] 실시간 시설 검색 및 필터링
*   **기능 개요:** 캠퍼스 내 예약 가능한 시설 리스트 및 필터 검색.
*   **상세 요구사항:**
    *   카테고리 분류: 스터디룸, 대형강당, 운동 시설(테니스장/운동장), 세미나실.
    *   필터 조건: 건물명(ex: 웅지관, 경상대학, 종합정보센터 등), 수용 인원, 장비 현황(프로젝터, 화이트보드, PC 유무), 사용 가능 일시.
    *   검색결과 목록에서 실시간 예약 가능 상태를 '예약가능' / '예약완료' / '점검중' 배지로 시각화.

#### [F-USR-03] 시설 예약 및 목적 작성
*   **기능 개요:** 특정 일시 및 구역을 선택하여 예약을 신청하는 프로세스.
*   **상세 요구사항:**
    *   타임 슬롯 UI 제공: 1시간 단위 선택 가능 (최대 3시간 연속 이용 제한 정책 적용).
    *   예약 폼 구성: 이용 목적(조별 과제/동아리 모임 등), 동반 인원 학번 목록 입력, 동의 여부 체크(공공물 훼손 방지 약관 등).
    *   예약 완료 즉시 데이터베이스에 임시 점유 처리(중복 예약 방지) 후 승인/확정 프로세스 진입.
*   **승인 방식 정책:**
    *   *일반 시설(스터디룸):* 즉시 예약 확정.
    *   *특수 시설(강당, 대운동장):* 관리자 승인 대기 단계 적용.

#### [F-USR-04] QR 코드 기반 모바일 체크인 및 퇴실
*   **기능 개요:** 예약 시간 준수 확인 및 실시간 노쇼(No-Show) 방지 장치.
*   **상세 요구사항:**
    *   마이페이지에서 활성화된 예약 건에 대해 실시간 QR 코드 생성.
    *   예약 시작 시간 기준 전후 10분 이내에 현장 태블릿/리더기에 QR 코드를 태그하여 '이용 시작' 처리.
    *   종료 전 퇴실 버튼을 클릭하여 '퇴실 완료' 처리.
    *   시작 시간 15분 경과 시까지 체크인이 없는 경우 자동으로 **노쇼(No-Show)** 처리 및 패널티 부과.
    *   **패널티 정책:** 노쇼 3회 누적 시 14일간 예약 금지 조치.

---

### 3.2. 관리자 기능 정의

#### [F-ADM-01] 실시간 예약 대시보드 및 승인 관리
*   **기능 개요:** 대규모 시설에 대한 예약 승인 및 취소 권한 관리.
*   **상세 요구사항:**
    *   상태별 필터(승인 대기 / 승인 완료 / 반려 / 노쇼)를 갖춘 예약 신청 리스트 그리드 뷰.
    *   원클릭 승인 및 반려 기능 (반려 시 필수 반려 사유 입력 창 노출 및 알림 전송).
    *   실시간 대시보드 차트: 당일 예약 분포도, 공간별 이용률 통계.

#### [F-ADM-02] 교내 시설 데이터 및 일정 관리
*   **기능 개요:** 캠퍼스 내 대여 대상 공간 등록, 수정, 삭제(CRUD) 및 특정 기간 예약 통제.
*   **상세 요구사항:**
    *   신규 시설 등록: 시설 이름, 이미지(Supabase Storage), 상세 설명, 수용 인원, 승인 필요 여부 설정.
    *   특수 차단(Blocking) 설정: 시험 기간 또는 학교 공식 행사 시 특정 스터디룸이나 체육관을 '예약 불가능(학사 일정 통제)' 상태로 전환 가능.

---

## 4. 사용자 흐름 (UX Flow)

사용자의 주요 여정은 다음과 같이 모바일 반응형 페이지 단위로 유기적으로 연결됩니다.

### 4.1. 서비스 전체 흐름도 (Flowchart)

```
[ 시작 ]
   │
   ▼
[ 로그인 / 학번 인증 ] ───(첫 방문?)───► [ 회원 가입 ]
   │
   ▼
[ 메인 대시보드 ] ◄────────────────────────────────────────┐
   │                                                       │
   ├──► [ 시설 검색 / 카테고리 필터 ]                       │
   │           │                                           │
   │           ▼                                           │
   │    [ 상세 정보 & 실시간 슬롯 조회 ]                   │
   │           │                                           │
   │           ▼                                           │
   │    [ 예약 신청 폼 작성 및 동의 ]                      │
   │           │                                           │
   │           ├──(승인 필요 시설?) ──► [ 관리자 승인 대기 ] ─┤
   │           │                                           │
   │           └──(일반 시설) ────────► [ 예약 완료 확정 ] ──┘
   │
   └──► [ 마이페이지 / 예약 내역 ]
               │
               ├─► [ 실시간 QR 코드 생성 ] ──► [ 현장 체크인 ]
               └─► [ 예약 취소 신청 ]
```

### 4.2. 주요 여정 상세 Flow

1.  **로그인 및 인증 흐름:**
    *   유저가 서비스 도메인 접속 ➔ 로그인 상태 확인 ➔ 미인증 시 로그인 페이지 유도 ➔ 대구대 학교 포털 인증 API 연동 또는 지정 이메일 인증 완료 ➔ 메인 홈 화면 진입.
2.  **검색 및 예약 완료 흐름:**
    *   메인 홈 ➔ '스터디룸 예약' 선택 ➔ 날짜, 인원수 입력 ➔ 검색 필터 작동 ➔ 원하는 타임 슬롯 선택 (예: 14:00 ~ 16:00) ➔ 동반 팀원 학번 입력 및 서약서 동의 ➔ '예약하기' 클릭 ➔ 즉시 완료 팝업 및 예약 상세 카드로 이동.
3.  **QR 체크인 흐름:**
    *   예약 당일 시설 도착 ➔ 마이페이지 활성화된 예약 카드 확인 ➔ 'QR 코드 보기' 버튼 클릭 ➔ 화면 밝기 최대로 전환 및 QR 생성 ➔ 시설 문앞 부착된 태블릿 카메라에 인식 ➔ 문 열림 신호 발송 및 데이터베이스 상태 `Using`으로 업데이트.

---

## 5. 데이터베이스 설계 (Database Schema)

Supabase PostgreSQL 데이터베이스에 구현할 주요 테이블 스키마입니다.

### 5.1. Users Table (사용자 정보)
```sql
CREATE TABLE users (
    id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
    student_id VARCHAR(20) UNIQUE NOT NULL, -- 학번
    name VARCHAR(50) NOT NULL,
    department VARCHAR(100) NOT NULL, -- 학과
    phone VARCHAR(20) NOT NULL,
    role VARCHAR(10) DEFAULT 'student' CHECK (role IN ('student', 'admin', 'staff')),
    penalty_points INT DEFAULT 0, -- 누적 패널티
    penalty_until TIMESTAMP WITH TIME ZONE, -- 패널티 기간 종료일
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);
```

### 5.2. Facilities Table (시설 목록)
```sql
CREATE TABLE facilities (
    id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
    name VARCHAR(100) NOT NULL, -- 시설명 (예: 웅지관 스터디룸 A)
    location VARCHAR(200) NOT NULL, -- 위치 (예: 웅지관 3층 학생지원팀 옆)
    category VARCHAR(50) NOT NULL, -- 스터디룸 / 강당 / 체육시설
    capacity INT NOT NULL, -- 최대 수용인원
    image_url TEXT, -- 시설 대표 이미지 링크
    requires_approval BOOLEAN DEFAULT FALSE NOT NULL, -- 관리자 승인 필요 여부
    is_active BOOLEAN DEFAULT TRUE NOT NULL, -- 대여 가능 여부 (시설 점검 시 FALSE)
    equipment TEXT[], -- 제공 장비 (예: {'빔프로젝터', '화이트보드'})
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);
```

### 5.3. Reservations Table (예약 신청 내역)
```sql
CREATE TABLE reservations (
    id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE RESTRICT NOT NULL,
    facility_id BIGINT REFERENCES facilities(id) ON DELETE RESTRICT NOT NULL,
    reservation_date DATE NOT NULL, -- 예약 일자
    start_time TIME NOT NULL, -- 시작 시간
    end_time TIME NOT NULL, -- 종료 시간
    purpose TEXT NOT NULL, -- 대여 목적
    companion_ids TEXT[], -- 동반자 학번 목록
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled', 'using', 'completed', 'noshow')),
    rejection_reason TEXT, -- 반려 사유
    check_in_time TIMESTAMP WITH TIME ZONE, -- 실제 체크인 시간
    check_out_time TIMESTAMP WITH TIME ZONE, -- 실제 체크아웃 시간
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);
```

---

## 6. 핵심 API 명세 (API Specifications)

### 6.1. 시설 조회 (GET `/api/facilities`)
*   **Query Parameters:**
    *   `date`: YYYY-MM-DD
    *   `category`: 스터디룸 | 강당 | 체육시설
    *   `capacity`: 최소 수용 인원
*   **Response (200 OK):**
    ```json
    [
      {
        "id": 1,
        "name": "종합정보센터 스터디룸 1",
        "location": "종합정보센터 1층",
        "capacity": 6,
        "requires_approval": false,
        "is_active": true,
        "equipment": ["빔프로젝터", "화이트보드"]
      }
    ]
    ```

### 6.2. 예약 생성 (POST `/api/reservations`)
*   **Request Body:**
    ```json
    {
      "facility_id": 1,
      "reservation_date": "2026-05-25",
      "start_time": "14:00:00",
      "end_time": "16:00:00",
      "purpose": "알고리즘 스터디 모임",
      "companion_ids": ["22204001", "22204002"]
    }
    ```
*   **Response (201 Created):**
    ```json
    {
      "success": true,
      "reservation_id": 401,
      "status": "pending",
      "message": "예약이 성공적으로 접수되었습니다."
    }
    ```

---

## 7. 논 기능적 요구사항 (Non-Functional Requirements)

1.  **동시성 제어:**
    *   동일 시설 동일 시간대에 여러 유저가 동시에 예약을 클릭할 시 DB 트랜잭션 격리수준을 설정하거나 Redis 분산 락, PostgreSQL 고유 제약조건(Exclude Constraint)을 사용하여 1개 예약만 확정되도록 보장한다.
2.  **모바일 최적화:**
    *   모든 페이지는 미디어 쿼리를 통한 반응형 설계를 의무화하여 스마트폰 기기 가로폭(최소 320px)에서 가로 스크롤 없이 매끄럽게 렌더링되어야 한다.
3.  **개인정보 취급 보안:**
    *   Supabase PostgreSQL의 Row Level Security (RLS) 활성화를 통해 타인의 세부 예약 내용 조회를 방지하며 본인 및 관리자만 특정 컬럼에 접근할 수 있도록 보안 정책을 엄격히 적용한다.
4.  **성능 목표:**
    *   Lighthouse 성능 점수 90점 이상 달성, 페이지 로딩 후 상호작용 속도(FID) 100ms 이내 보장.
