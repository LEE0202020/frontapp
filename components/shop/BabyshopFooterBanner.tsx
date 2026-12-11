
import { Gift, Heart, Leaf } from "lucide-react";
import MintBanner from "./MintBanner";

const ITEMS = [
    { icon: Leaf, title: "주차에 맞춰 차근차근", desc: "나에게 필요한 준비부터" },
    { icon: Heart, title: "취향을 담아 차곡차곡", desc: "마음에 드는 아이템은 좋아요로 모아요" },
    { icon: Gift, title: "작은 시작에 다정함을", desc: "소중한 첫 만남을 위한 선물" },
];

export default function BabyshopFooterBanner() {
    return (
        <MintBanner className="grid grid-cols-1 gap-6 py-6 md:grid-cols-3">
            {ITEMS.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex items-center gap-6">
                    <Icon className="size-6 shrink-0 opacity-80" />
                    <div className="tracking-wider">
                        <p className="text-[20px] font-bold">{title}</p>
                        <p className="text-[20px] opacity-80">{desc}</p>
                    </div>
                </div>
            ))}
        </MintBanner>
    );
}
