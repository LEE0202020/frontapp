"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, ChevronRight } from "lucide-react";
import { getPregnancyHomeApi, PregnancyHomeError } from "@/api/pregnancies/pregnancy-home.api";
import useGuardianView from "@/hooks/pregnancy/useGuardianView";
import useAuthStore from "@/stores/useAuthStore";
import type { PregnancyHomeDTO } from "@/types/pregnancy/pregnancy-home.type";
import HomeEndRequest from "./HomeEndRequest";
import { CareTeam } from "./HomePreview";
import { kstDateKey } from "@/lib/calender";
import { formatFullDate } from "@/lib/format";

const actionClass = "inline-flex h-12.5 items-center justify-center rounded-full px-6 text-[20px] font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary";

function scheduleDate(value: string) {
    const date = new Date(value);
    const parts = new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", month: "2-digit", day: "2-digit", weekday: "short" }).formatToParts(date);
    const pick = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "";
    return `${pick("month")}월 ${pick("day")}일 (${pick("weekday")})`;
}

function HomeContent({ data }: { data: PregnancyHomeDTO }) {
    const [selectedFetusId, setSelectedFetusId] = useState<number | null>(null);
    const [selectedScheduleKey, setSelectedScheduleKey] = useState<string | null>(null);
    const { readOnly, canWrite } = useGuardianView();
    const base = `/pregnancies/${data.pregnancy_id}`;
    const fetus = data.fetuses.find((item) => item.id === selectedFetusId) ?? data.fetuses[0];
    const name = fetus?.fetus_name ?? "우리 아이";
    const weeks = `${data.gestational_weeks}주 ${data.gestational_days}일`;
    // 임신 0일째 날짜: 기준일에서 임신 일수를 뺀 날짜입니다.
    const startDate = new Date(Date.parse(data.as_of_date) - (data.gestational_weeks * 7 + data.gestational_days) * 86_400_000).toISOString().slice(0, 10);
    const progress = Math.min(100, Math.max(0, ((data.gestational_weeks * 7 + data.gestational_days) / 280) * 100));
    const schedule = data.upcoming_schedules.find((item) => `${item.source}-${item.id}` === selectedScheduleKey) ?? data.upcoming_schedules[0];
    const stats = [
        { label: "증상일지", value: data.counts.symptom_records, href: `${base}/symptoms` },
        { label: "병원 기록", value: data.counts.prenatal_records, href: `${base}/records` },
        { label: "이달 일정", value: data.counts.month_schedules, href: `${base}/calendars` },
    ];

    return (
        <div className="grid grid-cols-12 items-stretch gap-6">
            <div className="col-span-12 rounded-feed-lg border border-line bg-surface px-8.5 py-9">
                <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)] lg:gap-10">
                    <div className="min-w-0">
                        <h1 className="text-[40px] leading-[1.4] font-extrabold">{readOnly ? "아이 프로필" : "우리 아이 프로필"}</h1>
                        {data.fetuses.length > 1 && (
                            <div className="mt-4 flex flex-wrap gap-2" aria-label="아이 선택">
                                {data.fetuses.map((item) => <button type="button" key={item.id} aria-pressed={item.id === fetus?.id} onClick={() => setSelectedFetusId(item.id)} className={`rounded-full px-3 py-1.5 text-[20px] ${item.id === fetus?.id ? "bg-primary text-white" : "bg-[#F5F7F9]"}`}>{item.fetus_name}</button>)}
                            </div>
                        )}
                        <div className="mt-16 flex items-center gap-6">
                            <div className="flex h-20 w-32 shrink-0 items-center justify-center">
                                <Image src="/assets/images/image/my/baby-image.png" alt="아기 기본 프로필" width={90} height={90} className="size-20 object-contain" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <h2 className="break-words text-2xl font-bold">{name}</h2>
                                <div className="mt-4 flex flex-wrap items-center gap-2 text-[20px]">
                                    <span className="rounded-full bg-[#E3FAF5] px-2.5 py-1 font-semibold text-[#00B99C]">{weeks}</span>
                                    <span className="text-[#7A8194]">예정일 {formatFullDate(data.due_date)}</span>
                                </div>
                            </div>
                            {canWrite && (data.pregnancy_status === "PREBIRTH"
                                ? <Link href={`${base}/update`} className="shrink-0 rounded-full bg-primary px-4 py-2 text-[20px] font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">수정</Link>
                                : <button type="button" disabled title="종료된 임신 정보는 수정할 수 없어요." className="shrink-0 cursor-not-allowed rounded-full bg-[#E9ECF1] px-4 py-2 text-[20px] font-medium text-[#A4AAB8]">수정</button>)}
                        </div>
                        <div className="mt-16 grid grid-cols-3 divide-x divide-[#D3F1EB]">
                            {stats.map(({ label, value, href }) => <Link key={label} href={href} className="text-center focus-visible:outline-2 focus-visible:outline-primary">
                                <span className="block text-2xl font-semibold leading-7">{value.toLocaleString("ko-KR")}</span>
                                <span className="mt-3 block text-[20px] text-[#7A8194]">{label}</span>
                            </Link>)}
                        </div>
                    </div>
                    <section className="flex min-w-0 flex-col lg:border-l lg:border-[#E9ECF1] lg:pl-10" aria-label="우리의 40주 여정">
                        <p className="text-[20px] text-[#7A8194]">지금 {name}{/[가-힣]$/.test(name) && (name.charCodeAt(name.length - 1) - 44032) % 28 !== 0 ? "은" : "는"}</p>
                        <p className="mt-3 text-[28px] font-bold">{weeks} 이에요</p>
                        {data.pregnancy_status !== "PREBIRTH" && <p className="mt-2 text-[20px] text-[#7A8194]">종료일 기준 기록</p>}
                        <div className="mt-15 px-1">
                            <div className="relative mb-7 h-12">
                                <span className="absolute top-0 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#09274D] px-4 py-2 text-[20px] font-semibold text-white" style={{ left: `${Math.min(87, Math.max(13, progress))}%` }}>{weeks}</span>
                            </div>
                            <div role="progressbar" aria-label="40주 임신 여정" aria-valuemin={0} aria-valuemax={40} aria-valuenow={Math.min(40, data.gestational_weeks + data.gestational_days / 7)} aria-valuetext={weeks} className="relative h-2 rounded-full bg-[#F2F3F4]">
                                <div className="h-full rounded-full bg-primary" style={{ width: `${progress}%` }} />
                                <span className="absolute top-1/2 size-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-5 border-primary bg-white" style={{ left: `${progress}%` }} />
                            </div>
                            <div className="mt-5 flex justify-between text-[20px] text-[#929292]">{[1, 10, 20, 30, 40].map((week) => <span key={week}>{week}주</span>)}</div>
                        </div>
                        <Link href="/pregnancy-guide" className="mt-auto flex min-h-12 items-center justify-center gap-4 pt-16 pb-14 text-[20px] font-semibold text-primary focus-visible:outline-2 focus-visible:outline-primary">주차별 가이드 보기 <ChevronRight size={20} aria-hidden="true" /></Link>
                    </section>
                </div>
                <section className="mt-10 border-t border-[#E9ECF1] pt-7.5" aria-labelledby="schedule-heading">
                    <div className="flex items-center justify-between"><h2 id="schedule-heading" className="text-[26px] font-bold">다가오는 일정</h2><Link href={`${base}/calendars`} className="text-[20px] text-[#00B99C]">전체 보기</Link></div>
                    {data.upcoming_schedules.length > 1 && <div className="mt-4 flex flex-wrap gap-2" aria-label="다가오는 일정 선택">{data.upcoming_schedules.map((item) => <button key={`${item.source}-${item.id}`} type="button" onClick={() => setSelectedScheduleKey(`${item.source}-${item.id}`)} aria-pressed={item === schedule} className={`rounded-full px-3 py-1.5 text-[20px] ${item === schedule ? "bg-[#E3FAF5] text-[#00A98F]" : "bg-[#F7F8FA] text-[#7A8194]"}`}>{scheduleDate(item.scheduled_at)} {item.title}</button>)}</div>}
                    {schedule ? (
                        <div className="mt-12 flex flex-wrap items-center gap-8">
                            <span className="flex size-25 shrink-0 items-center justify-center rounded-full bg-[#E3FAF5]"><CalendarDays size={44} strokeWidth={1.8} className="text-primary" aria-hidden="true" /></span>
                            <div className="min-w-0 flex-1"><h3 className="break-words text-[28px] font-bold">{schedule.title}</h3><p className="mt-4 text-[20px] text-[#7A8194]">이달의 일정 {data.counts.month_schedules}건</p><p className="mt-4 text-[20px] font-semibold">임신 {schedule.gestational_weeks}주차</p></div>
                            <div className="min-w-56 border-l border-[#E9ECF1] pl-10"><p className="text-[20px] text-[#7A8194]">예정일</p><p className="mt-3 text-[28px] font-bold text-primary">{scheduleDate(schedule.scheduled_at)}</p>{schedule.place && <p className="mt-2 max-w-72 break-words text-[20px] text-[#7A8194]">{schedule.place}</p>}</div>
                            <Link href={`${base}/calendars?date=${kstDateKey(schedule.scheduled_at)}`} className={`${actionClass} bg-primary text-white`}>일정 확인</Link>
                        </div>
                    ) : (
                        <div className="mt-9 flex min-h-36 items-center gap-8 rounded-2xl bg-[#FAFCFC] px-8">
                            <CalendarDays size={44} className="shrink-0 text-primary" aria-hidden="true" /><div><p className="text-xl font-semibold">다가오는 일정이 없어요</p><p className="mt-2 text-[20px] text-[#7A8194]">등록된 일정은 이곳에서 확인할 수 있어요.</p></div><Link href={`${base}/calendars`} className={`${actionClass} ml-auto shrink-0 bg-primary text-white`}>캘린더 보기</Link>
                        </div>
                    )}
                    {canWrite && data.pregnancy_status === "PREBIRTH" && <CareTeam pregnancyId={data.pregnancy_id} />}
                </section>
                {canWrite && data.pregnancy_status === "PREBIRTH" && <HomeEndRequest pregnancyId={data.pregnancy_id} startDate={startDate} />}
            </div>
        </div>
    );
}

export default function PregnancyHome({ pregnancyId }: { pregnancyId: string }) {
    const userId = useAuthStore((state) => state.user?.id);
    const sessionVersion = useAuthStore((state) => state.sessionVersion);
    const query = useQuery({
        queryKey: ["pregnancy-home", sessionVersion, userId, pregnancyId],
        queryFn: ({ signal }) => getPregnancyHomeApi(pregnancyId, signal),
        enabled: (userId !== undefined || sessionVersion === 0) && /^\d+$/.test(pregnancyId) && Number(pregnancyId) > 0,
        staleTime: 0, retry: false,
    });
    const invalidId = !/^\d+$/.test(pregnancyId) || Number(pregnancyId) <= 0;
    if (userId === undefined && sessionVersion > 0) {
        return <section className="rounded-3xl border border-[#E9ECF1] p-12 text-center text-[#09274D]"><h1 className="text-xl font-bold">로그인이 필요해요</h1><Link href={`/login?redirect=${encodeURIComponent(`/pregnancies/${pregnancyId}`)}`} className={`${actionClass} mt-6 bg-primary text-white`}>로그인</Link></section>;
    }
    if (invalidId || query.isError) {
        const status = query.error instanceof PregnancyHomeError ? query.error.status : null;
        return <section className="rounded-3xl border border-[#E9ECF1] p-12 text-center text-[#09274D]" role="alert"><h1 className="text-xl font-bold">{invalidId || status === 404 ? "임신 정보를 찾을 수 없어요" : status === 401 ? "로그인이 필요해요" : "임신 정보를 불러오지 못했어요"}</h1><p className="mt-3 text-[20px] text-[#7A8194]">{status === 401 ? "다시 로그인한 뒤 확인해 주세요." : "등록된 임신 정보를 확인해 주세요."}</p><div className="mt-6 flex justify-center gap-4"><Link href={status === 401 ? `/login?redirect=${encodeURIComponent(`/pregnancies/${pregnancyId}`)}` : "/my"} className={`${actionClass} bg-primary text-white`}>{status === 401 ? "로그인" : "마이페이지"}</Link>{!invalidId && status !== 401 && status !== 404 && <button type="button" onClick={() => query.refetch()} className={`${actionClass} border border-[#E9ECF1]`}>다시 시도</button>}</div></section>;
    }
    if (!query.data) return <div className="grid grid-cols-12 gap-6" role="status" aria-label="임신 정보를 불러오는 중"><div className="col-span-12 h-218 rounded-feed-lg bg-[#F6F9F9] motion-safe:animate-pulse" /><span className="sr-only">임신 정보를 불러오고 있어요.</span></div>;
    return <div className="font-pretendard text-[20px] text-[#09274D]"><HomeContent key={query.data.pregnancy_id} data={query.data} /></div>;
}
