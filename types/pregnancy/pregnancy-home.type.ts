import type { FetusVO, PregnancyEndOutcome } from "./pregnancy.type";

export interface PregnancyHomeSchedule {
    id: number;
    source: "calendar" | "reservation";
    title: string;
    scheduled_at: string;
    place: string | null;
    gestational_weeks: number;
}

export interface PregnancyHomeDTO {
    pregnancy_id: number;
    pregnancy_status: string;
    as_of_date: string;
    gestational_weeks: number;
    gestational_days: number;
    due_date: string;
    ended_on?: string | null; // 종료된 임신의 종료일
    end_outcome?: PregnancyEndOutcome | null; // 종료된 임신의 종료 종류
    last_schedule_date?: string | null; // 종료된 임신에서 마지막 일정이 있던 날짜
    fetuses: FetusVO[];
    counts: {
        symptom_records: number;
        prenatal_records: number;
        photos: number | null;
        month_schedules: number;
    };
    upcoming_schedules: PregnancyHomeSchedule[];
}
