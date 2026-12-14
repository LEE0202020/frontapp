import type { ApiResponseDTO } from "@/types/common/common.type";

export interface PregnancySummary {
    id: number;
    names: string[];
    active: boolean;
    status: string;
    days: number | null;
    due_date: string | null;
    due_date_at_40_weeks: string | null;
    created_at: string;
    ended_on: string | null;
    reference_date: string;
}

export interface MyDashboardData {
    user_profile_image_url: string | null;
    profile: {
        user_name: string; user_nickname: string; user_email: string; user_phone: string;
        user_birth: string; user_provider: string; user_created_at: string; user_code: string;
    };
    pregnancies: PregnancySummary[];
    guardians: { id: number; name: string; names: string[]; approved: boolean; approved_at: string | null }[];
    linked: { id: number; name: string; approved_at: string | null; is_default: boolean; pregnancy: PregnancySummary }[];
}

export interface CareDoctor { id: number; doctor_name: string; doctor_hospital: string; hospital_id?: number | null }
export interface CareHospital { id: number; hospital_name: string; hospital_address: string }
export interface CareContext {
    requests: (CareDoctor & {
        doctor_id: number;
        doctor_available?: boolean;
        pregnancy_id: number;
        status: string;
        approved_at: string | null;
    })[];
}

export class MyPageRequestError extends Error {
    constructor(
        readonly status: number,
        detail: unknown,
    ) {
        super(typeof detail === "string" ? detail : status === 401
            ? "로그인이 만료됐어요. 다시 로그인해 주세요."
            : "요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.");
        this.fieldErrors = {};
        if (!Array.isArray(detail)) return;

        for (const issue of detail) {
            if (!issue || !Array.isArray(issue.loc) || issue.loc[0] !== "body" ||
                typeof issue.loc[1] !== "string" || typeof issue.msg !== "string") continue;
            const field = issue.loc[1];
            if (issue.type === "value_error") {
                this.fieldErrors[field] = issue.msg.replace(/^Value error, /, "");
            } else if (issue.type === "missing") {
                this.fieldErrors[field] = "이 항목을 입력해 주세요.";
            } else {
                this.fieldErrors[field] = "입력값을 확인해 주세요.";
            }
        }
    }

    readonly fieldErrors: Record<string, string>;
}

// JSON 요청과 멀티파트 요청을 같은 세션으로 보냅니다. 본문 형식은 호출자가 정합니다.
export async function myPageRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
    const base = process.env.NEXT_PUBLIC_BACKEND_URL?.replace(/\/$/, "");
    if (!base) throw new Error("백엔드 연결 주소를 확인해 주세요.");
    const headers = new Headers(options.headers);
    if (typeof options.body === "string") headers.set("Content-Type", "application/json");
    const response = await fetch(base + path, { ...options, headers, credentials: "include", cache: "no-store" });
    const result: (ApiResponseDTO<T> & { detail?: unknown }) | null = await response.json().catch(() => null);
    if (!response.ok || !result?.success) {
        throw new MyPageRequestError(response.status, result?.detail);
    }
    return result.data as T;
}

export function saveProfileImage(file: File) {
    // 브라우저가 multipart의 경계값을 붙이도록 Content-Type을 직접 지정하지 않습니다.
    const form = new FormData();
    form.append("file", file);
    return myPageRequest<{ user_profile_image_url: string }>("/users/me/dashboard/profile-image", {
        method: "PUT", body: form,
    });
}

// ── 알림함 (게시글 블라인드 · 수정 요청 · 블라인드 해제) ──
export interface UserNotificationItem {
    id: number;
    type: "POST_BLOCKED" | "POST_EDIT_REQUESTED" | "POST_UNBLOCKED" | string;
    title: string;
    body: string;
    link: string | null;
    created_at: string;
    read: boolean;
}

export const NOTIFICATIONS_QUERY_KEY = ["user", "notifications"];

export const getMyNotifications = async ({ page = 1, unreadOnly = false, signal }: {
    page?: number; unreadOnly?: boolean; signal?: AbortSignal;
} = {}) => {
    const history = await myPageRequest<{ unread_count: number; items: UserNotificationItem[]; has_more: boolean }>(
        `/users/me/notifications?page=${page}&unread_only=${unreadOnly}`, { signal },
    );
    return {
        ...history,
        items: history.items.map((item) => item.type === "APPOINTMENT_CREATED" && item.link ? {
            ...item,
            // 저장된 알림 경로를 웹 캘린더 경로로 바꿉니다.
            link: item.link.replace(/^(\/pregnancies\/\d+)\/calenders(?=\?|$)/, "$1/calendars"),
        } : item),
    };
};

// ids 를 비우면 전체를 읽음 처리합니다.
export const readMyNotifications = (ids?: number[]) =>
    myPageRequest<{ updated: number }>(
        `/users/me/notifications/read${ids?.length ? `?${ids.map((id) => `ids=${id}`).join("&")}` : ""}`,
        { method: "POST" },
    );

// ── 내가 쓴 글 (게시중 + 블라인드) ──
export interface MyPostItem {
    id: number;
    title: string;
    category: string;
    status: "POSTING" | "BLOCKED";
    created_at: string;
    likes: number;
    comments: number;
    views: number;
    blocked_reason: string | null;
    blocked_at: string | null;
}

export const getMyPosts = (page: number, size = 5) =>
    myPageRequest<{ items: MyPostItem[]; total: number; blocked_count: number; page: number; size: number }>(
        `/users/me/posts?page=${page}&size=${size}`,
    );
