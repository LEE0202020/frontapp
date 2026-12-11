"use client";

// 배너에 둥둥 떠 있는 아기용품: [그림 파일, 위치·크기, 움직임 시작 시점(초)]
// 이모지 글자는 컴퓨터마다 모양이 달라서 이미지 파일을 씁니다. (Microsoft Fluent Emoji, MIT 라이선스)
const ITEMS = [
    ["baby-bottle", "right-[4%] top-[16%] size-16", 0],
    ["t-shirt", "right-[620px] top-[14%] size-14 max-xl:hidden!", 1.5],
    ["socks", "right-[620px] bottom-[12%] size-13 max-xl:hidden!", 3],
    ["yellow-heart", "right-[5%] bottom-[16%] size-11", 4.5],
    ["white-heart", "left-[42%] top-[44%] size-8", 2.2],
] as const;

export default function Hero() {
    return (
        <section className="relative mb-13">
            {/* 배경: 위로는 상단 메뉴 바로 아래까지, 양옆은 border-image 로 화면 끝까지 채웁니다. (가로 스크롤이 생기지 않습니다) */}
            <div aria-hidden="true" className="absolute inset-x-0 -top-26 bottom-8 [border-image:radial-gradient(circle_at_calc(50%_+_290px)_60%,#FFFDF4_0px,#FFFBEA_160px,#FFF8D6_300px,#FFF5BF_440px,#FFF2A6_580px,#FFEF89_720px,#FFEC6B_900px)_fill_0//0_100vw]" />
            <div className="relative flex items-center justify-between gap-8 px-6 py-8 md:min-h-145 md:px-16">
                <div>
                    <h1 className="font-pretendard text-[52px] font-extrabold leading-[1.25] tracking-wide text-bs-ink">
                        엄마의 오늘과<br />아기의 첫날을 위해
                    </h1>
                    <p className="mt-5 text-[20px] leading-relaxed text-bs-ink/65">
                        설레는 첫 만남, 작은 준비부터 함께해요.<br />매일에 꼭 필요한 아이템을 한곳에 모았어요.
                    </p>
                </div>
                <div className="relative mr-10 hidden shrink-0 items-center justify-center md:flex">
                    {/* 그림 뒤의 은은한 흰 빛 (경계선이 보이지 않게 흐리게) */}
                    <span aria-hidden="true" className="absolute size-110 rounded-full bg-[radial-gradient(closest-side,rgb(255_255_255/0.7),rgb(255_255_255/0.4)_55%,transparent)] scale-125" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/assets/images/shop/hero.png" alt="출산 준비물 바구니와 함께 앉아 있는 임산부" className="relative h-100 w-auto" />
                </div>
                {ITEMS.map(([name, position, delay]) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        key={name}
                        src={`/assets/images/shop/emoji/${name}.png`}
                        alt=""
                        className={`bs-float pointer-events-none absolute hidden select-none drop-shadow-[0_6px_6px_rgb(150_120_0/0.18)] lg:block ${position}`}
                        style={{ animationDelay: `-${delay}s` }}
                    />
                ))}
            </div>
        </section>
    );
}
