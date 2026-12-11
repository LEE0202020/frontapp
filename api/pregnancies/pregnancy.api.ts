import type { ApiResponseDTO } from "@/types/common/common.type";
import type {
    PregnancyCreateRequestDTO,
    PregnancyCreateResponseDTO,
    PregnancyEndRequestDTO,
    PregnancyEndResponseDTO,
    PregnancyUpdateRequestDTO,
    PregnancyUpdateResponseDTO,
    PregnancyVO,
} from "@/types/pregnancy/pregnancy.type";

// 로그인한 사용자의 현재 임신 정보를 조회합니다. 등록된 임신 정보가 없으면 data가 null입니다.
export const getCurrentPregnancyApi = async (): Promise<ApiResponseDTO<PregnancyVO | null>> => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/pregnancies/current`, {
        method: "GET",
        credentials: "include",
    });

    if (!response.ok) {
        throw new Error("임신 정보를 불러오지 못했습니다.");
    }

    return response.json();
};

// 임신 정보 + 태아 정보를 한 번에 등록합니다. user_id는 서버가 토큰에서 읽습니다.
export const createPregnancyApi = async (
    dto: PregnancyCreateRequestDTO,
): Promise<ApiResponseDTO<PregnancyCreateResponseDTO>> => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/pregnancies`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(dto),
    });

    if (!response.ok) {
        // 409(이미 등록됨) 등 HTTPException의 detail을 그대로 보여줍니다. 422는 detail이 배열입니다.
        const error = await response.json().catch(() => null);
        throw new Error(typeof error?.detail === "string" ? error.detail : "임신 정보 등록에 실패했습니다.");
    }

    return response.json();
};

// 임신 정보 + 태아 정보를 한 번에 수정합니다.
// 백엔드 PUT /pregnancies/{id}. 본인 임신만 수정할 수 있고, 목록에 없는 기존 태아는 삭제됩니다(기록이 있는 태아는 409).
export const updatePregnancyApi = async (
    pregnancyId: number | string,
    dto: PregnancyUpdateRequestDTO,
): Promise<ApiResponseDTO<PregnancyUpdateResponseDTO>> => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/pregnancies/${encodeURIComponent(String(pregnancyId))}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(dto),
    });

    if (!response.ok) {
        const error = await response.json().catch(() => null);
        throw new Error(typeof error?.detail === "string" ? error.detail : "임신 정보 수정에 실패했습니다.");
    }

    return response.json();
};

// 임신을 종료합니다. 백엔드 POST /pregnancies/{id}/end. 종료 종류와 종료일을 보내면 바로 종료되고, 되돌릴 수 없습니다.
export const endPregnancyApi = async (
    pregnancyId: number | string,
    dto: PregnancyEndRequestDTO,
): Promise<ApiResponseDTO<PregnancyEndResponseDTO>> => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/pregnancies/${encodeURIComponent(String(pregnancyId))}/end`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(dto),
    });

    if (!response.ok) {
        // 400(종료일 오류), 409(이미 종료됨) 등 HTTPException의 detail을 그대로 보여줍니다.
        const error = await response.json().catch(() => null);
        throw new Error(typeof error?.detail === "string" ? error.detail : "임신 종료에 실패했습니다.");
    }

    return response.json();
};
