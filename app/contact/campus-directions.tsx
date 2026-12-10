import { BusFront, CarFront, TrainFront, ParkingSquare, Train } from "lucide-react";
import { getTranslator } from "../../lib/request-language";
import { campusDirectionsURL } from "../../lib/lab-contact";
import { CampusTour } from "./campus-tour";
import styles from "./directions.module.css";

const mapURL = "https://map.kakao.com/link/map/17561905";

const naverURL = "https://map.naver.com/p/entry/place/19218259";
const parkingURL = "https://map.naver.com/p/search/" + encodeURIComponent("파스쿠찌 가천대점");
const campusURL = "https://www.gachon.ac.kr/campusMap/kor/view.do";
const guideURL = "https://www.gachon.ac.kr/kor/1466/subview.do";
const mapImage = "https://t1.kakaocdn.net/roughmap/imgmap/339f3839e49063c2b67f0c33c06310c368a8311b11b88667448c6e4e9be0fc50";

export async function CampusDirections() {
  const t = await getTranslator();
  const ko = t.language === "ko";
  const title = ko ? "가천대학교 글로벌캠퍼스 공과대학1" : "Engineering Building 1, Gachon University Global Campus";
  // Kakao's generated embed uses document.write. A separate document also isolates its CSS.
  const mapDocument = `<!doctype html><html lang="${t.language}"><meta charset="utf-8">
    <meta http-equiv="Content-Security-Policy" content="upgrade-insecure-requests">
    <meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
    <style>*{box-sizing:border-box}html,body{margin:0;overflow:hidden}.fallback{position:absolute;inset:0;display:grid;place-items:center;color:#20486a}.fallback img{width:100%;height:100%;object-fit:cover}.fallback span{position:absolute;bottom:7px;right:10px;background:white;padding:2px 6px;font:12px sans-serif}.root_daum_roughmap{width:100%!important;position:relative}</style>
    <a class="fallback" href="${mapURL}" target="_blank" rel="noopener noreferrer"><img alt="${title}" src="${mapImage}"><span>KakaoMap</span></a>
    <div id="daumRoughmapContainer1796298540067" class="root_daum_roughmap root_daum_roughmap_landing"></div>
    <script class="daum_roughmap_loader_script" src="https://t1.kakaocdn.net/kakaomapweb/roughmap/loader/prod/roughmapLoader.js"></script>
    <script>if(typeof window.daum?.roughmap?.Lander==="function"){new daum.roughmap.Lander({timestamp:"1796298540067",key:"64z46t29rva",mapWidth:"100%",mapHeight:"320"}).render()}</script></html>`;
  const naverKey = process.env.NAVER_MAPS_KEY_ID?.trim();
  const naverDocument = `<!doctype html><html lang="${t.language}"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title>
    <style>html,body,#map{height:100%;margin:0}body{font:16px system-ui;background:#eef3f2}a{display:grid;place-items:center;height:100%;color:#064f80}</style>
    <div id="map"><a href="${naverURL}" target="_blank" rel="noreferrer">${ko ? "네이버지도에서 보기" : "Open in Naver Map"}</a></div>
    <script>const fallback=document.getElementById("map").innerHTML;window.navermap_authFailure=()=>{document.getElementById("map").innerHTML=fallback;}</script>
    <script src="https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${encodeURIComponent(naverKey || "")}"></script>
    <script>if(window.naver && naver.maps){try{const point=new naver.maps.LatLng(37.45168265,127.12809608);const map=new naver.maps.Map("map",{center:point,zoom:17,scrollWheel:false,zoomControl:true});new naver.maps.Marker({map,position:point,title:"${title}"});}catch{window.navermap_authFailure()}}</script></html>`;
  const routes = [
    {icon:TrainFront, label:ko?"지하철":"Subway", text:ko?"수인분당선 가천대역에서 하차해 비전타워 연결통로를 이용하세요. 2호선은 선릉역, 3호선은 도곡역이나 수서역, 8호선은 복정역에서 수인분당선으로 갈아탈 수 있습니다.":"Take the Suin–Bundang Line to Gachon University Station and follow the Vision Tower passage. Transfer from Line 2 at Seolleung, Line 3 at Dogok or Suseo, or Line 8 at Bokjeong."},
    {icon:Train, label:"SRT",text:ko?"수서역에서 SRT를 내려 수인분당선으로 갈아탄 뒤 가천대역에서 내리세요.":"At Suseo, transfer from the SRT to the Suin–Bundang Line and get off at Gachon University Station."},
    {icon:BusFront, label:ko?"버스":"Bus",text:ko?"32·119·302·303번 등을 이용해 ‘가천대역·가천대학교’ 정류장에서 내리세요. 고속도로 경유 버스는 EX-HUB 가천대 환승정류장 정차 여부를 확인하세요.":"Alight at Gachon University Station / Gachon University on routes including 32, 119, 302 and 303. For expressway buses, check whether your service stops at the Gachon EX-HUB."},
    {icon:CarFront, label:ko?"자가용":"Car",text:ko?"성남대로에서 가천대학교 글로벌캠퍼스 정문으로 진입하세요. 주차장을 찾을 때는 ‘파스쿠찌 가천대점’을 검색하면 됩니다.":"Enter the Global Campus main gate from Seongnam-daero. Search for Caffè Pascucci Gachon University (파스쿠찌 가천대점) to locate the parking landmark."},
    {icon:ParkingSquare, label:ko?"주차":"Parking",text:ko?"파스쿠찌 가천대점 옆 주차장을 이용한 뒤 공과대학1로 이동하세요.":"Use the parking area beside Caffè Pascucci and walk to Engineering Building 1.",link:parkingURL},
  ];
  return <section className={"container-lab "+styles.directions} aria-label={t("오시는 길")}>
    <CampusTour english={!ko}/>
    <header id="transport"><h2>{ko ? "교통 및 주차" : "Transport and parking"}</h2><div className={styles.mapLinks}>
      <a href={naverURL} target="_blank" rel="noreferrer">{ko ? "네이버지도" : "Naver Map"}</a>
      <a href={campusDirectionsURL} target="_blank" rel="noreferrer">{ko ? "카카오맵 길찾기" : "KakaoMap directions"}</a>
    </div></header>
    <iframe title={title} className={styles.map} srcDoc={naverKey ? naverDocument : mapDocument} loading="lazy"/>
    <div className={styles.caption}><strong>{title}</strong><a href={campusURL} target="_blank" rel="noreferrer">{ko ? "교내 건물 안내" : "Campus map"}</a></div>
    <dl>{routes.map(({icon: Icon, label, text, link}) => <div key={label}><dt><Icon size={21} aria-hidden="true"/>{label}</dt><dd>{text}{link && <a className={styles.parkingLink} href={link} target="_blank" rel="noreferrer">{ko?"파스쿠찌 위치 보기":"Find the café on Naver Map"}</a>}</dd></div>)}</dl>
    <a className={styles.source} href={guideURL} target="_blank" rel="noreferrer">{ko ? "가천대학교 교통 안내" : "University transport information"}</a>
  </section>;
}
