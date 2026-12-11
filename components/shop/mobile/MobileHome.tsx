"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Box, Heart, Search, UserRound } from "lucide-react";
import { CATEGORIES, getProduct, PRODUCTS } from "@/api/shop/shop.data";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import { CategoryKey } from "@/types/shop/shop.type";
import { MobileBar, MobileMain } from "./MobileShell";
import MobileProductCard from "./MobileProductCard";
import { cn } from "@/lib/utils";

const pick = (ids: number[]) => ids.map((id) => getProduct(id)!);
const outline = "flex h-12 w-full items-center justify-center rounded-full border border-[#BFE9DF] bg-white text-[14px] font-bold text-[#232B45] transition active:bg-[#E6F8F5]";

// 베이비샵 모바일 홈 (mobile/main.png 시안)
export default function MobileHome() {
    const query = useBabyshopStore((s) => s.query);
    const setQuery = useBabyshopStore((s) => s.setQuery);
    const category = useBabyshopStore((s) => s.category);
    const setCategory = useBabyshopStore((s) => s.setCategory);
    const menu = useBabyshopStore((s) => s.menu);
    const selectMenu = useBabyshopStore((s) => s.selectMenu);
    const showToast = useBabyshopStore((s) => s.showToast);

    const [moreTop, setMoreTop] = useState(false);
    const [moreBaby, setMoreBaby] = useState(false);
    const [moreList, setMoreList] = useState(false);

    const top10 = pick([1, 3, 6, 7, 8, 5, 9, 4, 2, 10]);
    const best = [...PRODUCTS.filter((p) => p.name.includes("아기")), ...pick([11, 13, 14, 15, 12])];
    const word = query.trim().toLowerCase();
    const list = PRODUCTS.filter((p) => (category === "all" || p.category === category) && (word === "" || `${p.name} ${p.brand} ${p.summary}`.toLowerCase().includes(word)));
    const menuProducts = menu === "all" ? [] : PRODUCTS.filter((p) => p.category === menu);
    const menuLabel = CATEGORIES.find((c) => c.key === menu)?.label;

    const search = (e: FormEvent) => {
        e.preventDefault();
        document.getElementById("m-filter")?.scrollIntoView({ behavior: "smooth" });
    };

    return (
        <MobileShellHome>
            <MobileBar title="베이비샵" actions />

            <section className="bg-[#FFEC6B] px-6 pb-10 pt-9">
                <h2 className="text-[25px] font-bold leading-[1.35] text-[#284C45]">엄마의 오늘과<br />아기의 첫날을 위해</h2>
                <p className="mt-3 text-[13px] leading-[1.6] text-[#4B5F59]">설레는 첫 만남, 작은 준비부터 함께해요.<br />매일 꼭 필요한 아이템을 한곳에 모았어요.</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/images/shop/hero.png" alt="출산 준비물 바구니와 함께 앉아 있는 임산부" className="mx-auto mt-4 h-auto w-[78%] max-w-85" />
            </section>

            <nav aria-label="카테고리" className="grid grid-cols-4 gap-y-5 px-5 pb-2 pt-7">
                {CATEGORIES.map((c, i) => (
                    <button key={c.key} type="button" aria-pressed={menu === c.key} onClick={() => selectMenu(c.key)} className="flex flex-col items-center gap-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`/assets/images/shop/icon/menu-${i + 1}.png`} alt="" className="size-[60px]" />
                        <span className={cn("text-[11px]", menu === c.key ? "font-bold text-bs-mint" : "text-[#6B7C77]")}>{c.label}</span>
                    </button>
                ))}
            </nav>

            <form role="search" onSubmit={search} className="px-5 pt-8">
                <label className="flex h-12 items-center gap-2 rounded-full bg-[#F4F7F5] pl-5 pr-4">
                    <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="엄마와 아기를 위한 상품 찾기" aria-label="상품 검색"
                        className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-[#7B8A86]" />
                    <button type="submit" aria-label="검색"><Search className="size-5.5 text-[#4B5563]" strokeWidth={1.5} /></button>
                </label>
            </form>

            {menu === "all" ? (
                <section id="m-top" className="mt-14 scroll-mt-16 px-5">
                    <span className="inline-block rounded-full bg-[#E6F8F5] px-3 py-1.5 text-[10px] font-bold leading-none text-bs-mint">MOM&apos;S FAVORITES</span>
                    <h2 className="mt-3 text-[22px] font-bold">산모 인기·추천 상품 TOP 10</h2>
                    <p className="mt-2 text-[11px] text-[#82958E]">엄마의 편안한 하루를 위한 아이템을 모았어요.</p>
                    <div className="mt-5"><MobileProductCard product={top10[0]} badge="TOP 1" wide /></div>
                    <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-7">
                        {top10.slice(1, 3).map((p, i) => <MobileProductCard key={p.id} product={p} badge={`TOP ${i + 2}`} />)}
                    </div>
                    <h3 className="mt-12 text-[18px] font-bold">함께 살펴볼 추천 아이템</h3>
                    <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-7">
                        {top10.slice(3, moreTop ? 10 : 7).map((p, i) => <MobileProductCard key={p.id} product={p} badge={String(i + 4).padStart(2, "0")} />)}
                    </div>
                    <div className="mt-8"><button type="button" onClick={() => setMoreTop(!moreTop)} className={outline}>{moreTop ? "접기" : "더 보기"}</button></div>
                </section>
            ) : (
                <section id="m-top" className="mt-14 scroll-mt-16 px-5">
                    <h2 className="text-[22px] font-bold">{menuLabel} 상품</h2>
                    <p className="mt-2 text-[11px] text-[#82958E]">총 {menuProducts.length}개의 상품</p>
                    <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-7">
                        {menuProducts.map((p) => <MobileProductCard key={p.id} product={p} detail />)}
                    </div>
                </section>
            )}

            <section className="mt-14 bg-[#E6F8F5] px-5 pb-8 pt-9">
                <h2 className="px-1 text-[22px] font-bold">처음 만나는, 우리 아기 베스트</h2>
                <p className="mt-2 px-1 text-[12px] text-[#82958E]">작은 일상에 포근함을 더하는 인기 아이템</p>
                <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-7">
                    {best.slice(0, moreBaby ? best.length : 4).map((p, i) => <MobileProductCard key={p.id} product={p} badge={String(i + 4).padStart(2, "0")} />)}
                </div>
                <div className="mt-8"><button type="button" onClick={() => setMoreBaby(!moreBaby)} className={outline}>{moreBaby ? "접기" : "전체 보기"}</button></div>
            </section>

            <section className="mt-10 space-y-3.5 px-5">
                <article className="flex min-h-42 items-center justify-between gap-3 rounded-[20px] bg-[#FFEC6B] py-6 pl-7 pr-5 text-[#284C45]">
                    <div>
                        <p className="text-[10px]">HELLO, LITTLE ONE</p>
                        <h3 className="mt-3 text-[19px] font-bold leading-[1.45]">후회 없이 고른<br />출산 준비 필수템</h3>
                        <button type="button" onClick={() => showToast("출산 준비 리스트는 준비 중이에요.")} className="mt-3 flex items-center gap-2 text-[11px] font-bold">차근차근 준비하기 <ArrowRight className="size-3.5" /></button>
                    </div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/assets/images/shop/present.png" alt="" className="size-24 shrink-0 rounded-2xl bg-white object-cover" />
                </article>
                <article className="flex min-h-42 items-center justify-between gap-3 rounded-[20px] bg-[#7359D9] py-6 pl-7 pr-5 text-white">
                    <div>
                        <p className="text-[10px] font-bold">A GIFT FULL OF LOVE</p>
                        <h3 className="mt-3 text-[19px] font-bold leading-[1.45]">작은 마음을 담은<br />첫 번째 선물</h3>
                        <button type="button" onClick={() => { selectMenu("gift"); document.getElementById("m-top")?.scrollIntoView({ behavior: "smooth" }); }} className="mt-3 flex items-center gap-2 text-[11px] font-bold">선물 아이템 만나기 <ArrowRight className="size-3.5" /></button>
                    </div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/assets/images/shop/list.png" alt="" className="size-24 shrink-0 rounded-2xl bg-white object-cover" />
                </article>
            </section>

            <section id="m-filter" className="mt-14 scroll-mt-16 px-5">
                <h2 className="px-1 text-[22px] font-bold">취향대로 골라보세요</h2>
                <p className="mt-2 px-1 text-[12px] text-[#82958E]">엄마의 편안함부터 아기의 첫 일상까지</p>
                <div role="group" aria-label="분류" className="mt-5 grid grid-cols-3 gap-2">
                    {CATEGORIES.slice(0, 7).map((c) => (
                        <button key={c.key} type="button" aria-pressed={category === c.key} onClick={() => { setCategory(c.key as CategoryKey); setMoreList(false); }}
                            className={cn("h-10 rounded-full border text-[12px] font-bold transition", category === c.key ? "border-bs-mint bg-bs-mint text-white" : "border-[#D5E8E3] bg-white text-[#4B5F59]")}>{c.label}</button>
                    ))}
                </div>
                <p className="mt-5 flex items-center justify-between px-1 text-[12px] text-[#82958E]"><span>전체 {list.length}개의 상품</span><span>추천순</span></p>
                {list.length === 0 ? (
                    <p className="py-16 text-center text-[13px] text-[#82958E]">조건에 맞는 상품이 없어요.</p>
                ) : (
                    <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-8">
                        {list.slice(0, moreList ? list.length : 4).map((p) => <MobileProductCard key={p.id} product={p} showBrand detail />)}
                    </div>
                )}
                {list.length > 4 && <div className="mt-8"><button type="button" onClick={() => setMoreList(!moreList)} className={outline}>{moreList ? "접기" : "상품 더 보기"}</button></div>}
            </section>

            <section className="mx-5 mt-10 space-y-6 rounded-[20px] bg-bs-mint px-6 py-8 text-white">
                {[
                    { icon: Box, title: "주차에 맞춰 차근차근", desc: "나에게 필요한 준비부터" },
                    { icon: Heart, title: "취향을 담아 차곡차곡", desc: "마음에 드는 아이템은 좋아요로 모아요" },
                    { icon: UserRound, title: "작은 시작에 다정함을", desc: "소중한 첫 만남을 위한 선물" },
                ].map(({ icon: Icon, title, desc }) => (
                    <div key={title} className="flex items-center gap-4">
                        <Icon className="size-6 shrink-0" strokeWidth={1.4} />
                        <div><p className="text-[14px] font-bold">{title}</p><p className="mt-0.5 text-[11px] font-semibold opacity-90">{desc}</p></div>
                    </div>
                ))}
            </section>
        </MobileShellHome>
    );
}

function MobileShellHome({ children }: { children: React.ReactNode }) {
    return <MobileMain className="pb-12">{children}</MobileMain>;
}
