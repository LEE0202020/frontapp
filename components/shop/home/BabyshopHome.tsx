"use client";

import Hero from "./Hero";
import CategoryMenu from "./CategoryMenu";
import SearchBar from "../SearchBar";
import ProductSection from "./ProductSection";
import EventCards from "./EventCards";
import FilterSection from "./FilterSection";
import CategoryProducts from "./CategoryProducts";
import BabyshopFooterBanner from "../BabyshopFooterBanner";
import { getProduct, PRODUCTS } from "@/api/shop/shop.data";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";

export default function BabyshopHome() {
    const menu = useBabyshopStore((s) => s.menu);
    const query = useBabyshopStore((s) => s.query);
    const category = useBabyshopStore((s) => s.category);
    // "취향대로 골라보세요"는 검색하거나 분류를 골랐을 때만 결과로 보여준다.
    const filtering = query.trim() !== "" || category !== "all";
    const pick = (ids: number[]) => ids.map((id) => getProduct(id)!);
    const top10 = pick([1, 3, 6, 7, 8, 5, 9, 4, 2, 10]);
    // 이름에 "아기"가 들어간 상품을 먼저 보여주고, 이어서 아기용 상품(기저귀·블랭킷·인형·손수건·로션)을 붙인다.
    const best = [...PRODUCTS.filter((p) => p.name.includes("아기")), ...pick([11, 13, 14, 15, 12])];

    return (
        <main>
            <Hero />
            <div className="pb-22.5">
                <CategoryMenu />
                <SearchBar className="mx-auto mt-20 h-18 w-full max-w-305 rounded-3xl px-8 [&_input]:text-[22px] [&_svg]:size-7" />
                {/* 메뉴 아이콘은 검색창 아래의 상품 영역만 바꾸고, 그 아래 구성은 그대로 둔다. */}
                {menu === "all" ? (
                    <>
                        <div id={filtering ? undefined : "products"} className="mt-24 scroll-mt-6">
                            <ProductSection
                                eyebrow="MOM'S FAVORITES"
                                title="산모 인기·추천 상품 TOP 10"
                                desc="엄마의 편안한 하루를 위한 아이템을 모았어요."
                                products={top10}
                                expandable
                            />
                        </div>
                        <div className="mt-24">
                            <ProductSection
                                title="처음 만나는, 우리 아기 베스트"
                                desc="작은 일상에 포근함을 더하는 인기 아이템"
                                products={best}
                                expandable
                                pageSize={4}
                            />
                        </div>
                    </>
                ) : (
                    <div className="mt-24">
                        {/* key: 분류를 바꾸면 더보기 상태를 처음으로 되돌린다. */}
                        <CategoryProducts key={menu} category={menu} />
                    </div>
                )}
                <div className="mt-30">
                    <EventCards />
                </div>
                {filtering && (
                    <div className="mt-30">
                        <FilterSection />
                    </div>
                )}
                <div className="mt-24 [&>div]:py-10">
                    <BabyshopFooterBanner />
                </div>
            </div>
        </main>
    );
}
