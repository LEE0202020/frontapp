// 백엔드 app/schema/fetus_schema.py, pregnancy_schema.py 와 맞춘 타입입니다.
export type FetusGender = "MALE" | "FEMALE" | "UNKNOWN";

export interface FetusCreateRequestDTO {
    fetus_name: string;
    fetus_gender: FetusGender;
}

export interface PregnancyRegistrationBaselineDTO {
    height_cm?: number;
    prepregnancy_weight_kg?: number;
}

export interface PregnancyCreateRequestDTO {
    baseline?: PregnancyRegistrationBaselineDTO;
    pregnancy_previous_birth: number;
    pregnancy_gestational_weeks: number | null;
    pregnancy_gestational_days: number | null;
    pregnancy_gestational_reference: string;
    pregnancy_due_date: string | null;
    pregnancy_premature_birth: number;
    pregnancy_miscarriage: number;
    fetuses: FetusCreateRequestDTO[];
}

// 수정 요청: 이미 등록된 태아는 id를 함께 보내고, 새로 추가한 태아는 id 없이 보냅니다.
export interface FetusUpdateRequestDTO extends FetusCreateRequestDTO {
    id?: number;
}

// 백엔드 PregnancyUpdateDTO와 맞춘 타입입니다. 임신 상태(pregnancy_status)는 보내지 않습니다.
export interface PregnancyUpdateRequestDTO extends Omit<PregnancyCreateRequestDTO, "fetuses" | "baseline"> {
    fetuses: FetusUpdateRequestDTO[];
}

// 임신 종료 종류: 조산 / 유산 / 만삭 (산모가 직접 선택)
export type PregnancyEndOutcome = "PREMATUREBIRTH" | "ABORTION" | "FULLTERM";

// 임신 종료 요청. 백엔드 POST /pregnancies/{id}/end. 보내는 즉시 임신이 종료됩니다.
export interface PregnancyEndRequestDTO {
    outcome: PregnancyEndOutcome;
    ended_on: string; // YYYY-MM-DD
}

export interface FetusVO {
    id: number;
    fetus_name: string;
    fetus_gender: FetusGender;
    pregnancy_id: number;
}

export interface PregnancyVO {
    id: number;
    pregnancy_previous_birth: number;
    pregnancy_gestational_weeks: number | null;
    pregnancy_gestational_days: number | null;
    pregnancy_created_at: string;
    // 임신 주수(일수)가 바뀐 경우에만 기록됩니다. 한 번도 수정하지 않았다면 null입니다.
    pregnancy_weeks_updated_at: string | null;
    pregnancy_gestational_reference: string;
    pregnancy_due_date: string | null;
    pregnancy_status: string;
    pregnancy_ended_on: string | null;
    // 종료된 임신의 종료 종류. 임신 중에는 null입니다.
    pregnancy_end_outcome: PregnancyEndOutcome | null;
    pregnancy_premature_birth: number;
    pregnancy_miscarriage: number;
    user_id: number;
}

export interface PregnancyCreateResponseDTO {
    pregnancy: PregnancyVO;
    fetuses: FetusVO[];
}

export type PregnancyUpdateResponseDTO = PregnancyCreateResponseDTO;

// 임신 종료 응답: 종료된 임신 정보(상태 BIRTH, 종료일, 종료 종류)와 태아 목록
export type PregnancyEndResponseDTO = PregnancyCreateResponseDTO;
