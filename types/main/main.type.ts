// GET /main 응답 (백엔드 app/schema/main_schema.py 와 같은 이름을 씁니다)
export interface MainJourneyDTO {
    pregnancy_id: number;
    gestational_weeks: number;
    gestational_days: number;
    due_date: string; // YYYY-MM-DD
}

export interface MainScheduleDTO {
    id: number;
    source: "calendar" | "reservation";
    title: string;
    scheduled_at: string;
}

export interface MainMonthScheduleDTO {
    total_count: number;
    items: MainScheduleDTO[];
}

export interface MainPopularPostDTO {
    id: number;
    category: string;
    title: string;
    author_name: string;
    thumbnail_url: string | null;
}

// 인기글 카드 표시용. category_label 은 비로그인 예시 글처럼 게시판 이름을 직접 지정할 때만 씁니다.
export interface MainPostCard extends MainPopularPostDTO {
    category_label?: string;
}

export interface MainPageDTO {
    is_logged_in: boolean;
    is_guardian: boolean; // 본인 임신이 없는 보호자. journey 가 있으면 연결된 산모의 정보입니다.
    journey: MainJourneyDTO | null;
    month_schedule: MainMonthScheduleDTO | null;
    birth_journey?: MainJourneyDTO | null; // 출산(정상·조산)이 확정된 임신. 주수는 출산일 기준
    popular_posts: MainPopularPostDTO[];
}

// 개인 정보 영역의 화면 상태: 불러오는 중, 실패, 비로그인, 임신 정보 없음, 산모 정보를 아직 볼 수 없는 보호자, 정상
export type MainStatus = "loading" | "error" | "guest" | "empty" | "waiting" | "ready";
