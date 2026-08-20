/**
 * 잘 알려진 동네/역/랜드마크 이름 → 상위 행정구역(시/도, 시/군/구) 매핑 테이블.
 *
 * `sidoCode`/`sigunguCode`는 반드시 `src/data/regions.json`에 실제로 존재하는
 * code 값과 일치해야 합니다. 지리적으로 확실한 것만 등록했고,
 * 행정구역 경계가 애매하거나 여러 구에 걸쳐 있는 지명(예: 동대문, 사당)은
 * 잘못된 매핑을 피하기 위해 일부러 넣지 않았습니다.
 */
export type NeighborhoodMapping = {
  /** src/data/regions.json 의 시/도 code */
  sidoCode: string;
  /** src/data/regions.json 의 시/군/구 code */
  sigunguCode: string;
  /** 참고용 표시 이름 (디버깅/툴팁 등에 사용 가능) */
  sidoName: string;
  sigunguName: string;
};

export const NEIGHBORHOODS: Record<string, NeighborhoodMapping> = {
  // 서울특별시
  잠실: { sidoCode: "11", sigunguCode: "11-24", sidoName: "서울특별시", sigunguName: "송파구" },
  강남역: { sidoCode: "11", sigunguCode: "11-23", sidoName: "서울특별시", sigunguName: "강남구" },
  홍대: { sidoCode: "11", sigunguCode: "11-14", sidoName: "서울특별시", sigunguName: "마포구" },
  이태원: { sidoCode: "11", sigunguCode: "11-03", sidoName: "서울특별시", sigunguName: "용산구" },
  명동: { sidoCode: "11", sigunguCode: "11-02", sidoName: "서울특별시", sigunguName: "중구" },
  신촌: { sidoCode: "11", sigunguCode: "11-13", sidoName: "서울특별시", sigunguName: "서대문구" },
  여의도: { sidoCode: "11", sigunguCode: "11-19", sidoName: "서울특별시", sigunguName: "영등포구" },
  압구정: { sidoCode: "11", sigunguCode: "11-23", sidoName: "서울특별시", sigunguName: "강남구" },
  청담동: { sidoCode: "11", sigunguCode: "11-23", sidoName: "서울특별시", sigunguName: "강남구" },
  가로수길: { sidoCode: "11", sigunguCode: "11-23", sidoName: "서울특별시", sigunguName: "강남구" },
  코엑스: { sidoCode: "11", sigunguCode: "11-23", sidoName: "서울특별시", sigunguName: "강남구" },
  성수동: { sidoCode: "11", sigunguCode: "11-04", sidoName: "서울특별시", sigunguName: "성동구" },
  왕십리: { sidoCode: "11", sigunguCode: "11-04", sidoName: "서울특별시", sigunguName: "성동구" },
  건대입구: { sidoCode: "11", sigunguCode: "11-05", sidoName: "서울특별시", sigunguName: "광진구" },
  노량진: { sidoCode: "11", sigunguCode: "11-20", sidoName: "서울특별시", sigunguName: "동작구" },
  을지로: { sidoCode: "11", sigunguCode: "11-02", sidoName: "서울특별시", sigunguName: "중구" },
  대학로: { sidoCode: "11", sigunguCode: "11-01", sidoName: "서울특별시", sigunguName: "종로구" },
  광화문: { sidoCode: "11", sigunguCode: "11-01", sidoName: "서울특별시", sigunguName: "종로구" },
  신림: { sidoCode: "11", sigunguCode: "11-21", sidoName: "서울특별시", sigunguName: "관악구" },
  목동: { sidoCode: "11", sigunguCode: "11-15", sidoName: "서울특별시", sigunguName: "양천구" },
  청량리: { sidoCode: "11", sigunguCode: "11-06", sidoName: "서울특별시", sigunguName: "동대문구" },
  연신내: { sidoCode: "11", sigunguCode: "11-12", sidoName: "서울특별시", sigunguName: "은평구" },

  // 부산광역시
  해운대: { sidoCode: "26", sigunguCode: "26-09", sidoName: "부산광역시", sigunguName: "해운대구" },
  센텀시티: { sidoCode: "26", sigunguCode: "26-09", sidoName: "부산광역시", sigunguName: "해운대구" },
  서면: { sidoCode: "26", sigunguCode: "26-05", sidoName: "부산광역시", sigunguName: "부산진구" },
  광안리: { sidoCode: "26", sigunguCode: "26-14", sidoName: "부산광역시", sigunguName: "수영구" },
  남포동: { sidoCode: "26", sigunguCode: "26-01", sidoName: "부산광역시", sigunguName: "중구" },

  // 대구광역시
  동성로: { sidoCode: "27", sigunguCode: "27-01", sidoName: "대구광역시", sigunguName: "중구" },

  // 인천광역시
  송도: { sidoCode: "28", sigunguCode: "28-04", sidoName: "인천광역시", sigunguName: "연수구" },

  // 광주광역시
  상무지구: { sidoCode: "29", sigunguCode: "29-02", sidoName: "광주광역시", sigunguName: "서구" },

  // 대전광역시
  둔산동: { sidoCode: "30", sigunguCode: "30-03", sidoName: "대전광역시", sigunguName: "서구" },

  // 경기도
  판교: { sidoCode: "41", sigunguCode: "41-02", sidoName: "경기도", sigunguName: "성남시" },
  분당: { sidoCode: "41", sigunguCode: "41-02", sidoName: "경기도", sigunguName: "성남시" },
  일산: { sidoCode: "41", sigunguCode: "41-10", sidoName: "경기도", sigunguName: "고양시" },
  수지: { sidoCode: "41", sigunguCode: "41-19", sidoName: "경기도", sigunguName: "용인시" },

  // 제주특별자치도
  제주공항: { sidoCode: "50", sigunguCode: "50-01", sidoName: "제주특별자치도", sigunguName: "제주시" },
};
