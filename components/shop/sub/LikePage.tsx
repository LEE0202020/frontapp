"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, Heart } from "lucide-react";
import { CATEGORIES, PRODUCTS, discountRate, formatPrice } from "@/api/shop/shop.data";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import ProductThumb from "../ProductThumb";
import SubPageShell from "./SubPageShell";
import { Product } from "@/types/shop/shop.type";
import { cn } from "@/lib/utils";
import { GuideNotice } from "../detail/GuideBlocks";

const SORTS = [
    { key: "recent", label: "최근 담은 순" },
    { key: "low", label: "낮은 가격순" },
    { key: "high", label: "높은 가격순" },
] as const;
type SortKey = (typeof SORTS)[number]["key"];
const PAGE = 8;

export default function LikePage() {
    const wishlist = useBabyshopStore((s) => s.wishlist);
    const toggleWish = useBabyshopStore((s) => s.toggleWish);
    const addToCart = useBabyshopStore((s) => s.addToCart);
    const [sort, setSort] = useState<SortKey>("recent");
    const [open, setOpen] = useState(false);
    const [count, setCount] = useState(PAGE);

    const list = useMemo(() => {
        // 최근 담은 순: wishlist 배열은 담은 순서이므로 역순
        const items = [...wishlist].reverse().map((id) => PRODUCTS.find((p) => p.id === id)).filter((p): p is Product => !!p);
        if (sort === "low") items.sort((a, b) => a.price - b.price);
        if (sort === "high") items.sort((a, b) => b.price - a.price);
        return items;
    }, [wishlist, sort]);

    return (
        <SubPageShell title="좋아요" desc="마음에 담아둔 준비를 다시 만나보세요." brandBanner>
            <div className="flex items-center justify-between border-b border-black/10 pb-4">
                <h2 className="text-[20px] font-bold text-[#284C45]">좋아요 상품 <span className="ml-3 text-bs-mint">{list.length}</span></h2>
                <div className="relative">
                    <button type="button" onClick={() => setOpen((v) => !v)} aria-haspopup="listbox" aria-expanded={open} className="flex items-center gap-2 text-[20px] text-bs-sub">
                        {SORTS.find((s) => s.key === sort)?.label} <ChevronDown className="size-4" />
                    </button>
                    {open && (
                        <ul role="listbox" className="absolute right-0 z-10 mt-2 w-36 overflow-hidden rounded-2xl border border-black/5 bg-white py-1 shadow-lg">
                            {SORTS.map((s) => (
                                <li key={s.key}>
                                    <button type="button" role="option" aria-selected={sort === s.key} onClick={() => { setSort(s.key); setOpen(false); }}
                                        className={cn("w-full px-4 py-2 text-left text-[20px] hover:bg-bs-mint-soft", sort === s.key && "font-bold text-bs-mint")}>{s.label}</button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>

            {list.length === 0 ? (
                <div className="py-16 text-center">
                    <Heart className="mx-auto size-10 text-bs-mint/60" strokeWidth={1.5} />
                    <p className="mt-5 text-[20px] font-bold text-[#284C45]">아직 좋아요한 상품이 없어요</p>
                    <p className="mt-2 text-[20px] text-bs-sub">마음에 드는 상품의 하트를 눌러 보세요.</p>
                    <Link href="/shop" className="mt-8 inline-block rounded-full bg-bs-mint px-10 py-3.5 text-[20px] font-bold text-white transition hover:brightness-95">베이비샵 둘러보기</Link>
                </div>
            ) : (
                <div className="mt-8 grid grid-cols-2 gap-x-8 gap-y-12 md:grid-cols-4">
                    {list.slice(0, count).map((p) => (
                        <article key={p.id}>
                            <div className="relative">
                                <Link href={`/shop/${p.id}`} className="block overflow-hidden rounded-[36px] bg-[#F5F1EB]">
                                    <ProductThumb emoji={p.emoji} tint={p.tint} src={p.images[0]} alt={p.name} size="lg" className="aspect-[306/250] w-full" />
                                </Link>
                                <button type="button" aria-label="좋아요 해제" onClick={() => toggleWish(p.id)}
                                    className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full bg-white shadow-sm">
                                    <Heart className="size-4 fill-[#FF6B6B] text-[#FF6B6B]" />
                                </button>
                            </div>
                            <p className="mt-4 text-[20px] text-bs-sub">{CATEGORIES.find((c) => c.key === p.category)?.label}</p>
                            <Link href={`/shop/${p.id}`} className="mt-2 block truncate text-[20px] font-bold text-[#284C45]">{p.name}</Link>
                            <p className="mt-2 flex items-baseline gap-2"><b className="text-[20px] text-bs-mint">{discountRate(p)}%</b><b className="text-xl text-[#284C45]">{formatPrice(p.price)}</b></p>
                            <button type="button" onClick={() => addToCart({ productId: p.id, option: p.options[0].name, quantity: 1 })}
                                className="mt-5 w-full rounded-full border border-black/10 py-3 text-[20px] font-bold text-[#284C45] transition hover:border-bs-mint hover:text-bs-mint">+ 장바구니 담기</button>
                        </article>
                    ))}
                </div>
            )}

            {count < list.length && (
                <div className="mt-14 text-center">
                    <button type="button" onClick={() => setCount((c) => c + PAGE)} className="w-100 max-w-full rounded-full border border-black/10 py-3.5 text-[20px] font-bold text-[#284C45] transition hover:border-bs-mint hover:text-bs-mint">더보기</button>
                </div>
            )}

            <GuideNotice
                className="mt-12 py-7"
                title="마음에 드는 준비를 차곡차곡"
                lines={["좋아요한 상품은 여기에 모여요.", "마음이 정해지면 바로 장바구니에 담아 보세요."]}
            />
        </SubPageShell>
    );
}
