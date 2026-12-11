import { Info } from "lucide-react";
import { cn } from "@/lib/utils";
import YellowBanner from "../YellowBanner";

// 상품 문의 · 배송 안내 · 교환/반품 안내가 함께 쓰는 노란색 안내 박스
export function GuideNotice({ title, lines, className }: { title: string; lines: string[]; className?: string }) {
    return (
        <YellowBanner className={cn("flex items-center justify-between gap-10 px-7 py-10 md:px-14", className)}>
            <div className="max-w-3xl">
                <h3 className="text-[22px] font-bold leading-7 text-bs-ink">{title}</h3>
                <ul className="mt-4 space-y-1.5 text-[20px] leading-8 text-bs-ink/80">
                    {lines.map((l) => <li key={l} className="break-keep">{l}</li>)}
                </ul>
            </div>
            {/* 오른쪽이 비어 보이지 않도록 놓는 장식 아이콘 */}
            <span aria-hidden="true" className="hidden size-24 shrink-0 items-center justify-center rounded-full bg-white/45 md:flex">
                <Info className="size-11 text-bs-ink/60" strokeWidth={1.5} />
            </span>
        </YellowBanner>
    );
}

const STEP_TONE = {
    cream: "bg-[#F8F9F6]",
    mint: "bg-[#F3FAF7]",
};

export function GuideSteps({ steps, tone = "cream" }: { steps: [title: string, desc: string][]; tone?: keyof typeof STEP_TONE }) {
    return (
        <ol className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {steps.map(([title, desc], i) => (
                <li key={title} className={`rounded-3xl p-6 ${STEP_TONE[tone]}`}>
                    <span className="flex size-9 items-center justify-center rounded-full bg-white text-[20px] font-bold text-bs-mint">{String(i + 1).padStart(2, "0")}</span>
                    <h4 className="mt-5 text-[20px] font-bold text-bs-mint">{title}</h4>
                    <p className="mt-2 break-keep text-[20px] leading-6 text-bs-sub">{desc}</p>
                </li>
            ))}
        </ol>
    );
}

export function GuideTable({ title, rows }: { title: string; rows: [label: string, value: string][] }) {
    return (
        <div>
            <h3 className="mb-5 text-xl font-bold tracking-tight text-bs-ink">{title}</h3>
            <div className="overflow-hidden rounded-2xl border border-black/10 bg-white">
                <table className="w-full text-[20px] leading-7 text-bs-ink">
                    <tbody>
                        {rows.map(([label, value]) => (
                            <tr key={label} className="border-b border-black/5 last:border-b-0">
                                <th scope="row" className="w-28 bg-[#F7F8F5] px-6 py-5 text-left align-top font-bold md:w-56">{label}</th>
                                <td className="break-keep px-6 py-5 text-bs-ink/80 md:px-10">{value}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
