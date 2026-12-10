import archive from "../content/activity-news.json";

export function labActivities(english: boolean) {
  function text(ko: string, en: string) { return english ? en : ko; }
  return [
    ...archive.map(album => ({...album, attachment:album.attachment && {url:album.attachment.url, label:text(album.attachment.label[0],album.attachment.label[1])}, title:text(album.title[0], album.title[1]), description:album.description ? text(album.description[0],album.description[1]) : "",
      event_date:/^\d{4}\.\d{2}\.\d{2}/.test(album.date) ? album.date.slice(0,10).replaceAll(".", "-") : null,
      program:album.program && {
        date:album.program.date,
        talks:album.program.talks.map(talk => ({time:talk.time, speaker:text(talk.speaker[0],talk.speaker[1]), title:text(talk.title[0],talk.title[1])})),
      },
      photos:album.photos.map(([src,ko,en])=>[src,text(ko,en)]),
    })),
    {id:"kci-fall-2022", category:"conferences", date:"2022.11.03", event_date:"2022-11-03",
      title:text("한국콘크리트학회 가을 학술대회 발표","Presentation at the Korea Concrete Institute Fall Conference"),
      description:text("송호민 교수가 2022년 한국콘크리트학회 가을 학술대회에서 ‘비접촉식 초음파 계측을 통한 콘크리트 분산균열의 감지 및 특성화’를 발표했습니다.","Homin Song presented his research on detecting and characterising distributed cracking in concrete using noncontact ultrasound at the 2022 Korea Concrete Institute Fall Conference."),
      photos:[["/images/activities/kci-fall-2022-title.webp",text("송호민 교수 발표자료 표지 · 한국콘크리트학회 2022년 가을 학술대회","Title slide from Homin Song’s presentation at the 2022 Korea Concrete Institute Fall Conference")]]},

    {id:"smart-materials-workshop-2026", category:"workshops", date:"2026.08.28–29", event_date:"2026-08-28",
      title:text("제9회 스마트 구조재료 워크숍 · 건국대학교","9th Smart Structural Materials Workshop · Konkuk University"),
      description:text("건국대학교 공학관에서 김현수 연구원이 교량 바닥판의 열화 깊이를 분석한 연구를 발표했습니다. 발표 후에는 여러 대학 연구실 학생들이 팀을 이뤄 레크리에이션에 참여했습니다.","At Konkuk University, Hyeonsu Kim presented his analysis of deterioration depth in bridge decks. Students from the participating laboratories then took part in team activities."),
      photos:[
        ["/images/activities/workshop-lecture-hall.webp",text("대강의실에서 연구 발표를 듣는 워크숍 참가자들","Workshop participants listening to a research presentation in the lecture hall")],
        ["/images/activities/workshop-gachon-talk.webp",text("김현수 연구원의 스마트 구조재료 워크숍 발표","Hyeonsu Kim presenting at the Smart Structural Materials Workshop")],
        ["/images/activities/workshop-session.webp",text("구조재료 연구 발표","Structural materials research presentation")],
        ["/images/activities/workshop-auditorium.webp",text("워크숍 대강의실 전경","The workshop lecture hall")],
        ["/images/activities/workshop-2026-team.webp",text("워크숍 팀별 레크리에이션","Team activities during the workshop")],
        ["/images/activities/workshop-2026-conversation.webp",text("팀을 나눠 이야기를 나누는 워크숍 참가자들","Workshop participants talking in small groups")],
        ["/images/activities/workshop-2026-teams-hall.webp",text("대강의실에서 진행한 팀 활동","Teams taking part in activities in the lecture hall")],
        ["/images/activities/workshop-2026-prizes.webp",text("레크리에이션 시상 후 기념사진","Participants with their prizes after the team activities")],
        ["/images/activities/workshop-2026-group.webp",text("제9회 스마트 구조재료 워크숍 단체사진","Group photo at the 9th Smart Structural Materials Workshop")],
      ]},
    {id:"deck-survey-20260721",category:"fieldwork",date:"2026.07.21",event_date:"2026-07-21",
      title:text("경남 함양군 OO교","Bridge deck survey in Hamyang, South Gyeongsang"),
      description:text("드론 항공촬영 · 교면 측정 격자","Drone imagery · Deck measurement grid"),
      photos:[
        ["/images/research/survey-0721-deck-aerial.webp",text("OO교 바닥판 항공사진","Aerial view of the bridge deck")],
        ["/images/research/survey-0721-deck-survey.webp",text("OO교 현장 전경","Bridge survey site")],
      ]},
    {id:"deck-survey-20260430",category:"fieldwork",date:"2026.04.30",event_date:"2026-04-30",
      title:text("경기 군포시 OO교","Viaduct survey in Gunpo, Gyeonggi"),
      description:text("교면 계측 · 장비 배치","Deck measurements · Instrument layout"),
      photos:[
        ["/images/activities/survey-record-08-1.webp",text("교면의 측정 위치 확인","Locating deck measurement points")],
        ["/images/activities/survey-0430-deck.webp",text("OO교 교면과 현장 장비","Survey equipment on the viaduct deck")],
        ["/images/activities/survey-0430-line.webp",text("바닥판의 계측 구간","Deck measurement area")],
      ]},
    {id:"deck-survey-20260810",category:"fieldwork",date:"2026.08.10",event_date:"2026-08-10",
      title:text("충남 당진시 OO교","Bridge deck survey in Dangjin, South Chungcheong"),
      description:text("바닥판 · 코어 단면","Bridge deck · Core section"),
      photos:[
        ["/images/activities/gs9000-deck-pass.webp",text("교면에서 GS9000 지표투과레이더 계측","Operating the GS9000 radar on the bridge deck")],
        ["/images/activities/survey-record-10-1.webp",text("교면 조사 구간","Bridge deck survey area")],
        ["/images/activities/survey-0810-deck.webp",text("OO교 교면 조사 구간","Deck survey area")],
        ["/images/activities/survey-0810-core.webp",text("눈금자와 함께 촬영한 코어 단면","Core section photographed with a scale")],
      ]},
    {id:"deck-survey-20260622",category:"fieldwork",date:"2026.06.22",event_date:"2026-06-22",
      title:text("충남 계룡시 OO교","Bridge deck survey in Gyeryong, South Chungcheong"),
      description:text("이동 로봇 · 교면 계측","Mobile robot · Deck measurements"),
      photos:[
        ["/images/activities/survey-record-07-1.webp",text("교면의 조사 로봇","Survey robot on the deck")],
        ["/images/activities/survey-0622-deck.webp",text("OO교 교면의 조사 장비","Survey equipment on the deck")],
      ]},
    {id:"deck-aerial-survey-2025",category:"fieldwork",date:"2025",event_date:null,
      title:text("전북 OO교","Aerial bridge deck survey in Jeonbuk"),
      description:text("드론 영상 · 교면 형상","Aerial imagery · Deck geometry"),
      photos:[
        ["/images/activities/survey-2025-a-deck.webp",text("OO교 교면 항공영상","Aerial view of the deck")],
        ["/images/activities/survey-2025-a-deck-detail.webp",text("드론으로 기록한 교면 조사 구간","Deck survey area seen from the drone")],
      ]},
    {id:"slab-survey-2025",category:"fieldwork",date:"2025",event_date:null,
      title:text("경기 성남시 OO교","Bridge slab survey in Seongnam, Gyeonggi"),
      description:text("코어 치수 · 측정 격자","Core measurements · Survey grid"),
      photos:[
        ["/images/activities/survey-record-02-1.webp",text("코어 단면 측정","Measuring the core section")],
        ["/images/activities/survey-record-02-2.webp",text("계측 격자","Measurement grid")],
      ]},
  ];
}
