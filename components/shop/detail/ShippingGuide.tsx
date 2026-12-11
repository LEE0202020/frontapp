import { GuideNotice, GuideSteps, GuideTable } from "./GuideBlocks";
import SectionTitle from "./SectionTitle";

export default function ShippingGuide() {
    return (
        <div className="px-3">
            <SectionTitle eyebrow="DELIVERY" title="배송 안내" desc="주문부터 도착까지, 배송에 필요한 정보를 확인해 주세요." />

            <h3 className="mb-5 text-xl font-bold tracking-tight text-bs-ink">배송 진행 과정</h3>
            <GuideSteps steps={[["주문 확인", "결제와 주문 내역 확인"], ["상품 준비", "포장 및 출고 준비"], ["배송 시작", "운송장으로 위치 확인"], ["배송 완료", "포근함이 도착했어요"]]} />

            <div className="mt-14">
                <GuideTable title="배송 기본 정보" rows={[
                    ["배송 방법", "택배 배송"],
                    ["배송 지역", "전국 배송 (일부 도서산간 지역은 제한될 수 있습니다.)"],
                    ["배송비", "무료배송"],
                    ["추가 배송비", "제주·도서산간 지역은 추가 배송비가 발생할 수 있습니다."],
                    ["출고 안내", "평일 오후 2시 이전 결제 완료 시 당일 출고됩니다."],
                    ["배송 기간", "결제 완료 후 영업일 기준 2~5일 이내에 받아보실 수 있습니다."],
                ]} />
            </div>

            <div className="mt-8">
                <GuideNotice title="배송 전 꼭 확인해 주세요" lines={["배송지 변경은 출고 전까지만 가능하니, 상품 문의를 통해 미리 요청해 주세요.", "주말·공휴일, 주문량 증가나 택배사 사정에 따라 배송이 조금 늦어질 수 있어요."]} />
            </div>
        </div>
    );
}
