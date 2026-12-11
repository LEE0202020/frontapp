"use client";

import { ChevronUp } from "lucide-react";
import { useRef, useState } from "react";
import { useSupportPolicies } from "@/hooks/support/useSupportPolicies";
import type { SupportListParams } from "@/types/support/support.type";
import type { GuideArticle, GuideCategory } from "@/types/pregnancy-guide/pregnancy-guide.type";
import Chip from "./support/Chip";
import GuideCard from "./support/GuideCard";
import { ARTICLE_TAGS, CATEGORY_STYLE, focusRing } from "./support/guide-meta";
import GuidePagination from "./support/GuidePagination";
import PolicySection from "./support/PolicySection";
import { toPolicyParams, useDebounced } from "./support/policy-search";
import SearchPanel, { type SearchFilters } from "./support/SearchPanel";

const categories: ("전체" | GuideCategory)[] = ["전체", "임신 준비", "임신 생활", "출산 준비", "지원 혜택"];
const pageSize = 6;
const emptyFilters: SearchFilters = { stage: null, interests: [], sido: "", sigungu: "", scope: "전체", query: "" };
const countParams: SupportListParams = { category: "", medical: false, region: "", keyword: "", sort: "LATEST", page: 1, limit: 1 };

// 안내 글이 검색 조건(생애주기·관심분야·키워드)에 맞는지 확인합니다.
function matches(article: GuideArticle, { stage, interests, scope, query }: SearchFilters) {
    const tags = ARTICLE_TAGS[article.id];
    if (stage && !tags?.stages.includes(stage)) return false;
    if (interests.length > 0 && !interests.some((item) => tags?.interests.includes(item))) return false;

    const texts = {
        제목: [article.title],
        내용: [article.summary, ...article.sections.flatMap((section) => [section.title, ...section.content])],
        출처: [article.source.name],
    };
    const target = scope === "전체" ? Object.values(texts).flat() : texts[scope];
    return target.join(" ").toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
}

// 카테고리, 상세 검색과 목록. "지원 혜택"은 지원 사업, 나머지 분류는 안내 글, "전체"는 둘 다 보여 줍니다.
export default function GuideList({ articles }: { articles: GuideArticle[] }) {
    const [category, setCategory] = useState<(typeof categories)[number]>("전체");
    const [draft, setDraft] = useState<SearchFilters>(emptyFilters); // 고르는 중인 조건
    const [applied, setApplied] = useState<SearchFilters>(emptyFilters); // 검색하기로 확정한 조건
    const [panelOpen, setPanelOpen] = useState(false);
    const [page, setPage] = useState(1);
    const [openId, setOpenId] = useState<string | null>(null);
    const listRef = useRef<HTMLDivElement>(null);

    const showPolicies = category === "전체" || category === "지원 혜택";
    const policyParams = toPolicyParams(applied, "LATEST", page);
    const policies = useSupportPolicies(policyParams ?? countParams, showPolicies && policyParams !== null);

    // "검색하기" 버튼에 보여 줄, 지금 고른 조건의 결과 수
    const preview = toPolicyParams(useDebounced(draft), "LATEST", 1);
    const previewResult = useSupportPolicies(preview ? { ...preview, limit: 1 } : countParams, panelOpen && preview !== null);
    const previewCount = (preview ? (previewResult.data?.total_count ?? 0) : 0) + allArticles(draft).length;

    // "전체"에 함께 보여 줄 안내 글. 안내 글에는 지역이 없어, 지역으로 찾을 때는 뺍니다.
    function allArticles(filters: SearchFilters) {
        if (filters.sido && filters.sido !== "전체" && filters.sigungu) return [];
        return articles.filter((article) => article.category !== "지원 혜택" && matches(article, filters));
    }

    const filtered = category === "전체" ? allArticles(applied) : articles.filter((article) => article.category === category && matches(article, applied));
    const visible = filtered.slice((page - 1) * pageSize, page * pageSize);
    // "전체"의 안내 글은 첫 페이지에서 지원 사업 위에 보여 줍니다.
    const topArticles = category === "전체" && page === 1 ? filtered : [];

    // 목록 위치를 처음으로 되돌립니다.
    function resetPosition() {
        setPage(1);
        setOpenId(null);
    }

    // 고른 조건을 확정해, 전체에서 맞는 정보를 보여 줍니다.
    function search() {
        setApplied(draft);
        setCategory("전체");
        resetPosition();
        listRef.current?.scrollIntoView({ behavior: "smooth" });
    }

    // 모든 조건을 처음 상태로 되돌립니다.
    function reset() {
        setDraft(emptyFilters);
        setApplied(emptyFilters);
        setCategory("전체");
        resetPosition();
    }

    return (
        <section aria-labelledby="guide-search-title" className="mt-18">
            <h2 id="guide-search-title" className="text-[26px] font-bold">어떤 정보가 필요하세요?</h2>

            <div className="mt-7 flex items-center">
                <div role="group" aria-label="정보 분류" className="flex gap-4">
                    {categories.map((item) => (
                        <div key={item} className="relative">
                            <Chip variant="category" selected={category === item} onClick={() => { setCategory(item); resetPosition(); }}>
                                {item !== "전체" && <span aria-hidden="true" className={`flex size-6 items-center justify-center rounded-full text-xs ${CATEGORY_STYLE[item].tone}`}>{CATEGORY_STYLE[item].icon}</span>}
                                {item}
                                {item === "지원 혜택" && <span aria-hidden="true" className="ml-2 size-7" />}
                            </Chip>
                            {/* 버튼 안에 버튼을 넣을 수 없어, 화살표는 칩의 빈자리 위에 겹쳐 놓습니다. */}
                            {item === "지원 혜택" && (
                                <button type="button" aria-label={panelOpen ? "옵션 선택 닫기" : "옵션 선택 열기"} aria-expanded={panelOpen} aria-controls="guide-search-panel" onClick={() => setPanelOpen(!panelOpen)} className={`absolute top-2.5 right-6 flex size-7 items-center justify-center rounded-full transition-colors hover:text-[#00CBA8] ${focusRing} ${category === item ? "text-white hover:bg-white" : "text-[#6B7684]"}`}>
                                    <ChevronUp aria-hidden="true" className={`size-6 ${panelOpen ? "rotate-180" : ""}`} strokeWidth={2.5} />
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {panelOpen && <SearchPanel filters={draft} resultCount={previewCount} onChange={(changes) => setDraft((current) => ({ ...current, ...changes }))} onReset={reset} onSearch={search} />}

            <div ref={listRef} className="mt-12 scroll-mt-24">
                {showPolicies ? (
                    <>
                        {topArticles.length > 0 && (
                            <div className="mb-3.75 space-y-3.75">
                                {topArticles.map((article) => <GuideCard key={article.id} boxed article={article} open={openId === article.id} onToggle={() => setOpenId(openId === article.id ? null : article.id)} />)}
                            </div>
                        )}
                        <PolicySection
                            result={policies} unavailable={policyParams === null} page={page}
                            hideEmpty={topArticles.length > 0}
                            onPage={(value) => { setPage(value); setOpenId(null); }}
                        />
                    </>
                ) : (
                    <>
                        <h3 role="status" className="sr-only">{category} {filtered.length}건</h3>
                        <div className="space-y-3.75">
                            {visible.map((article) => <GuideCard key={article.id} boxed article={article} open={openId === article.id} onToggle={() => setOpenId(openId === article.id ? null : article.id)} />)}
                            {filtered.length === 0 && (
                                <div className="rounded-[28px] border border-[#CFCFCF] bg-white py-16 text-center">
                                    <p className="text-[19px] font-bold">일치하는 정보가 없어요.</p>
                                    <button type="button" onClick={reset} className={`mt-5 h-11 rounded-full bg-[#F4F7F6] px-6 text-[15px] font-bold text-[#0E9F7E] ${focusRing}`}>전체 정보 보기</button>
                                </div>
                            )}
                        </div>
                        <GuidePagination label="정보 목록 페이지" page={page} totalPages={Math.ceil(filtered.length / pageSize)} onChange={(value) => { setPage(value); setOpenId(null); }} />
                    </>
                )}
            </div>
        </section>
    );
}
