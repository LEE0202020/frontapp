import type { GuideCategory } from "@/types/pregnancy-guide/pregnancy-guide.type";

// 카테고리별 아이콘과 색(배경 / 글자)
export const CATEGORY_STYLE: Record<GuideCategory, { icon: string; tone: string }> = {
    "임신 준비": { icon: "🌱", tone: "bg-[#EEEBFF] text-[#7359D9]" },
    "임신 생활": { icon: "🤰", tone: "bg-[#FFF0E6] text-[#E07A3C]" },
    "출산 준비": { icon: "👶", tone: "bg-[#E6F3FF] text-[#2F80D8]" },
    "지원 혜택": { icon: "🎁", tone: "bg-[#E3F8F1] text-[#0E9F7E]" },
};

export const LIFE_STAGES = ["결혼", "임신 준비", "임신", "출산", "육아"] as const;
export const INTERESTS = ["주거지원", "건강지원", "생활지원", "교육지원", "돌봄지원", "여가지원"] as const;
export const KEYWORD_SCOPES = ["전체", "제목", "내용", "출처"] as const;

export type LifeStage = (typeof LIFE_STAGES)[number];
export type Interest = (typeof INTERESTS)[number];
export type KeywordScope = (typeof KEYWORD_SCOPES)[number];

// 상세 검색용 분류입니다. 글 내용을 보고 화면에서 정한 값이며, 공식 자격 기준이 아닙니다.
export const ARTICLE_TAGS: Record<string, { stages: LifeStage[]; interests: Interest[] }> = {
    "benefit-medical-cost": { stages: ["임신", "출산"], interests: ["건강지원"] },
    "preparation-nutrition": { stages: ["임신 준비"], interests: ["건강지원"] },
    "preparation-medication": { stages: ["임신 준비"], interests: ["건강지원"] },
    "preparation-exercise": { stages: ["임신 준비"], interests: ["건강지원"] },
    "preparation-checkup": { stages: ["임신 준비"], interests: ["건강지원"] },
    "preparation-vaccine": { stages: ["임신 준비"], interests: ["건강지원"] },
    "preparation-alcohol": { stages: ["임신 준비"], interests: ["건강지원"] },
    "preparation-smoking": { stages: ["임신 준비"], interests: ["건강지원"] },
    "preparation-disease": { stages: ["임신 준비"], interests: ["건강지원"] },
    "preparation-etc": { stages: ["임신 준비"], interests: ["건강지원"] },
    "life-cycle": { stages: ["임신 준비", "임신"], interests: ["건강지원"] },
    "life-ovulation": { stages: ["임신 준비", "임신"], interests: ["건강지원"] },
    "life-sex": { stages: ["임신"], interests: ["건강지원"] },
    "life-timing": { stages: ["임신 준비", "임신"], interests: ["건강지원"] },
    "pregnancy-weeks": { stages: ["임신"], interests: ["건강지원"] },
    "birth-supplies": { stages: ["임신", "출산"], interests: ["생활지원"] },
    "birth-crib": { stages: ["출산", "육아"], interests: ["생활지원"] },
    "birth-carseat": { stages: ["출산", "육아"], interests: ["생활지원"] },
    "birth-hospital": { stages: ["임신", "출산"], interests: ["생활지원"] },
    "birth-leave": { stages: ["임신", "출산"], interests: ["생활지원"] },
    "benefit-happy-birth": { stages: ["출산", "육아"], interests: ["생활지원", "돌봄지원"] },
    "benefit-parental-leave": { stages: ["임신", "육아"], interests: ["생활지원", "돌봄지원"] },
};

export const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00CBA8]";
export const cardBorder = "border border-[#CFCFCF] bg-white";
