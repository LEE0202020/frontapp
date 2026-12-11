"use client";

import { useEffect, useRef } from "react";
import "./main-intro.css";

const STAGE_HEIGHT = 1017;
const VIDEO_CENTER = 546; // 화면 안에서 영상 가운데가 놓이는 위치(px)
const VIDEO_HALF_RATIO = 672 / 1536 / 2; // 영상 너비 대비 높이의 절반 (원본 1536×672)
const VIDEO_MAX_WIDTH = 2100; // 아래 영상의 max-w 와 같아야 합니다
const TOP_GAP = 44; // 헤더와 영상 사이에 남기는 여백(px)
const HEADER_HEIGHT = 80; // 공통 헤더(sticky)의 높이
const SCRUB_DISTANCE = 4200; // 영상 전체를 지나가는 데 필요한 스크롤 거리(px). 클수록 아기가 천천히 움직입니다.
const FOLLOW_SPEED = 0.14; // 영상이 스크롤 위치를 따라가는 부드러움 (클수록 빠르게 따라갑니다)
const END_MARGIN = 0.05; // 영상의 맨 끝으로 이동하면 일부 환경에서 앞 장면이 그려질 수 있어, 끝 직전(초)에서 멈춥니다.
const VIDEO_SRC = "/assets/videos/main-banner.mp4";

// 영상 윗변이 헤더에서 TOP_GAP 만큼 아래에 오도록 고정 위치를 정합니다. 영상 높이는 화면 너비에 비례해 달라집니다.
const STICKY_TOP = `calc(${HEADER_HEIGHT + TOP_GAP}px - ${VIDEO_CENTER}px + min(100vw, ${VIDEO_MAX_WIDTH}px) * ${VIDEO_HALF_RATIO})`;

const headingClass = "absolute top-[328px] left-0 z-10 text-[56px] leading-[75px] font-bold tracking-[-0.065em] whitespace-nowrap text-ink";

// 메인 첫 화면: 서비스 소개 문구와 배너 영상. 화면이 고정된 채 스크롤에 따라 영상 프레임이 앞뒤로 움직입니다.
export default function MainIntroSection() {
    const trackRef = useRef<HTMLElement>(null);
    const stageRef = useRef<HTMLDivElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        const track = trackRef.current;
        const stage = stageRef.current;
        const video = videoRef.current;
        if (!track || !stage || !video) return;
        // 동작 줄이기를 켠 사용자에게는 영상을 움직이지 않습니다.
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        let frame = 0;
        let current = 0; // 지금 보여 주는 영상 시각(초)
        let target = 0; // 스크롤 위치가 가리키는 영상 시각(초)

        // 스크롤 위치(0~1)를 영상 시각으로 바꿉니다. 화면이 고정되는 순간이 0, 풀리는 순간이 1 입니다.
        const readTarget = () => {
            const pinnedAt = parseFloat(getComputedStyle(stage).top) || 0;
            const progress = Math.min(1, Math.max(0, (pinnedAt - track.getBoundingClientRect().top) / SCRUB_DISTANCE));
            target = progress * (Number.isFinite(video.duration) ? Math.max(0, video.duration - END_MARGIN) : 0);
        };

        const step = () => {
            frame = 0;
            const gap = target - current;
            if (Math.abs(gap) < 0.01) {
                current = target;
            } else {
                current += gap * FOLLOW_SPEED;
                frame = requestAnimationFrame(step);
            }
            // 이전 이동이 끝나기 전에 또 이동을 요청하면 끊겨 보이므로 한 번에 하나씩만 보냅니다.
            if (!video.seeking && Math.abs(video.currentTime - current) > 0.001) video.currentTime = current;
        };

        // 장면을 찾는 중에 건너뛴 마지막 이동 요청이 있으면, 이동이 끝난 뒤 다시 맞춰 중간 장면에 멈추지 않게 합니다.
        const onSeeked = () => {
            if (Math.abs(video.currentTime - current) > END_MARGIN) video.currentTime = current;
        };

        const onScroll = () => {
            readTarget();
            if (!frame) frame = requestAnimationFrame(step);
        };

        video.addEventListener("loadedmetadata", onScroll);
        video.addEventListener("seeked", onSeeked);
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        onScroll();
        return () => {
            cancelAnimationFrame(frame);
            video.removeEventListener("loadedmetadata", onScroll);
            video.removeEventListener("seeked", onSeeked);
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
        };
    }, []);

    return (
        // 처음부터 고정 위치에 놓이도록 위로 당겨, 스크롤 전에 위쪽이 비어 보이지 않게 합니다.
        <section ref={trackRef} className="intro-track relative" style={{ height: STAGE_HEIGHT + SCRUB_DISTANCE, marginTop: `calc(${STICKY_TOP} - ${HEADER_HEIGHT}px)` }} aria-label="서비스 소개">
            <div ref={stageRef} className="intro-stage sticky overflow-hidden" style={{ top: STICKY_TOP, height: STAGE_HEIGHT }}>
                {/* 장식 영상입니다. 아주 넓은 화면에서도 높이를 넘지 않도록 너비를 제한합니다. 소리가 없고 재생하지 않으며, 스크롤 위치에 맞춰 프레임만 바뀝니다. */}
                <video
                    ref={videoRef}
                    src={VIDEO_SRC}
                    muted
                    playsInline
                    preload="auto"
                    aria-hidden="true"
                    tabIndex={-1}
                    className="intro-video pointer-events-none absolute top-[546px] left-1/2 h-auto w-full max-w-[2100px] -translate-x-1/2 -translate-y-1/2"
                />
                <div className="relative mx-auto h-full w-330">
                    <h1 id="hero-heading" className={headingClass}>
                        엄마, 아빠와 아기의 건강한 여정,<br />
                        매일의 기록으로 <span className="text-primary">더 안심하게</span>
                    </h1>
                    {/* 서비스 설명 문단. 40주 여정 설명 문단과 같은 글씨(21px·500)를 쓰고, 읽기 편한 진회색으로 표시합니다. */}
                    <p className="absolute top-[512px] left-0 text-[21px] leading-[33px] font-medium tracking-[-0.02em] whitespace-nowrap text-[#5F6B73]">
                        NESTEP은 산모, 보호자, 의료진이 임신 기록, 병원 기록, 증상, 일정까지<br />
                        하나로 연결해 더 안전하고 든든한 임신 관리를 도와드립니다.
                    </p>
                </div>
            </div>
        </section>
    );
}
