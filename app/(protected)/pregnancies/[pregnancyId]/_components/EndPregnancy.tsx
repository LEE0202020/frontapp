"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import CalendarPopup from "@/components/common/CalendarPopup";
import { formatFullDate } from "@/lib/format";
import type { PregnancyEndOutcome } from "@/types/pregnancy/pregnancy.type";
import ModalFrame from "../calendars/_components/ModalFrame";

// 만삭은 임신 37주 0일부터 선택할 수 있습니다. (서버도 같은 기준으로 막습니다)
const FULLTERM_DAYS = 37 * 7;
const DAY_MS = 24 * 60 * 60 * 1000;

const OUTCOMES: { value: PregnancyEndOutcome; label: string; description: string }[] = [
    { value: "FULLTERM", label: "만삭 출산", description: "37주 이후에 출산했어요" },
    { value: "PREMATUREBIRTH", label: "조산", description: "37주 이전에 출산했어요" },
    { value: "ABORTION", label: "유산", description: "임신이 중단되었어요" },
];

interface EndPregnancyProps {
    // 임신 0일째 날짜(YYYY-MM-DD). 종료일 기준 주수 계산과 달력의 첫 날짜로 씁니다.
    startDate: string;
    submitting: boolean;
    error: string;
    onEnd: (outcome: PregnancyEndOutcome, endedOn: string) => void;
    onClearError: () => void;
}

// 오늘 날짜(YYYY-MM-DD, 한국 시간). 종료일은 오늘 이후로 입력할 수 없습니다.
function todayKst() {
    return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" }).format(new Date());
}

// "YYYY-MM-DD" ↔ 달력에서 쓰는 Date(현지 자정)
function toDate(key: string) {
    const [y, m, d] = key.split("-").map(Number);
    return new Date(y, m - 1, d);
}
function toKey(date: Date) {
    const pad = (value: number) => String(value).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// 임신 종료. 종료 종류와 종료일을 고른 뒤 확인 창에서 한 번 더 확인하면 바로 종료되며 되돌릴 수 없습니다.
export default function EndPregnancy({ startDate, submitting, error, onEnd, onClearError }: EndPregnancyProps) {
    const [selected, setSelected] = useState<PregnancyEndOutcome | null>(null);
    const [endedOn, setEndedOn] = useState(todayKst);
    const [calOpen, setCalOpen] = useState(false);
    const [confirming, setConfirming] = useState(false);
    const dateWrapRef = useRef<HTMLDivElement>(null);

    // 달력 바깥을 클릭하거나 바깥 요소로 포커스가 이동하면 닫습니다.
    useEffect(() => {
        if (!calOpen) return;
        const closeIfOutside = (e: Event) => {
            if (!dateWrapRef.current?.contains(e.target as Node)) setCalOpen(false);
        };
        document.addEventListener("pointerdown", closeIfOutside);
        document.addEventListener("focusin", closeIfOutside);
        return () => {
            document.removeEventListener("pointerdown", closeIfOutside);
            document.removeEventListener("focusin", closeIfOutside);
        };
    }, [calOpen]);

    // 주수는 오늘이 아니라 종료일 기준입니다. 지난 날짜로 종료할 때도 그날의 주수로 판단합니다.
    const elapsedDays = Math.round((Date.parse(endedOn) - Date.parse(startDate)) / DAY_MS);
    const fullTermDisabled = elapsedDays < FULLTERM_DAYS;
    const outcome = selected === "FULLTERM" && fullTermDisabled ? null : selected;
    const label = OUTCOMES.find((item) => item.value === outcome)?.label;

    const closeConfirm = useCallback(() => {
        // 종료 요청을 보내는 동안에는 창을 닫지 않습니다.
        if (!submitting) setConfirming(false);
    }, [submitting]);

    return (
        <>
            <div className="mb-4 text-[20px] font-semibold">
                임신 종료 <span className="ml-1 text-[20px] font-normal text-mute-light">(선택)</span>
            </div>

            <fieldset className="m-0 border-0 p-0" disabled={submitting}>
                <legend className="sr-only">임신 종료 사유</legend>
                <div className="flex flex-wrap gap-3">
                    {OUTCOMES.map((item) => {
                        const disabled = item.value === "FULLTERM" && fullTermDisabled;
                        return (
                            <label
                                key={item.value}
                                className={`box-border flex w-60 flex-col rounded-xl border px-4 py-3 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary ${
                                    disabled ? "cursor-not-allowed opacity-40" : "cursor-pointer"
                                } ${outcome === item.value ? "border-primary bg-brand-subtle" : "border-line bg-surface"}`}>
                                <input
                                    type="radio"
                                    name="pregnancy-end-outcome"
                                    value={item.value}
                                    checked={outcome === item.value}
                                    disabled={disabled}
                                    onChange={() => setSelected(item.value)}
                                    className="sr-only"
                                />
                                <span className="text-[20px] font-bold">{item.label}</span>
                                <span className="text-[20px] text-mute-light">{item.description}</span>
                            </label>
                        );
                    })}
                </div>
                {fullTermDisabled && (
                    <p className="mt-3 text-[20px] text-mute-light">종료일이 임신 37주 이전이면 만삭 출산을 선택할 수 없어요.</p>
                )}

                {/* 종료일 (직접 입력 불가, 달력에서만 선택) */}
                <div className="mt-5 flex items-center gap-3 text-[20px]">
                    <label htmlFor="pregnancyEndedOn" className="font-semibold">종료일</label>
                    <div ref={dateWrapRef} className="relative w-80">
                        <input
                            id="pregnancyEndedOn"
                            type="text"
                            readOnly
                            autoComplete="off"
                            value={endedOn.replaceAll("-", ".")}
                            onClick={() => setCalOpen((prev) => !prev)}
                            className="box-border h-15 w-full cursor-pointer rounded-xl border border-line bg-surface px-5 pr-14 text-[20px] outline-none focus:border-primary"
                        />
                        <button
                            type="button"
                            aria-label="달력에서 종료일 선택"
                            aria-expanded={calOpen}
                            onClick={() => setCalOpen((prev) => !prev)}
                            className={`absolute top-1/2 right-4 -translate-y-1/2 cursor-pointer hover:text-ink ${calOpen ? "text-primary" : "text-mute"}`}>
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <rect x="3" y="5" width="18" height="16" rx="3" />
                                <path d="M3 10h18M8 3v4M16 3v4" />
                            </svg>
                        </button>
                        {calOpen && (
                            <div className="absolute top-17 right-0 z-10">
                                <CalendarPopup
                                    selected={toDate(endedOn)}
                                    minDate={toDate(startDate)}
                                    maxDate={toDate(todayKst())}
                                    onSelect={(date) => {
                                        setEndedOn(toKey(date));
                                        setCalOpen(false);
                                    }}
                                />
                            </div>
                        )}
                    </div>
                </div>
            </fieldset>

            <button
                type="button"
                onClick={() => {
                    onClearError();
                    setConfirming(true);
                }}
                disabled={submitting || outcome === null}
                className="mt-5 box-border h-13 w-28 rounded-xl border border-destructive bg-surface text-[20px] font-semibold text-destructive disabled:opacity-30">
                임신 종료
            </button>
            <p className="mt-4 text-[20px] text-mute-light">출산·유산 등으로 임신이 종료되었나요?</p>

            {confirming && outcome && (
                <ModalFrame label="임신 종료 확인" onClose={closeConfirm}>
                    <h2 className="text-2xl font-bold">정말 종료하시겠습니까?</h2>
                    <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 rounded-xl bg-surface-alt px-5 py-4 text-[20px]">
                        <dt className="text-mute">종료 사유</dt>
                        <dd className="m-0 font-bold">{label}</dd>
                        <dt className="text-mute">종료일</dt>
                        <dd className="m-0 font-bold">{formatFullDate(endedOn)}</dd>
                    </dl>
                    <p className="mt-4 text-[20px] text-mute">종료하면 되돌릴 수 없어요.</p>
                    {error && (
                        <p role="alert" className="mt-3 text-[20px] text-destructive">
                            {error}
                        </p>
                    )}
                    <div className="mt-6 flex gap-3">
                        <button
                            type="button"
                            onClick={closeConfirm}
                            disabled={submitting}
                            className="box-border h-13 flex-1 rounded-xl border border-line bg-surface text-[20px] font-semibold disabled:opacity-50">
                            취소
                        </button>
                        <button
                            type="button"
                            onClick={() => onEnd(outcome, endedOn)}
                            disabled={submitting}
                            className="box-border h-13 flex-1 rounded-xl border border-destructive bg-destructive text-[20px] font-semibold text-white disabled:opacity-50">
                            {submitting ? "처리 중..." : "종료하기"}
                        </button>
                    </div>
                </ModalFrame>
            )}
        </>
    );
}
