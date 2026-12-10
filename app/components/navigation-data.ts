type NavigationColumn = {
  title: string;
  items: [string, string][];
};

type NavigationSection = {
  label: string;
  href: string;
  columns: NavigationColumn[];
};

export const navigation: NavigationSection[] = [
  {label:"연구실 소개", href:"/about", columns:[
    {title:"연구실 안내", items:[["연구실 개요","/about#overview"],["비전 및 연구전략","/about#strategy"],["연구 환경","/about#environment"]]},
    {title:"연구 발자취", items:[["연구 이력","/about#history"],["연구 계획","/about#plans"]]},
    {title:"구성원", items:[["교수","/people/professor"],["연구원·재학생","/people/students"],["졸업","/people/alumni"]]},
  ]},
  {label:"연구", href:"/research", columns:[
    {title:"연구 분야", items:[["구조물 비파괴검사(NDT)","/research#ndt"],["로봇 기반 계측 자동화","/research#robotics"],["드론 기반 교량 조사","/research#drones"],["AI 구조물 진단","/research#multimodal-ai"]]},
    {title:"연구과제 및 성과", items:[["전체 연구과제","/projects"],["논문","/research/publications"],["특허 및 저작권","/research/patents-copyrights"],["수상 실적","/awards"],["연구 자료","/research/resources"]]},
    {title:"연구장비", items:[["비파괴검사 장비","/equipment?category=ndt"],["로봇","/equipment?category=robots"],["드론","/equipment?category=drones"],["기타 장비","/equipment?category=other"]]},
  ]},
  {label:"뉴스", href:"/news", columns:[
    {title:"활동", items:[["학술대회","/news?category=conferences"],["워크숍","/news?category=workshops"],["현장조사","/news?category=fieldwork"],["행사","/news?category=events"]]},
  ]},
  {label:"지원·방문", href:"/join", columns:[
    {title:"지원 안내", items:[["지원 과정","/join#positions"],["자주 묻는 질문","/join#faq"],["면담 준비","/join#meeting"],["대학원 모집요강","/join#admissions"]]},
    {title:"오시는 길", items:[["연구실 위치","/contact"],["교내 경로","/contact#campus-tour"],["교통 및 주차","/contact#transport"]]},
  ]},
];
