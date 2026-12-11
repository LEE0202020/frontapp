"use client";

import { useRef } from "react";
import { CATEGORIES } from "@/api/shop/shop.data";
import { CategoryKey } from "@/types/shop/shop.type";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import { cn } from "@/lib/utils";

export default function CategoryMenu() {
    const menu = useBabyshopStore((s) => s.menu);
    const selectMenu = useBabyshopStore((s) => s.selectMenu);
    const nav = useRef<HTMLElement>(null);
    const select = (key: CategoryKey) => {
        selectMenu(key);
        // 아이콘과 바뀐 상품 목록이 함께 보이도록 메뉴 위치로 이동한다.
        nav.current?.scrollIntoView({ behavior: "smooth" });
    };

    return (
        <nav ref={nav} id="category-menu" aria-label="카테고리" className="scroll-mt-6 grid grid-cols-4 gap-y-6 md:flex md:justify-between md:px-1">
            {CATEGORIES.map((c, i) => (
                <button key={c.key} type="button" aria-pressed={menu === c.key} onClick={() => select(c.key)} className="group flex flex-col items-center gap-3">
                    {/* menu.png 스프라이트를 8개로 분리한 아이콘 */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={`/assets/images/shop/icon/menu-${i + 1}.png`}
                        alt=""
                        className="size-19.25 transition group-hover:-translate-y-1"
                    />
                    <span className={cn("text-[20px] font-medium", menu === c.key ? "font-bold text-bs-mint" : "text-bs-sub group-hover:text-bs-ink")}>{c.label}</span>
                </button>
            ))}
        </nav>
    );
}
