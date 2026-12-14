
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import useBabyshopStore from "@/stores/shop/useBabyshopStore";
import { getProduct } from "@/api/shop/shop.data";

// 본문에 자체 제목이 있는 하위 페이지
const SUB_PAGES = ["category", "like", "order-history", "coupon", "customer-service", "cart", "order-form", "payment", "order-complete"];

export default function BabyshopHeader() {
    const router = useRouter();
    const pathname = usePathname();
    const cartCount = useBabyshopStore((s) => s.cart.reduce((sum, c) => sum + c.quantity, 0));

    const segment = pathname.split("/")[2] ?? "";
    const isSubPage = SUB_PAGES.includes(segment);
    // 리뷰·상품 문의 작성 화면도 제목·검색 줄을 두지 않는다.
    const isWrite = segment === "review" || segment === "inquiry";
    const detailId = Number(pathname.split("/")[2]);
    const product = detailId ? getProduct(detailId) : undefined;

    return (
        // 아이콘 줄은 공통 이동 경로(UserBreadcrumb)와 같은 높이에 오도록 한 줄 올린다.
        <header className={`mx-auto -mt-5 w-full max-w-desktop-n ${isSubPage || isWrite ? "" : product ? "pb-10" : "pb-9"}`}>
            {/* 장바구니 아이콘이 모든 베이비샵 화면에서 같은 위치에 오도록 이 줄의 폭과 높이는 고정한다. */}
            <div className="relative z-10 flex h-5 items-center justify-end">
                <div className="mr-5 flex items-center gap-11 text-[#2B2B2B]">
                    <button type="button" aria-label="장바구니" onClick={() => router.push("/shop/cart")} className="relative transition-colors hover:text-primary">
                        <ShoppingBag className="size-6.5" />
                        {cartCount > 0 && (
                            <span className="absolute -right-2 -top-2 flex size-4 items-center justify-center rounded-full bg-bs-mint text-[10px] font-bold text-white">{cartCount}</span>
                        )}
                    </button>
                </div>
            </div>
            {/* 상품 상세에만 제목 줄을 둔다. 검색창은 홈의 카테고리 아래에만 있다. */}
            {product && (
                <div className="mt-9.5 flex items-center justify-between gap-4 px-13">
                    <Link href="/shop" className="text-2xl font-bold text-[#8B9996]">베이비샵</Link>
                </div>
            )}
        </header>
    );
}
