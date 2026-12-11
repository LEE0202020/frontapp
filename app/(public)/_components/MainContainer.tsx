"use client";

import { useQuery } from "@tanstack/react-query";
import { getMainPageApi } from "@/api/main/main.api";
import useAuthStore from "@/stores/useAuthStore";
import useLoginPromptStore from "@/stores/useLoginPromptStore";
import type { MainStatus } from "@/types/main/main.type";
import { PREVIEW_JOURNEY, PREVIEW_MONTH_SCHEDULE, PREVIEW_POSTS } from "../_data/guest-preview";
import AppDownloadScene from "./AppDownloadScene";
import FloatingStartButton from "./FloatingStartButton";
import JourneyScene from "./JourneyScene";
import MainIntroSection from "./MainIntroSection";
import PopularPostScene from "./PopularPostScene";
import PromoStackSection from "./PromoStackSection";
import ScheduleSection from "./ScheduleSection";
import ShopSection from "./ShopSection";

// 메인 페이지의 데이터를 한 번만 불러와 각 영역에 나눠 줍니다.
export default function MainContainer() {
    const userId = useAuthStore((state) => state.user?.id);
    const sessionVersion = useAuthStore((state) => state.sessionVersion);
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    const openLoginPrompt = useLoginPromptStore((state) => state.open);
    // 로그인·로그아웃이 일어나면 키가 바뀌어 다시 조회합니다.
    const { data, isError, refetch } = useQuery({
        queryKey: ["main-page", sessionVersion, userId],
        queryFn: ({ signal }) => getMainPageApi(signal),
        staleTime: 0,
        retry: false,
    });

    const status: MainStatus = data
        ? !data.is_logged_in ? "guest" : data.journey ? "ready" : data.is_guardian ? "waiting" : "empty"
        : isError ? (isAuthenticated ? "error" : "guest") : "loading";
    // 비로그인 방문자에게는 예시 데이터를 보여주고, 회원 전용 항목을 누르면 로그인을 안내합니다.
    const isGuest = status === "guest";
    const handleRequireLogin = isGuest ? openLoginPrompt : undefined;
    // 커뮤니티는 비로그인도 볼 수 있으므로 실제 인기글을 보여주고, 글이 하나도 없을 때만 예시 글로 채웁니다.
    const isPreviewPosts = isGuest && !data?.popular_posts.length;
    const journey = data?.journey ?? null;
    // 출산이 확정되면 40주 여정 영역만 출산일 기준 정보와 포옹 이미지로 바꿉니다.
    const birthJourney = data?.birth_journey ?? null;
    // 보호자에게는 등록 화면 대신 마이페이지의 연결된 산모 목록을 안내합니다.
    const startHref = journey ? `/pregnancies/${journey.pregnancy_id}` : status === "waiting" ? "/my#linked-mothers" : "/pregnancies/new";
    const handleRetry = () => void refetch();

    return (
        // data-full-bleed: UserPageLayout 이 이 화면만 본문 폭을 화면 전체로 넓힙니다.
        <div data-full-bleed className="bg-surface">
            <MainIntroSection />
            <JourneyScene status={birthJourney ? "ready" : status} journey={isGuest ? PREVIEW_JOURNEY : birthJourney ?? journey} isBorn={birthJourney !== null} onRetry={handleRetry} />
            <ScheduleSection status={status} journey={journey} monthSchedule={isGuest ? PREVIEW_MONTH_SCHEDULE : data?.month_schedule ?? null} onRequireLogin={handleRequireLogin} />
            <PromoStackSection />
            {/* 커뮤니티 영역의 배경색은 영역 파일을 건드리지 않고 이 래퍼에서 지정합니다. */}
            <div className="bg-[#F8F9FB]">
                <PopularPostScene posts={isPreviewPosts ? PREVIEW_POSTS : data?.popular_posts} isPreview={isPreviewPosts} isError={!data && status === "error"} onRetry={handleRetry} />
            </div>
            <ShopSection />
            <AppDownloadScene />
            <FloatingStartButton href={startHref} isLoggedIn={isAuthenticated} />
        </div>
    );
}
