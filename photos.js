/* ============================================================
   여기만 고치면 됩니다!  (사이트 제목, 여행 목록, 사진 목록, 코멘트)
   ============================================================ */

const SITE = {
  title: "Archive",
  subtitle: "소소한 기록들",
  footer: "© 박근태 · Shot on Panasonic TZ99",

  // 첫 화면에 크게 보일 대표 사진 (photos 폴더에 넣은 파일 이름)
  mainPhoto: "photos/main.jpg",
};

/* ---------- 여행(또는 외출) 목록 ----------
   id    : 아래 사진에서 trip 에 적을 이름표 (영문/숫자 추천)
   name  : 화면에 보이는 이름
   date  : 시기
   place : 장소
   description : 이 여행에 대한 한두 줄 소개 (생략 가능)
*/
const TRIPS = [
  {
    id: "GW",
    name: "강원도",
    date: "26. 11. 20. ~ 22.",
    place: "7번국도, 강릉, 속초",
    description: "2박 3일간의 기록.",
  },
];

/* ---------- 사진 목록 ----------
   새 사진을 추가하려면 { ... }, 한 덩어리를 복사해서 붙여넣으세요.

   ★ 한 칸에 사진 1장이면  → file  : "photos/파일명.jpg"
   ★ 한 칸에 사진 여러 장이면 → files : ["photos/1.jpg", "photos/2.jpg", ...]
     (둘 중 하나만 쓰세요. 여러 장은 넘기면서 볼 수 있고, 코멘트는 한 칸에 하나예요.)

   trip    : 위 TRIPS 의 id
   title   : 제목 (생략 가능)
   date    : 찍은 날짜 (생략 가능)
   place   : 찍은 장소 (생략 가능)
   comment : 내 코멘트 — 줄바꿈은 \n  (생략 가능)
   raw     : RAW 다운로드 링크 (없으면 버튼이 안 보여요. 1장짜리에서만 쓰는 걸 추천)
*/
const PHOTOS = [
  /* ===== 예시 1) 사진 여러 장 + 코멘트 하나 =====
     아래 내용은 예시입니다. 내 사진/글로 바꾸거나 지우세요. */
  {
    files: [
      "photos/GW-01.jpg",
      "photos/GW-02.jpg",
      "photos/GW-03.jpg",
    ],
    trip: "GW",
    title: "7번국도 출발 전",
    date: "26-11-20",
    place: "포항 월포해수욕장",
    comment: "7번국도 출발 전.\n출발 전 숨고르기.",
  },

  {
    files: [
      "photos/GW-04.jpg",
      "photos/GW-05.jpg",
      "photos/GW-06.jpg",
      "photos/GW-07.jpg",
    ],
    trip: "GW",
    title: "뷰 지리노",
    date: "26-11-20",
    place: "망양휴게소",
    comment: "오징어냄새 어떻게 참노.",
  },

  /* ===== 예시 2) 사진 1장 + 코멘트 ===== */
  {
    file: "photos/gw-04.jpg",
    trip: "GW",
    title: "바다",
    date: "2026-11-02",
    place: "강릉",
    comment: "한 장짜리는 file 로 씁니다.",
  },
];
