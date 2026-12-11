"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Gift, Heart, Minus, Plus, Truck, X } from "lucide-react";
import { CATEGORIES, discountRate, formatPrice, getProduct, PRODUCTS } from "@/api/shop/shop.data";
import { cartKey, MAX_QUANTITY, summarize } from "@/api/shop/shop.order";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import ProductThumb from "../ProductThumb";
import Checkbox from "../order/Checkbox";
import { MobileBar, MobileMain, StepBar } from "./MobileShell";

const QUICK = [
    { href: "/shop/like", icon: "quick-1", title: "좋아요" },
    { href: "/shop/order-history", icon: "quick-2", title: "주문 내역" },
    { href: "/shop/coupon", icon: "quick-3", title: "쿠폰" },
];

// PC 장바구니와 같은 추천 순서
const PICK_ORDER = [1, 3, 6, 7, 4];

// 장바구니 (mobile/shopping-cart.png 시안)
export default function MobileCart() {
    const router = useRouter();
    const hydrated = useBabyshopStore((s) => s.hydrated);
    const cart = useBabyshopStore((s) => s.cart);
    const { setQuantity, changeOption, removeFromCart, startCheckout, showToast, addToCart, toggleWish } = useBabyshopStore.getState();
    const wishlist = useBabyshopStore((s) => s.wishlist);
    // 기본은 전체 선택이라, 선택을 푼 항목만 기억한다.
    const [unchecked, setUnchecked] = useState<string[]>([]);
    const [editing, setEditing] = useState<string | null>(null);

    const selected = cart.filter((c) => !unchecked.includes(cartKey(c)));
    const allChecked = cart.length > 0 && selected.length === cart.length;
    const sum = summarize(selected);
    const picks = [...PICK_ORDER.map((id) => getProduct(id)!), ...PRODUCTS.filter((p) => !PICK_ORDER.includes(p.id))]
        .filter((p) => !cart.some((c) => c.productId === p.id))
        .slice(0, 4);

    const order = () => {
        if (selected.length === 0) { showToast("주문할 상품을 선택해 주세요."); return; }
        startCheckout(selected);
        router.push("/shop/order-form");
    };

    return (
        <MobileMain>
            <MobileBar title="베이비샵" />
            <div className="px-5 pt-6">
                <h2 className="flex items-center gap-3 text-[26px] font-bold">장바구니 <span className="flex size-6.5 items-center justify-center rounded-full bg-[#E6F8F5] text-[13px] text-bs-mint">{hydrated ? cart.length : 0}</span></h2>
                <p className="mt-2 text-[12px] text-[#82958E]">엄마와 아기를 위한 작은 준비</p>
                <div className="mt-5"><StepBar step={1} /></div>
            </div>

            <nav aria-label="바로가기" className="grid grid-cols-3 gap-2 px-4 pt-6">
                {QUICK.map(({ href, icon, title }) => (
                    <Link key={href} href={href} className="flex flex-col items-center gap-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`/assets/images/shop/icon/${icon}.png`} alt="" className="size-12" />
                        <span className="text-[11px] text-[#4B5F59]">{title}</span>
                    </Link>
                ))}
            </nav>

            {!hydrated ? <div className="min-h-64" /> : cart.length === 0 ? (
                <div className="px-5 py-20 text-center">
                    <p className="text-[18px] font-bold">장바구니가 비어 있어요</p>
                    <p className="mt-3 text-[13px] text-[#82958E]">마음에 드는 상품을 담아 보세요.</p>
                    <Link href="/shop" className="mt-8 inline-block rounded-full bg-bs-mint px-10 py-3.5 text-[13px] font-bold text-white">베이비샵 둘러보기</Link>
                </div>
            ) : (
                <>
                    <div className="mt-6 flex items-center justify-between border-b border-[#E6E9E8] px-5 pb-4">
                        <label className="flex items-center gap-2.5 text-[13px] font-bold">
                            <Checkbox checked={allChecked} onChange={() => setUnchecked(allChecked ? cart.map(cartKey) : [])} />
                            전체 선택 <span className="font-normal text-[#82958E]">({selected.length}/{cart.length})</span>
                        </label>
                        <button type="button" onClick={() => (selected.length ? removeFromCart(selected.map(cartKey)) : showToast("삭제할 상품을 선택해 주세요."))} className="text-[12px] text-[#82958E]">선택 삭제</button>
                    </div>
                    <ul className="divide-y divide-[#E6E9E8] px-5">
                        {cart.map((item) => {
                            const p = getProduct(item.productId);
                            if (!p) return null;
                            const key = cartKey(item);
                            return (
                                <li key={key} className="py-5">
                                    <div className="flex gap-3">
                                        <Checkbox aria-label={`${p.name} 선택`} checked={!unchecked.includes(key)}
                                            onChange={() => setUnchecked((u) => (u.includes(key) ? u.filter((k) => k !== key) : [...u, key]))} />
                                        <Link href={`/shop/${p.id}`} className="shrink-0 self-start">
                                            <ProductThumb emoji={p.emoji} tint={p.tint} src={p.images[0]} alt={p.name} size="sm" className="size-[88px] rounded-2xl" />
                                        </Link>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-[10px] font-bold text-bs-mint">{CATEGORIES.find((c) => c.key === p.category)?.label}</p>
                                            <p className="mt-1 line-clamp-2 text-[16px] font-bold leading-snug">{p.name}</p>
                                            <p className="mt-1.5 text-[11px] text-[#82958E]">{item.option}</p>
                                            <p className="mt-1.5 text-[11px] text-[#A8B3AF] line-through">{formatPrice(p.originalPrice * item.quantity)}</p>
                                            <p className="flex items-baseline gap-2"><b className="text-[14px] text-bs-mint">{discountRate(p)}%</b><b className="text-[17px]">{formatPrice(p.price * item.quantity)}</b></p>
                                        </div>
                                        <button type="button" aria-label={`${p.name} 삭제`} onClick={() => removeFromCart([key])} className="-mt-1 h-fit self-start p-1"><X className="size-4 text-[#A8B3AF]" /></button>
                                    </div>
                                    <div className="mt-3 flex items-center gap-2 pl-8">
                                        <div className="flex h-10 items-center gap-4 rounded-xl border border-[#E1E6E4] px-3">
                                            <button type="button" aria-label="수량 감소" disabled={item.quantity <= 1} onClick={() => setQuantity(key, item.quantity - 1)} className="disabled:opacity-30"><Minus className="size-3.5" /></button>
                                            <span className="w-4 text-center text-[13px] font-bold" aria-live="polite">{item.quantity}</span>
                                            <button type="button" aria-label="수량 증가" disabled={item.quantity >= MAX_QUANTITY} onClick={() => setQuantity(key, item.quantity + 1)} className="disabled:opacity-30"><Plus className="size-3.5" /></button>
                                        </div>
                                        {editing === key ? (
                                            <select autoFocus value={item.option} onBlur={() => setEditing(null)} onChange={(e) => { changeOption(key, e.target.value); setEditing(null); }}
                                                className="h-10 min-w-0 flex-1 rounded-xl border border-[#E1E6E4] bg-white px-2 text-[12px]">
                                                {p.options.map((o) => <option key={o.name}>{o.name}</option>)}
                                            </select>
                                        ) : (
                                            <button type="button" onClick={() => (p.options.length > 1 ? setEditing(key) : showToast("선택할 수 있는 다른 옵션이 없어요."))}
                                                className="h-10 rounded-xl border border-[#E1E6E4] px-4 text-[12px]">옵션 변경</button>
                                        )}
                                        <span className="rounded-full bg-[#E6F8F5] px-3 py-1.5 text-[10px] font-bold text-bs-mint">무료배송</span>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>

                    <section className="mt-2 bg-[#F4F7F5] px-4 py-6">
                        <div className="rounded-3xl border border-[#E6ECE9] bg-white px-5 pb-5 pt-6">
                            <h2 className="text-[18px] font-bold">주문 예상 금액</h2>
                            <dl className="mt-4 space-y-3 text-[13px]">
                                <div className="flex justify-between"><dt className="text-[#82958E]">총 상품 금액</dt><dd className="font-bold">{formatPrice(sum.original)}</dd></div>
                                <div className="flex justify-between"><dt className="text-[#82958E]">상품 할인</dt><dd className="font-bold text-bs-mint">-{formatPrice(sum.discount)}</dd></div>
                                <div className="flex justify-between"><dt className="text-[#82958E]">쿠폰 할인</dt><dd className="font-bold">0원</dd></div>
                                <div className="flex justify-between"><dt className="text-[#82958E]">배송비</dt><dd className="font-bold">무료</dd></div>
                            </dl>
                            <div className="mt-4 flex items-center justify-between border-t border-[#E6E9E8] pt-4">
                                <span className="text-[13px] font-bold">결제 예정 금액</span>
                                <span className="text-[28px] font-bold text-bs-mint">{formatPrice(sum.total)}</span>
                            </div>
                            <p className="mt-4 rounded-xl bg-[#E6F8F5] py-2.5 text-center text-[11px] font-bold text-bs-mint">총 {formatPrice(sum.point)} 적립 예정</p>
                            <button type="button" onClick={order} className="mt-3 h-12 w-full rounded-full bg-bs-mint text-[15px] font-bold text-white">주문하기 ({selected.length})</button>
                            <Link href="/shop" className="mt-3 block py-2 text-center text-[13px] font-bold text-bs-mint">쇼핑 계속하기</Link>
                        </div>
                    </section>

                    <div className="space-y-4 px-5 pt-6">
                        <div className="rounded-2xl bg-[#F6F5EF] px-5 py-4.5 text-[11px] leading-5 text-[#82958E]">
                            <p className="flex items-center gap-2 text-[13px] font-bold text-[#284C45]"><Truck className="size-5 text-bs-mint" /> 배송 안내</p>
                            <p className="mt-2 pl-7">오후 2시 이전 결제 시 당일 출고돼요.<br />제주 및 도서산간은 추가 배송비가 발생할 수 있어요.</p>
                        </div>
                        <div className="flex items-start gap-3 rounded-2xl bg-[#7359D9] px-5 py-5 text-white">
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white"><Heart className="size-4 text-[#7359D9]" /></span>
                            <div><p className="text-[14px] font-bold">엄마의 쉼도, 소중한 준비니까.</p><p className="mt-1 text-[10px] leading-4.5 opacity-90">담아 둔 상품은 이 브라우저에 저장돼요.<br />품절되거나 가격이 달라질 수 있으니, 주문 전에 한 번 더 확인해 주세요.</p></div>
                        </div>
                        <div className="space-y-4 rounded-2xl bg-bs-mint px-5 py-6 text-white">
                            {[{ icon: Check, text: "주차에 맞춰 차근차근" }, { icon: Heart, text: "엄마를 생각한 셀렉션" }, { icon: Gift, text: "소중한 첫 선물을 위한 선물 포장" }].map(({ icon: Icon, text }) => (
                                <p key={text} className="flex items-center gap-3.5 text-[13px] font-bold"><Icon className="size-5 shrink-0" />{text}</p>
                            ))}
                        </div>
                    </div>
                </>
            )}

            {hydrated && picks.length > 0 && (
                <section className="mt-12 px-5">
                    <span className="inline-block rounded-full bg-bs-mint px-3 py-1 text-[9px] font-bold text-white">TOGETHER PICK</span>
                    <h2 className="mt-2 text-[21px] font-bold">함께 담으면 좋은 상품</h2>
                    <div className="mt-1 flex items-center justify-between"><p className="text-[11px] text-[#82958E]">장바구니 상품과 함께 많이 구매했어요</p><Link href="/shop" className="text-[11px] text-[#82958E]">전체 보기</Link></div>
                    <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-8">
                        {picks.map((p) => (
                            <article key={p.id}>
                                <div className="relative">
                                    <Link href={`/shop/${p.id}`}><ProductThumb emoji={p.emoji} tint={p.tint} src={p.images[0]} alt={p.name} size="sm" className="aspect-[4/3] w-full rounded-2xl" /></Link>
                                    <button type="button" aria-label="찜하기" aria-pressed={wishlist.includes(p.id)} onClick={() => toggleWish(p.id)} className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full bg-white">
                                        <Heart className={wishlist.includes(p.id) ? "size-4 fill-rose-500 text-rose-500" : "size-4 text-[#6B7280]"} />
                                    </button>
                                </div>
                                <p className="mt-2 text-[10px] text-[#82958E]">{CATEGORIES.find((c) => c.key === p.category)?.label}</p>
                                <p className="mt-1 line-clamp-1 text-[13px] font-bold">{p.name}</p>
                                <p className="mt-1.5 flex items-baseline gap-1.5"><b className="text-[12px] text-bs-mint">{discountRate(p)}%</b><b className="text-[14px]">{formatPrice(p.price)}</b></p>
                                <button type="button" onClick={() => addToCart({ productId: p.id, option: p.options[0].name, quantity: 1 })} className="mt-2.5 h-9 w-full rounded-lg border border-[#E1E6E4] text-[11px] font-bold">+ 장바구니 담기</button>
                            </article>
                        ))}
                    </div>
                </section>
            )}
        </MobileMain>
    );
}
