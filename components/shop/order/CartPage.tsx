"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Gift, Heart, Minus, Plus, Truck, X } from "lucide-react";
import { CATEGORIES, discountRate, formatPrice, getProduct, PRODUCTS } from "@/api/shop/shop.data";
import { cartKey, MAX_QUANTITY, summarize } from "@/api/shop/shop.order";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import ProductThumb from "../ProductThumb";
import MintBanner from "../MintBanner";
import OrderShell from "./OrderShell";
import Checkbox from "./Checkbox";
import RecommendCard from "./RecommendCard";
import { GuideNotice } from "../detail/GuideBlocks";
import QuickLinks from "../QuickLinks";

// 시안의 추천 상품 순서와 순위 배지
const PICK_ORDER = [1, 3, 6, 7, 4];
const PICK_BADGES: Record<number, string> = { 1: "TOP 1", 6: "TOP 3", 7: "TOP 4", 4: "TOP 8" };

const SERVICES = [
    { icon: Check, title: "주차에 맞춰 차근차근", desc: "나에게 필요한 준비를 한눈에" },
    { icon: Heart, title: "엄마를 생각한 셀렉션", desc: "엄마의 일상을 위한 제품만 골랐어요" },
    { icon: Gift, title: "선물 포장 서비스", desc: "소중한 첫 선물을 정성껏 포장해요" },
];

export default function CartPage() {
    const router = useRouter();
    const hydrated = useBabyshopStore((s) => s.hydrated);
    const cart = useBabyshopStore((s) => s.cart);
    const { setQuantity, changeOption, removeFromCart, startCheckout, showToast } = useBabyshopStore.getState();
    // 기본은 전체 선택이라, 선택을 푼 항목만 기억한다.
    const [unchecked, setUnchecked] = useState<string[]>([]);
    const [editing, setEditing] = useState<string | null>(null);

    const selected = cart.filter((c) => !unchecked.includes(cartKey(c)));
    const allChecked = cart.length > 0 && selected.length === cart.length;
    const sum = summarize(selected);
    // 이미 담은 상품은 빼고, 빈자리는 다른 상품으로 채운다
    const picks = [...PICK_ORDER.map((id) => getProduct(id)!), ...PRODUCTS.filter((p) => !PICK_ORDER.includes(p.id))]
        .filter((p) => !cart.some((c) => c.productId === p.id))
        .slice(0, 5);

    const order = () => {
        if (selected.length === 0) { showToast("주문할 상품을 선택해 주세요."); return; }
        startCheckout(selected);
        router.push("/shop/order-form");
    };

    if (!hydrated) return <OrderShell step={1}><div className="min-h-96" /></OrderShell>;

    return (
        <OrderShell step={1} count={cart.length}>
            <QuickLinks compact className="mt-8" />
            <div className="mt-8 flex items-start gap-20">
                <section aria-label="장바구니 상품" className="min-w-0 flex-1">
                    {cart.length === 0 ? (
                        <div className="py-24 text-center">
                            <p className="text-xl font-bold text-[#284C45]">장바구니가 비어 있어요</p>
                            <p className="mt-3 text-[20px] text-bs-sub">마음에 드는 상품을 담아 보세요.</p>
                            <Link href="/shop" className="mt-8 inline-block rounded-full bg-bs-mint px-14 py-4 text-[20px] font-bold text-white">베이비샵 둘러보기</Link>
                        </div>
                    ) : (
                        <>
                            <div className="mt-8.5 flex items-center justify-between">
                                <label className="flex items-center gap-3 text-[20px] font-bold">
                                    <Checkbox checked={allChecked} onChange={() => setUnchecked(allChecked ? cart.map(cartKey) : [])} />
                                    전체 선택 <span className="font-normal text-bs-sub">({selected.length}/{cart.length})</span>
                                </label>
                                <button type="button" onClick={() => selected.length ? removeFromCart(selected.map(cartKey)) : showToast("삭제할 상품을 선택해 주세요.")}
                                    className="rounded-full border border-black/10 px-3 py-1.5 text-[20px]">선택 삭제</button>
                            </div>
                            <ul className="mt-3 divide-y divide-black/8">
                                {cart.map((item) => {
                                    const p = getProduct(item.productId);
                                    if (!p) return null;
                                    const key = cartKey(item);
                                    return (
                                        <li key={key} className="flex gap-4 py-8">
                                            <Checkbox aria-label={`${p.name} 선택`} checked={!unchecked.includes(key)}
                                                onChange={() => setUnchecked((u) => (u.includes(key) ? u.filter((k) => k !== key) : [...u, key]))} />
                                            <Link href={`/shop/${p.id}`} className="relative shrink-0 self-start">
                                                {PICK_BADGES[p.id] === "TOP 1" && <span className="absolute left-2 top-2 rounded-full bg-bs-mint px-2 py-0.5 text-[20px] font-bold text-white">BEST 01</span>}
                                                <ProductThumb emoji={p.emoji} tint={p.tint} src={p.images[0]} alt={p.name} className="size-27 rounded-2xl" />
                                            </Link>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-[20px] font-semibold text-bs-mint">{p.brand} · {CATEGORIES.find((c) => c.key === p.category)?.label}</p>
                                                <p className="mt-1.5 truncate text-[20px] font-bold">{p.name}</p>
                                                <div className="mt-1.5 flex items-center gap-2.5 text-[20px] text-bs-sub">
                                                    {editing === key ? (
                                                        <label className="flex items-center gap-2">
                                                            옵션:
                                                            <select autoFocus value={item.option} onBlur={() => setEditing(null)} onChange={(e) => { changeOption(key, e.target.value); setEditing(null); }}
                                                                className="rounded-full border border-black/10 bg-white px-3 py-0.5 text-bs-ink">
                                                                {p.options.map((o) => <option key={o.name}>{o.name}</option>)}
                                                            </select>
                                                        </label>
                                                    ) : (
                                                        <>
                                                            <span>옵션: {item.option}</span>
                                                            <button type="button" onClick={() => (p.options.length > 1 ? setEditing(key) : showToast("선택할 수 있는 다른 옵션이 없어요."))}
                                                                className="rounded-full border border-black/10 px-2.5 py-0.5 text-[20px] text-bs-ink">옵션 변경</button>
                                                        </>
                                                    )}
                                                </div>
                                                <div className="mt-4 flex items-center gap-3">
                                                    <div className="flex items-center gap-5 rounded-full border border-black/10 px-4 py-1.5">
                                                        <button type="button" aria-label="수량 감소" disabled={item.quantity <= 1} onClick={() => setQuantity(key, item.quantity - 1)} className="disabled:opacity-30"><Minus className="size-3.5" /></button>
                                                        <span className="w-4 text-center text-[20px] font-bold" aria-live="polite">{item.quantity}</span>
                                                        <button type="button" aria-label="수량 증가" disabled={item.quantity >= MAX_QUANTITY} onClick={() => setQuantity(key, item.quantity + 1)} className="disabled:opacity-30"><Plus className="size-3.5" /></button>
                                                    </div>
                                                    <span className="rounded-full bg-bs-mint-soft/60 px-3 py-1 text-[20px] font-bold text-bs-mint">무료배송</span>
                                                </div>
                                            </div>
                                            <div className="flex flex-col items-end justify-between">
                                                <button type="button" aria-label={`${p.name} 삭제`} onClick={() => removeFromCart([key])}><X className="size-4 text-bs-sub" /></button>
                                                <div className="text-right">
                                                    <p className="text-[20px] text-bs-sub line-through">{formatPrice(p.originalPrice * item.quantity)}</p>
                                                    <p className="flex items-baseline gap-2"><b className="text-[20px] text-bs-mint">{discountRate(p)}%</b><b className="text-[20px]">{formatPrice(p.price * item.quantity)}</b></p>
                                                </div>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        </>
                    )}
                </section>

                {/* 화면을 내리면 상단 메뉴 아래에 붙어 따라오고, 노란 박스 위에서 멈춘다. */}
                <aside className="sticky top-24 w-96 shrink-0 space-y-5">
                    <div className="rounded-3xl border border-black/8 p-6 shadow-[0_10px_20px_-8px_rgba(0,196,154,0.12)]">
                        <h2 className="text-[20px] font-bold">주문 예상 금액</h2>
                        <dl className="mt-4 space-y-3 text-[20px] leading-7">
                            <div className="flex justify-between"><dt className="text-bs-sub">총 상품 금액</dt><dd>{formatPrice(sum.original)}</dd></div>
                            <div className="flex justify-between"><dt className="text-bs-sub">상품 할인</dt><dd className="text-bs-mint">-{formatPrice(sum.discount)}</dd></div>
                            <div className="flex justify-between"><dt className="text-bs-sub">쿠폰 할인</dt><dd>0원</dd></div>
                            <div className="flex justify-between"><dt className="text-bs-sub">배송비</dt><dd>무료</dd></div>
                        </dl>
                        <div className="mt-4 flex items-center justify-between border-t border-black/10 pt-4">
                            <span className="text-[20px] font-bold">결제 예정 금액</span>
                            <span className="text-2xl font-bold text-bs-mint">{formatPrice(sum.total)}</span>
                        </div>
                        <p className="mt-4 rounded-xl bg-bs-mint-soft/60 py-2 text-center text-[20px] text-bs-mint">총 {formatPrice(sum.point)} 적립 예정</p>
                        <button type="button" onClick={order} className="mt-4 h-12 w-full rounded-full bg-bs-mint text-[20px] font-bold text-white transition hover:brightness-95">주문하기 ({selected.length})</button>
                        <Link href="/shop" className="mt-4 flex h-11 items-center justify-center rounded-full border border-bs-mint text-[20px] font-bold text-bs-mint">쇼핑 계속하기</Link>
                    </div>
                    <div className="rounded-2xl bg-bs-cream px-5 py-4.5 text-[20px] text-bs-sub">
                        <p className="flex items-center gap-2 text-[20px] font-bold text-bs-ink"><Truck className="size-5 text-bs-mint" /> 배송 안내</p>
                        <p className="mt-2">· 오후 2시 이전 결제 시 당일 출고돼요</p>
                        <p className="mt-1.5">· 제주 및 도서산간은 추가 배송비가 발생할 수 있어요</p>
                    </div>
                </aside>
            </div>

            <GuideNotice
                className="mt-20 py-7"
                title="엄마의 쉼도, 소중한 준비니까."
                lines={["담아 둔 상품은 이 브라우저에 저장돼요.", "품절되거나 가격이 달라질 수 있으니, 주문 전에 한 번 더 확인해 주세요."]}
            />

            <MintBanner className="mt-8 grid h-[86px] grid-cols-[341px_341px_1fr] items-center !rounded-2xl !px-9 !py-0">
                {SERVICES.map(({ icon: Icon, title, desc }) => (
                    <div key={title} className="flex items-center gap-6">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/20"><Icon className="size-5" /></span>
                        <div><p className="text-[20px] font-bold">{title}</p><p className="mt-1 text-[20px] opacity-80">{desc}</p></div>
                    </div>
                ))}
            </MintBanner>

            <section className="mt-24">
                <span className="inline-block rounded-full bg-bs-mint px-2.5 py-0.5 text-[20px] font-bold text-white">TOGETHER PICK</span>
                <h2 className="mt-2 text-[23px] font-bold text-[#222222]">함께 담으면 좋은 상품</h2>
                <p className="mt-2 text-[20px] text-bs-sub">장바구니 상품과 함께 많이 구매했어요</p>
                {/* 시안처럼 다섯 번째 카드는 오른쪽에 걸쳐 보이고, 옆으로 밀어 본다 */}
                <div className="mt-21 flex gap-[30px] overflow-x-auto [scrollbar-width:none]">
                    {picks.map((p) => <RecommendCard key={p.id} product={p} badge={PICK_BADGES[p.id]} />)}
                </div>
            </section>
        </OrderShell>
    );
}
