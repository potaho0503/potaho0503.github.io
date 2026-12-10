export const strategyContent = {
  ko: {
    purpose: "교량 바닥판과 콘크리트 구조물에서 반복 측정한 자료를 비교해 내부 상태를 평가합니다.",
    vision: "구조물 유지관리 자동화",
    principles: [
      {name:"계측 신뢰성", detail:"반사 신호를 확인한 위치와 개별 반사체를 구분할 수 있는 위치를 따로 살핍니다."},
      {name:"반복 계측의 재현성", detail:"센서 설정과 측정 위치를 기록해 같은 지점의 신호를 다시 비교합니다."},
      {name:"현장 적용성", detail:"접근할 수 있는 검사면과 로봇이 주행할 수 있는 구간을 먼저 확인합니다."},
    ],
    goals: [
      {name:"드론 광역 조사", tasks:["라이다(LiDAR)로 교량 형상 기록","열화상으로 정밀검사 후보 구간 선정"], href:"/news/deck-survey-20260721", link:"바닥판 항공촬영 사례"},
      {name:"로봇 정밀 계측", tasks:["이동 로봇의 계측 경로 설정","측정 위치와 비파괴검사 신호를 함께 기록"], href:"/equipment?category=robots#chameleon", link:"카멜레온과 탑재 장비"},
      {name:"멀티모달 AI 분석", tasks:["측정 위치를 기준으로 검사 결과 정렬","여러 검사 신호를 결합해 내부 손상 해석"], href:"/projects#kalis-deck-y1", link:"바닥판 손상 분석 공동연구"},
    ],
    labels:["연구 목적","비전","연구 원칙","전략목표와 세부 연구과제"],
  },
  en: {
    purpose: "We compare repeated measurements from bridge decks and other concrete structures to assess their internal condition.",
    vision: "Automating structural maintenance",
    principles: [
      {name:"Measurement reliability", detail:"We assess where a reflection is visible and where individual reflectors can be distinguished."},
      {name:"Repeatability", detail:"We record sensor settings and positions so that signals from the same point can be compared."},
      {name:"Field applicability", detail:"We identify accessible inspection surfaces and routes the robot can travel."},
    ],
    goals: [
      {name:"Drone surveys", tasks:["Map bridge geometry with LiDAR","Use thermal images to select areas for closer inspection"], href:"/news/deck-survey-20260721", link:"Bridge deck survey photographs"},
      {name:"Robotic inspection", tasks:["Plan the robot’s measurement route","Record test signals with their measurement locations"], href:"/equipment?category=robots#chameleon", link:"Chameleon and its onboard equipment"},
      {name:"Multimodal AI analysis", tasks:["Align inspection results by measurement location","Combine test signals to interpret internal damage"], href:"/projects#kalis-deck-y1", link:"Joint research on bridge deck damage"},
    ],
    labels:["Research purpose","Vision","Research principles","Objectives and research tasks"],
  },
};
