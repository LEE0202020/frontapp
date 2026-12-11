import { cn } from "@/lib/utils";
import { ArrowRight, Check, X } from "lucide-react";
import Link from "next/link";
import { GuideNotice, GuideSteps, GuideTable } from "./GuideBlocks";
import SectionTitle from "./SectionTitle";

// 신청 절차 4단계 [제목, 설명]
const STEPS: [string, string][] = [
    ["신청 접수", "주문 내역에서 접수"],
    ["안내 확인", "상품 상태·회수 일정 확인"],
    ["상품 보내기", "구성품과 함께 안전하게 포장"],
    ["처리 완료", "검수 후 교환 또는 환불"],
];

// 가능한 경우 / 어려운 경우
const CASES = [
    {
        title: "교환·반품이 가능한 경우",
        Icon: Check,
        color: "bg-[#EAF9F3] text-bs-mint",
        lines: [
            "상품을 받은 날부터 7일 이내에 신청한 경우",
            "사용하지 않아 상품과 구성품이 그대로인 경우",
            "불량·오배송인 경우 (수령일부터 3개월 이내, 사실을 안 날부터 30일 이내)",
        ],
    },
    {
        title: "교환·반품이 어려운 경우",
        Icon: X,
        color: "bg-white text-bs-sub",
        lines: [
            "사용 또는 세척으로 상품 가치가 훼손된 경우",
            "고객 부주의로 상품이 파손되거나 구성품이 분실된 경우",
            "신청 가능 기간이 지난 경우",
        ],
    },
];

// 비용 및 접수 안내 표 [항목, 내용]
const COST_ROWS: [string, string][] = [
    ["단순 변심", "왕복 배송비는 고객 부담입니다."],
    ["불량·오배송", "확인 후 판매자가 배송비를 부담합니다."],
    ["접수 방법", "마이페이지 → 주문 내역 → 교환·반품 신청"],
    ["반송 주소", "접수가 완료되면 안내해 드리는 주소로 보내 주세요."],
];

const NOTICE_LINES = [
    "상품 상태와 포장 구성품을 확인한 뒤 교환·반품을 접수해 주세요.",
    "안내를 받기 전에 먼저 반송하시면 처리가 늦어질 수 있어요.",
];

// 교환·반품 안내 (절차 → 가능/불가 → 비용 표 → 주의 → 베이비샵 배너)
export default function ExchangeGuide() {
    const caseList = CASES.map(({ title, Icon, color, lines }) => {
        const lineList = lines.map((line) => (
            <li key={line} className="break-keep">
                {line}
            </li>
        ));

        return (
            <article key={title} className="rounded-3xl bg-[#F9F8F4] px-7 py-8 text-bs-ink md:px-10">
                <h3 className="flex items-center gap-3 text-[20px] font-bold">
                    <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-full", color)}>
                        <Icon className="size-4" aria-hidden="true" />
                    </span>
                    {title}
                </h3>
                <ul className="mt-5 list-disc space-y-2 pl-4 text-[20px] leading-7 text-bs-ink/75">{lineList}</ul>
            </article>
        );
    });

    return (
        <div className="px-3">
            <SectionTitle eyebrow="EXCHANGE & RETURN" title="교환·반품 신청 절차" desc="신청부터 처리까지 네 단계로 안내해 드립니다." />
            <GuideSteps tone="mint" steps={STEPS} />

            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">{caseList}</div>

            <div className="mt-14">
                <GuideTable title="비용 및 접수 안내" rows={COST_ROWS} />
            </div>

            <div className="mt-8">
                <GuideNotice title="접수 전에 먼저 확인해 주세요" lines={NOTICE_LINES} />
            </div>

            <div className="mt-24 flex flex-wrap items-center justify-between gap-6 rounded-[32px] bg-bs-mint px-8 py-10 md:px-12">
                <div>
                    <p className="text-[20px] font-bold tracking-[0.18em] text-white/90">NESTEP BABY SHOP</p>
                    <p className="mt-3 break-keep text-xl font-bold leading-snug tracking-tight text-white">엄마의 오늘에, 아기의 포근한 내일</p>
                </div>
                <Link
                    href="/shop"
                    className="flex items-center gap-2 rounded-full border border-white/60 px-7 py-3 text-[20px] font-bold text-white transition hover:bg-white hover:text-bs-mint"
                >
                    베이비샵 둘러보기
                    <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
            </div>
        </div>
    );
}