"use client";

import { useEffect, useRef, useState } from "react";

// 출산 예정일과 현재 주수를 날짜 선택 휠처럼 돌려 보여 줍니다.
// 숫자가 세로로 연속해서 넘어가다가 점점 느려지며 실제 값에서 멈춥니다. 화면에 처음 보일 때 한 번만 실행합니다.

// 모든 휠은 같은 칸 수를 같은 감속 곡선으로 돌려 모두 아래에서 위로 넘어가게 합니다.
// 한 프레임에 반 칸 넘게 움직이면 눈에는 거꾸로 도는 것처럼 보이므로, 칸 수를 늘릴 때는 재생 시간도 함께 늘려야 합니다.
const ROWS = 12;

const pad = (value: number) => String(value).padStart(2, "0");

// 마지막 값이 target 이 되도록 min~max 를 순환하는 숫자 목록을 만듭니다. (예: 월이면 …12, 1, 2, 3)
const wheelValues = (target: number, count: number, min: number, max: number) => {
    const size = max - min + 1;
    return Array.from({ length: count }, (_, index) => ((((target - min - (count - 1 - index)) % size) + size) % size) + min);
};

// 휠 한 칸. 보이지 않는 최종 숫자가 자리와 글자 기준선을 잡고, 그 위에서 숫자 목록이 한 줄 높이만큼만 보이며 움직입니다.
function Wheel({ values, rolling, duration }: { values: string[]; rolling: boolean; duration: number }) {
    return (
        <span className="relative inline-block">
            {/* 동작 줄이기를 켠 사용자에게는 휠을 숨기고 이 최종 숫자를 그대로 보여 줍니다. */}
            <span className="invisible motion-reduce:visible">{values[values.length - 1]}</span>
            <span className="absolute inset-0 overflow-hidden motion-reduce:hidden">
                <span
                    className="block transition-transform ease-[cubic-bezier(0.33,1,0.68,1)]"
                    style={{ transform: `translateY(calc(${rolling ? 1 - values.length : 0} * 1lh))`, transitionDuration: `${duration}ms` }}>
                    {values.map((value, index) => <span key={index} className="block h-[1lh] text-center">{value}</span>)}
                </span>
            </span>
        </span>
    );
}

// 대상이 화면에 처음 보일 때 휠을 한 번만 돌리기 시작합니다.
function useRollOnView() {
    const ref = useRef<HTMLSpanElement>(null);
    const [rolling, setRolling] = useState(false);

    useEffect(() => {
        const element = ref.current;
        if (!element) return;
        // 글자 전체가 화면에 들어오면 한 번 실행하고 관찰을 끝냅니다.
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            setRolling(true);
            observer.disconnect();
        }, { threshold: 1 });
        observer.observe(element);
        return () => observer.disconnect();
    }, []);

    return { ref, rolling };
}

export default function DueDateWheel({ value }: { value: string }) {
    const { ref, rolling } = useRollOnView();
    const [year, month, day] = value.slice(0, 10).split("-").map(Number);

    return (
        <span ref={ref}>
            {/* 화면 낭독기에는 돌아가는 숫자 대신 실제 예정일만 읽어 줍니다. */}
            <span className="sr-only">{`${year}년 ${pad(month)}월 ${pad(day)}일`}</span>
            {/* 연 → 월 → 일 순서로 멈추도록 시간을 다르게 둡니다. (1.5초, 1.7초, 1.9초) */}
            <span aria-hidden="true">
                <Wheel values={wheelValues(year, ROWS, 1, 9999).map(String)} rolling={rolling} duration={1500} />년{" "}
                <Wheel values={wheelValues(month, ROWS, 1, 12).map(pad)} rolling={rolling} duration={1700} />월{" "}
                <Wheel values={wheelValues(day, ROWS, 1, 31).map(pad)} rolling={rolling} duration={1900} />일
            </span>
        </span>
    );
}

// 현재 임신 주수("40주 0일")를 예정일과 같은 휠로 보여 줍니다.
export function GestationWheel({ weeks, days }: { weeks: number; days: number }) {
    const { ref, rolling } = useRollOnView();

    return (
        <span ref={ref}>
            <span className="sr-only">{`${weeks}주 ${days}일`}</span>
            {/* 주 → 일 순서로 멈춥니다. 예정일이 지나 40주를 넘으면 그 주수까지 돌립니다. */}
            <span aria-hidden="true">
                <Wheel values={wheelValues(weeks, ROWS, 0, Math.max(40, weeks)).map(String)} rolling={rolling} duration={1500} />주{" "}
                <Wheel values={wheelValues(days, ROWS, 0, 6).map(String)} rolling={rolling} duration={1700} />일
            </span>
        </span>
    );
}
