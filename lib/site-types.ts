export const equipmentCategories = [
 {id:"ndt",label:"비파괴검사 장비",description:"초음파, 지표투과레이더, 충격반향 등 콘크리트 조사에 사용하는 장비"},
 {id:"robots",label:"로봇",description:"센서 탑재와 이동 계측을 위한 로봇 플랫폼"},
 {id:"drones",label:"드론",description:"항공 영상 취득을 위한 드론"},
 {id:"other",label:"기타 장비",description:"코어 채취, 내부 관찰 및 실험·현장 계측 지원 장비"},
] as const;
export type EquipmentCategory=typeof equipmentCategories[number]["id"];
export type Equipment={id:string;category:EquipmentCategory;name:string;kind:string;description:string;specs:{label:string;value:string}[];image:string;sourceUrl:string};
export const projectSectors={bridges:"교량",nuclear:"원자력",structures:"구조물·인프라"} as const;
export type ProjectSector=keyof typeof projectSectors;
export type Project={id:string;sector?:ProjectSector;category:"research"|"contract"|"advisory";status:"ongoing"|"completed"|"planned";title:string;summary:string;year:string;organization:string;role:string;image:string;url:string};
export type Slide={id:string;image:string;caption:string;description?:string;alt:string;position:string;layout?:"image"|"volume"};
export type SiteContent={revision:number;strategyArtwork?:{image:string;alt:string}|null;overview:{headline:string;summary:string;mission:string;approach:string};history:{year:string;title:string;description:string}[];areas:{id:string;title:string;english:string;description:string;image:string;topics:string[]}[];plans:{title:string;description:string}[];slides:Slide[];projects:Project[];equipment:Equipment[]};
export const projectCategories={research:"연구개발과제",contract:"용역·수탁과제",advisory:"산업자문"};
export const projectStatuses={ongoing:"진행 중",completed:"완료",planned:"계획"};
