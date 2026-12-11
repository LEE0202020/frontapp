"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { endPregnancyApi } from "@/api/pregnancies/pregnancy.api";
import type { PregnancyEndOutcome } from "@/types/pregnancy/pregnancy.type";
import EndPregnancy from "./EndPregnancy";

// 산모 홈의 임신 종료. 종료 종류와 종료일을 보내면 서버가 바로 임신을 종료(BIRTH)하므로 승인 절차가 없습니다.
// 종료되면 임신 홈을 포함한 캐시를 다시 불러와 종료된 임신 화면으로 바뀝니다.
export default function HomeEndRequest({ pregnancyId, startDate }: { pregnancyId: number; startDate: string }) {
    const queryClient = useQueryClient();
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const handleEnd = async (outcome: PregnancyEndOutcome, endedOn: string) => {
        if (submitting) return;
        setSubmitting(true);
        setError("");
        try {
            await endPregnancyApi(pregnancyId, { outcome, ended_on: endedOn });
            await queryClient.invalidateQueries();
        } catch (e) {
            setError(e instanceof Error ? e.message : "임신 종료에 실패했습니다.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section className="mt-10 border-t border-[#E9ECF1] pt-7.5" aria-label="임신 종료">
            <EndPregnancy startDate={startDate} submitting={submitting} error={error} onEnd={handleEnd} onClearError={() => setError("")} />
        </section>
    );
}
