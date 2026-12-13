"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus } from "lucide-react";
import { getCurrentUserApi } from "@/api/auth/auth.api";
import Pagination from "@/components/common/Pagination";
import {
    myPageRequest,
    MyPageRequestError,
    type MyDashboardData,
    type PregnancySummary,
} from "@/api/user/my-page.api";
import useAuthStore from "@/stores/useAuthStore";
import DoctorConnection, {
    action,
    connectionAction,
    field,
} from "./DoctorConnection";
import MyPosts from "./MyPosts";
import ProfilePhoto from "./ProfilePhoto";
import { formatFullDate } from "@/lib/format";
import { pickDefaultMother, REGISTER_PREGNANCY_HREF } from "@/lib/pregnancy/default-mother";

const card =
    "rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_4px_20px_#0623440a] md:p-8";
const secondary =
    "rounded-full border border-slate-200 px-4 py-2 text-[20px] font-semibold hover:bg-slate-50 disabled:opacity-50";
const title = "mb-5 text-2xl font-extrabold";
const columns =
    "grid gap-8 md:grid-cols-2";
const profileInput =
    "h-9 w-full max-w-64 rounded-lg border border-slate-200 bg-slate-50 px-3 text-right text-[20px] aria-invalid:border-red-600";
type ProfileEditValues = Pick<MyDashboardData["profile"], "user_nickname" | "user_name" | "user_phone">;
const date = (value: string | null) =>
    value ? formatFullDate(value) : "—";
const providerNames: Record<string, string> = {
    KAKAO: "카카오",
    NAVER: "네이버",
    GOOGLE: "구글",
};

function Empty({ children }: { children: ReactNode }) {
    return (
        <div className="grid min-h-36 place-items-center rounded-2xl border border-slate-200 bg-white p-6 text-center text-[20px] font-semibold text-slate-600">
            {children}
        </div>
    );
}

function PregnancyCard({
    record,
    linkedOn,
}: {
    record: PregnancySummary;
    linkedOn?: string | null;
}) {
    const progress = Math.min(
        100,
        Math.round(((record.days ?? 0) / 280) * 100),
    );
    return (
        <div
            className={`min-h-52 rounded-2xl border p-6 ${record.active ? "border-primary bg-teal-50" : "border-slate-200 bg-white"}`}>
            <p className="mb-5 flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-white px-3 py-1 text-[20px] font-bold">
                    {record.active ? "진행 중" : "종료"}
                </span>
                <strong className="text-xl">
                    {record.names.join(", ") || "임신 기록"}
                </strong>
            </p>
            <dl className="space-y-3 text-[20px] [&>div]:flex [&>div]:justify-between [&_dt]:text-slate-600 [&_dd]:font-semibold">
                {record.days !== null && (
                    <div>
                        <dt>현재</dt>
                        <dd>
                            임신 {Math.floor(record.days / 7)}주{" "}
                            {record.days % 7}일
                        </dd>
                    </div>
                )}
                {record.active ? (
                    <div>
                        <dt>출산 예정일</dt>
                        <dd>{date(record.due_date)}</dd>
                    </div>
                ) : (
                    <div>
                        <dt>종료일</dt>
                        <dd>{date(record.ended_on)}</dd>
                    </div>
                )}
                {linkedOn !== undefined ? (
                    <div>
                        <dt>연결일</dt>
                        <dd>{date(linkedOn)}</dd>
                    </div>
                ) : record.active ? (
                    <div>
                        <dt>등록일</dt>
                        <dd>{date(record.created_at)}</dd>
                    </div>
                ) : (
                    <div>
                        <dt>임신 기준일</dt>
                        <dd>{date(record.reference_date)}</dd>
                    </div>
                )}
            </dl>
            {record.days !== null && (
                <div className="mt-4">
                    <div
                        className="h-2 overflow-hidden rounded-full bg-teal-100"
                        role="progressbar"
                        aria-label="임신 진행률"
                        aria-valuenow={progress}>
                        <div
                            className="h-full rounded-full bg-primary"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                    <p className="mt-2 text-[20px] text-teal-800">
                        40주 기준 약 {progress}%
                    </p>
                </div>
            )}
        </div>
    );
}

export default function MyDashboard() {
    const query = useQuery({
        queryKey: ["my-dashboard"],
        queryFn: ({ signal }) =>
            myPageRequest<MyDashboardData>("/users/me/dashboard", { signal }),
        retry: false,
    });
    return (
        <div className="pt-[26px] pb-16 font-pretendard text-[20px] text-[#062344]">
            <header className="mb-12 border-b border-slate-200 pb-8">
                <h1 className="text-[48px] leading-[1.4] font-extrabold tracking-tight">
                    마이페이지
                </h1>
                <p className="mt-3 text-[20px] text-slate-600">
                    회원 정보와 임신 기록을 한곳에서 확인하고 관리할 수 있어요.
                </p>
            </header>
            {query.isPending && (
                <p role="status">마이페이지를 불러오는 중이에요.</p>
            )}
            {query.isError && (
                <div role="alert" className={card}>
                    <p>{query.error.message}</p>
                    <button
                        className={secondary + " mt-3"}
                        onClick={() => void query.refetch()}>
                        다시 시도
                    </button>
                </div>
            )}
            {query.data && <DashboardContent data={query.data} />}
            <Image
                src="/assets/images/banner/nestep_help_banner.png"
                alt="NESTEP 고객센터"
                width={1320}
                height={242}
                className="mt-12 h-auto w-full rounded-3xl"
            />
        </div>
    );
}

function DashboardContent({ data }: { data: MyDashboardData }) {
    const client = useQueryClient();

    useEffect(() => {
        // 첫 진입에서는 대시보드 응답을 받은 뒤에 이동할 영역이 렌더링됩니다.
        const anchor = window.location.hash.slice(1);
        if (anchor) document.getElementById(anchor)?.scrollIntoView();
    }, []);
    const { profile, pregnancies, guardians, linked } = data;
    const ongoing = pregnancies.filter((item) => item.active);
    const past = pregnancies.filter((item) => !item.active);
    const approved = guardians.filter((item) => item.approved);
    const pending = guardians.filter((item) => !item.approved);
    const [history, setHistory] = useState(0);
    const [selectedLink, setSelectedLink] = useState<number>();
    const [editing, setEditing] = useState(false);
    const [code, setCode] = useState("");
    const [copied, setCopied] = useState("");
    const [expanded, setExpanded] = useState<string[]>([]);
    const shown = (key: string) => expanded.includes(key);
    const more = (key: string) =>
        setExpanded((current) =>
            shown(key)
                ? current.filter((item) => item !== key)
                : [...current, key],
        );
    const defaultLink = pickDefaultMother(linked);
    const activeLink =
        linked.find((item) => item.id === selectedLink) ?? defaultLink;
    const pastIndex = Math.min(history, Math.max(0, past.length - 1));
    const reload = () =>
        client.invalidateQueries({ queryKey: ["my-dashboard"] });
    // 대시보드와 공용 헤더가 서로 다른 상태를 쓰므로 저장 후 두 곳에 최신 프로필을 반영합니다.
    const profileEdit = useMutation({
        mutationFn: (values: ProfileEditValues) =>
            myPageRequest("/users/me/dashboard/profile", {
                method: "PATCH",
                body: JSON.stringify(values),
            }).catch((error: unknown) => {
                if (error instanceof MyPageRequestError) throw error;
                throw new Error("서버에 연결하지 못했어요. 연결 상태를 확인한 뒤 다시 저장해 주세요.");
            }),
        onSuccess: async () => {
            await reload();
            setEditing(false);
            const session = useAuthStore.getState();
            const user = await getCurrentUserApi().catch(() => null);
            if (
                user &&
                useAuthStore.getState().sessionVersion ===
                    session.sessionVersion
            )
                session.setSession(user);
        },
    });
    const guardianRequest = useMutation({
        mutationFn: (inviteCode: string) =>
            myPageRequest("/users/me/dashboard/guardians", {
                method: "POST",
                body: JSON.stringify({ code: inviteCode }),
            }),
        onSuccess: () => setCode(""),
    });
    const decision = useMutation({
        mutationFn: ({
            id,
            action,
        }: {
            id: number;
            action: "accept" | "reject" | "remove";
        }) =>
            myPageRequest(`/users/me/dashboard/guardians/${id}`, {
                method: "PATCH",
                body: JSON.stringify({ action }),
            }),
        onSuccess: reload,
    });
    // 카드를 누른 산모가 기본 산모가 됩니다. 연달아 눌러도 마지막 선택이 남도록 순서대로 저장합니다.
    const defaultChoice = useMutation({
        scope: { id: "default-mother" },
        mutationFn:(linkId: number) =>
            myPageRequest(`/users/me/dashboard/linked/${linkId}/default`, {
                method: "PUT",
            }),
        onSuccess: reload,
    });
    const info: {
        label: string;
        value: string;
        edit?: keyof ProfileEditValues;
    }[] = [
        { label: "닉네임", value: profile.user_nickname, edit: "user_nickname" },
        { label: "이름", value: profile.user_name, edit: "user_name" },
        { label: "생년월일", value: date(profile.user_birth) },
        { label: "휴대폰 번호", value: profile.user_phone, edit: "user_phone" },
        { label: "이메일", value: profile.user_email },
        {
            label: "가입 방법",
            value: providerNames[profile.user_provider]
                ? `${providerNames[profile.user_provider]} 계정으로 가입`
                : profile.user_provider,
        },
        { label: "가입일", value: date(profile.user_created_at) },
    ];
    const profileError = profileEdit.error;
    const fieldErrors = profileError instanceof MyPageRequestError ? profileError.fieldErrors : {};
    const nicknameConflict = profileError instanceof MyPageRequestError && profileError.status === 409;
    const showFormError = profileError && !nicknameConflict &&
        !info.some(({ edit }) => edit && fieldErrors[edit]);

    return (
        <div className="space-y-14">
            <div className="grid gap-6 md:grid-cols-[0.8fr_1.36fr]">
                <section className="flex flex-col">
                    <h2 className={title}>회원 프로필</h2>
                    <div
                        className={
                            card +
                            " flex min-h-72 flex-1 flex-col items-center justify-center text-center"
                        }>
                        <ProfilePhoto savedUrl={data.user_profile_image_url} />
                        <strong className="text-3xl">
                            {profile.user_nickname}
                        </strong>
                        <p className="mt-3 text-[20px] text-slate-600">
                            {profile.user_name} · {profile.user_phone}
                        </p>
                        {ongoing[0]?.days != null && (
                            <p className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-[20px]">
                                <span className="whitespace-nowrap rounded-full bg-teal-50 px-4 py-2 font-semibold text-teal-800">
                                    임신 {Math.floor(ongoing[0].days / 7)}주 {ongoing[0].days % 7}일
                                </span>
                                {ongoing[0].due_date_at_40_weeks && (
                                    <span className="text-slate-600">
                                        예정일 <time dateTime={ongoing[0].due_date_at_40_weeks}>
                                            {formatFullDate(ongoing[0].due_date_at_40_weeks)}
                                        </time>
                                    </span>
                                )}
                            </p>
                        )}
                    </div>
                </section>
                <section>
                    <h2 className={title}>내 정보</h2>
                    <form
                        className={card}
                        noValidate
                        onSubmit={(event) => {
                            event.preventDefault();
                            if (!editing || profileEdit.isPending) return;
                            const values = new FormData(event.currentTarget);
                            profileEdit.mutate({
                                user_nickname: String(values.get("user_nickname") ?? ""),
                                user_name: String(values.get("user_name") ?? ""),
                                user_phone: String(values.get("user_phone") ?? ""),
                            });
                        }}>
                        <dl className="divide-y divide-slate-100">
                            {info.map(({ label, value, edit }) => {
                                const error = edit === "user_nickname" && nicknameConflict
                                    ? profileError.message
                                    : edit && fieldErrors[edit];
                                const errorId = `profile-${edit}-error`;
                                return (
                                    <div
                                        key={label}
                                        className="flex min-h-[53px] items-center justify-between gap-4 py-2 text-[20px]">
                                        <dt className="shrink-0 text-slate-600">{label}</dt>
                                        <dd className="min-w-0 flex-1 break-all text-right font-bold">
                                            {editing && edit ? (
                                                <input
                                                    aria-label={label}
                                                    name={edit}
                                                    type={edit === "user_phone" ? "tel" : "text"}
                                                    className={profileInput}
                                                    defaultValue={value}
                                                    required
                                                    readOnly={profileEdit.isPending}
                                                    aria-invalid={Boolean(error)}
                                                    aria-describedby={error ? errorId : undefined}
                                                    onChange={() => { if (profileError) profileEdit.reset(); }}
                                                />
                                            ) : value}
                                            {error && (
                                                <p id={errorId} role="alert" className="mt-1 break-normal font-medium text-red-700">
                                                    {error}
                                                </p>
                                            )}
                                        </dd>
                                    </div>
                                );
                            })}
                        </dl>
                        {editing ? (
                            <div className="mt-3 grid h-13 grid-cols-2 gap-3">
                                <button
                                    type="submit"
                                    className={action}
                                    disabled={profileEdit.isPending}>
                                    저장
                                </button>
                                <button
                                    type="button"
                                    className={secondary}
                                    disabled={profileEdit.isPending}
                                    onClick={() => {
                                        profileEdit.reset();
                                        setEditing(false);
                                    }}>
                                    취소
                                </button>
                            </div>
                        ) : (
                            <button
                                type="button"
                                className="mt-3 flex h-13 w-full items-center justify-center gap-2 rounded-full bg-[#062344] text-[20px] font-bold text-white"
                                onClick={() => setEditing(true)}>
                                <Pencil aria-hidden className="size-4" />
                                회원 정보 수정
                            </button>
                        )}
                        {showFormError && (
                            <p
                                role="alert"
                                className="mt-3 text-[20px] text-red-700">
                                {profileError.message}
                            </p>
                        )}
                    </form>
                </section>
            </div>

            <section>
                <h2 className={title}>나의 임신 기록</h2>
                <div className={card + " " + columns}>
                    <div className="flex min-w-0 flex-col gap-4">
                        <h3 className="flex min-h-10 flex-wrap items-center gap-x-2 text-xl font-bold">
                            현재 임신 진행 중{" "}
                            <span className="text-[20px] text-teal-700">
                                {ongoing.length}
                            </span>
                        </h3>
                        {ongoing.length ? (
                            ongoing.map((item) => (
                                <Link
                                    key={item.id}
                                    href={`/pregnancies/${item.id}`}
                                    className="grid flex-1 rounded-2xl hover:ring-2 hover:ring-primary">
                                    <PregnancyCard record={item} />
                                </Link>
                            ))
                        ) : (
                            <Link
                                href={REGISTER_PREGNANCY_HREF}
                                className="grid min-h-52 flex-1 place-content-center justify-items-center gap-3 rounded-2xl border border-dashed border-primary bg-teal-50/30 font-bold text-teal-800">
                                <Plus className="size-6" />새 임신(아이) 등록
                            </Link>
                        )}
                    </div>
                    <div className="flex min-w-0 flex-col gap-4">
                        <div className="flex min-h-10 items-center justify-between gap-3">
                            <h3 className="text-xl font-bold">
                                지난 임신 기록{" "}
                                <span className="text-[20px] text-slate-600">
                                    {past.length}
                                </span>
                            </h3>
                        </div>
                        {past[pastIndex] ? (
                            <Link
                                href={`/pregnancies/${past[pastIndex].id}`}
                                className="grid flex-1">
                                <PregnancyCard record={past[pastIndex]} />
                            </Link>
                        ) : (
                            <div className="grid min-h-52 flex-1">
                                <Empty>이전 기록이 없어요.</Empty>
                            </div>
                        )}
                        {past.length > 1 && (
                            <Pagination
                                page={pastIndex + 1}
                                totalPages={past.length}
                                onChange={(next) => setHistory(next - 1)}
                            />
                        )}
                    </div>
                </div>
            </section>

            <section
                id="care-team"
                aria-labelledby="my-care-heading"
                className="scroll-mt-24">
                <h2 id="my-care-heading" className={title}>
                    의료진 연결
                </h2>
                <div className={card}>
                    <DoctorConnection pregnancies={ongoing} />
                </div>
            </section>

            <section>
                <h2 className={title}>보호자 관리</h2>
                <div className={card}>
                    <div className={columns}>
                        {[
                            {
                                key: "approved",
                                label: "보호자 전체 보기",
                                items: approved,
                            },
                            {
                                key: "pending",
                                label: "보호자 등록 요청",
                                items: pending,
                            },
                        ].map(({ key, label, items }) => (
                            <div key={key} id={key === "pending" ? "guardian-requests" : undefined}
                                className="scroll-mt-24 space-y-3">
                                <h3 className="text-xl font-bold">
                                    {label}{" "}
                                    <span className="text-[20px] text-teal-700">
                                        {items.length}
                                    </span>
                                </h3>
                                {!items.length && (
                                    <Empty>
                                        {key === "approved"
                                            ? "연결된 보호자가 없어요."
                                            : "새 보호자 요청이 없어요."}
                                    </Empty>
                                )}
                                {items
                                    .slice(0, shown(key) ? undefined : 2)
                                    .map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                                            <div>
                                                <strong>{item.name}</strong>
                                                <p className="text-[20px] text-slate-600">
                                                    {[
                                                        item.names.join(", "),
                                                        item.approved_at &&
                                                            `${date(item.approved_at)} 연결`,
                                                    ]
                                                        .filter(Boolean)
                                                        .join(" · ")}
                                                </p>
                                            </div>
                                            {item.approved ? (
                                                <button
                                                    className={
                                                        secondary +
                                                        " text-red-700"
                                                    }
                                                    disabled={
                                                        decision.isPending
                                                    }
                                                    onClick={() => {
                                                        if (
                                                            window.confirm(
                                                                "이 보호자와 연결을 해제할까요?",
                                                            )
                                                        )
                                                            decision.mutate({
                                                                id: item.id,
                                                                action: "remove",
                                                            });
                                                    }}>
                                                    제거
                                                </button>
                                            ) : (
                                                <div className="flex gap-2">
                                                    <button
                                                        className={secondary}
                                                        disabled={
                                                            decision.isPending
                                                        }
                                                        onClick={() =>
                                                            decision.mutate({
                                                                id: item.id,
                                                                action: "reject",
                                                            })
                                                        }>
                                                        거절
                                                    </button>
                                                    <button
                                                        className={action}
                                                        disabled={
                                                            decision.isPending
                                                        }
                                                        onClick={() =>
                                                            decision.mutate({
                                                                id: item.id,
                                                                action: "accept",
                                                            })
                                                        }>
                                                        수락
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                {items.length > 2 && (
                                    <button
                                        className={secondary + " w-full"}
                                        aria-expanded={shown(key)}
                                        onClick={() => more(key)}>
                                        {shown(key) ? "접기" : "더보기"}
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                    {decision.error && (
                        <p role="alert" className="mt-3 text-[20px] text-red-700">
                            {decision.error.message}
                        </p>
                    )}
                </div>
                <div
                    className={
                        card +
                        " mt-4 flex flex-wrap items-center justify-between gap-4"
                    }>
                    <div>
                        <h3 className="text-xl font-bold">보호자 초대 코드</h3>
                        <p className="mt-1 text-[20px] text-slate-600">
                            이 코드를 받은 보호자가 연결을 요청할 수 있어요.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-4">
                        <code className="rounded-xl border border-dashed border-primary bg-teal-50 px-6 py-3 text-xl font-extrabold tracking-wider">
                            {profile.user_code}
                        </code>
                        <button
                            className={secondary}
                            onClick={async () => {
                                try {
                                    await navigator.clipboard.writeText(
                                        profile.user_code,
                                    );
                                    setCopied("코드를 복사했어요.");
                                } catch {
                                    setCopied(
                                        "복사할 수 없어요. 코드를 직접 선택해 주세요.",
                                    );
                                }
                            }}>
                            코드 복사
                        </button>
                        <span role="status" className="text-[20px]">
                            {copied}
                        </span>
                    </div>
                </div>
            </section>

            <section id="linked-mothers" className="scroll-mt-24">
                <h2 className={title}>내가 보호자인 산모</h2>
                <div className={card + " " + columns}>
                    <div className="space-y-3">
                        <h3 className="text-xl font-bold">
                            연결된 산모{" "}
                            <span className="text-[20px] text-teal-700">
                                {linked.length}건
                            </span>
                        </h3>
                        {!linked.length && <Empty>연결된 산모가 없어요.</Empty>}
                        {linked
                            .slice(0, shown("linked") ? undefined : 2)
                            .map((item) => (
                                <button
                                    key={item.id}
                                    aria-pressed={activeLink?.id === item.id}
                                    onClick={() => {
                                        setSelectedLink(item.id);
                                        defaultChoice.mutate(item.id);
                                    }}
                                    className="flex w-full justify-between rounded-2xl border border-slate-200 bg-white p-4 text-left aria-pressed:border-primary aria-pressed:bg-teal-50">
                                    <span>
                                        <strong>{item.name}</strong>
                                        <span className="block text-[20px] text-slate-600">
                                            {item.pregnancy.names.join(", ")}
                                        </span>
                                    </span>
                                    <span className="text-[20px] text-teal-800">
                                        {activeLink?.id === item.id
                                            ? "보는 중"
                                            : "기록 보기"}
                                    </span>
                                </button>
                            ))}
                        {defaultChoice.error && (
                            <p role="alert" className="text-[20px] text-red-700">
                                {defaultChoice.error.message}
                            </p>
                        )}
                        {linked.length > 2 && (
                            <button
                                className={secondary}
                                aria-expanded={shown("linked")}
                                onClick={() => more("linked")}>
                                {shown("linked") ? "접기" : "더보기"}
                            </button>
                        )}
                    </div>
                    <div className="space-y-3">
                        <h3 className="text-xl font-bold">
                            {activeLink
                                ? `${activeLink.name}님의 임신 기록`
                                : "산모의 임신 기록"}{" "}
                            <span className="text-[20px] text-teal-800">
                                열람 전용
                            </span>
                        </h3>
                        {activeLink ? (
                            <Link
                                href={`/pregnancies/${activeLink.pregnancy.id}`}
                                aria-label={`${activeLink.name}님의 임신 기록 보기`}
                                className="block rounded-2xl hover:ring-2 hover:ring-primary">
                                <PregnancyCard
                                    record={activeLink.pregnancy}
                                    linkedOn={activeLink.approved_at}
                                />
                            </Link>
                        ) : (
                            <Empty>볼 수 있는 임신 기록이 없어요.</Empty>
                        )}
                    </div>
                </div>
                <form
                    className={
                        card +
                        " mt-4 flex flex-wrap items-center justify-between gap-4"
                    }
                    onSubmit={(event) => {
                        event.preventDefault();
                        guardianRequest.mutate(code.trim());
                    }}>
                    <div>
                        <label
                            htmlFor="mother-code"
                            className="text-xl font-bold">
                            산모 코드 입력
                        </label>
                        <p className="mt-1 text-[20px] text-slate-600">
                            산모에게 받은 초대 코드를 입력해 주세요.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <input
                            id="mother-code"
                            className={field + " md:w-72"}
                            placeholder="산모 초대 코드"
                            value={code}
                            maxLength={20}
                            onChange={(event) => {
                                setCode(event.target.value.toUpperCase());
                                guardianRequest.reset();
                            }}
                        />
                        <button
                            className={connectionAction}
                            disabled={
                                !code.trim() || guardianRequest.isPending
                            }>
                            연결 요청 보내기
                        </button>
                    </div>
                    {guardianRequest.error && (
                        <p role="alert" className="w-full text-[20px] text-red-700">
                            {guardianRequest.error.message}
                        </p>
                    )}
                    {guardianRequest.isSuccess && (
                        <p
                            role="status"
                            className="w-full text-[20px] text-teal-700">
                            산모에게 보호자 연결 요청을 보냈어요.
                        </p>
                    )}
                </form>
            </section>

            <section
                id="my-posts"
                aria-labelledby="my-posts-heading"
                className="scroll-mt-24">
                <h2 id="my-posts-heading" className={title}>
                    내가 쓴 글
                </h2>
                <div className={card}>
                    <MyPosts />
                </div>
            </section>
        </div>
    );
}
