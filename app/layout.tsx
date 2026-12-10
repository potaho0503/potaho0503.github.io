import type { Metadata, Viewport } from "next";
import "./globals.css";
import { EmailProvider } from "./components/email-link";
import { Navbar } from "./components/navbar";
import { Footer } from "./components/footer";
import { LanguageProvider } from "./components/language-context";
import { requestLanguage } from "../lib/request-language";
import { labNames } from "../lib/lab-identity";

export const viewport: Viewport = {width:"device-width",initialScale:1,viewportFit:"cover"};

export async function generateMetadata(): Promise<Metadata> {
  const language = await requestLanguage();
  const name = labNames[language];
  const school = language === "ko" ? "가천대학교" : "Gachon University";
  const description = language === "ko"
    ? "가천대학교 건설환경공학과 " + name + ". 드론·로봇 계측과 멀티모달 AI를 활용한 구조물 유지관리 자동화를 연구합니다."
    : "The " + name + " at Gachon University studies automated structural inspection using drones, robots and multimodal AI.";
  return {
    metadataBase: new URL("https://gachon-smart-sensing-nde.song-s-lab-6414.chatgpt.site"),
    openGraph: {type:"website",siteName:labNames.en,title:name+" | "+school,description,locale:language==="ko"?"ko_KR":"en_US",images:[{url:"/images/research/lab-equipment-share-v1.jpg",width:1200,height:630,alt:language==="ko"?"스마트 센싱 및 비파괴검사 연구실의 한글·영문명과 GS9000, 카멜레온, MIRA, 드론":"Smart Sensing and NDE Laboratory with the GS9000, Chameleon robot, MIRA and drone"}]},
    title: {default: name + " | " + school, template: "%s | " + name},
    description,
  };
}
export default async function RootLayout({children}: {children: React.ReactNode}) {
  const language = await requestLanguage();
  return <html lang={language}><body id="site-top"><LanguageProvider value={language}><EmailProvider>
    <a href="#main-content" className="skip-link">{language==="ko" ? "본문 바로가기" : "Skip to content"}</a>
    <Navbar/><div id="main-content">{children}</div><Footer/>
  </EmailProvider></LanguageProvider></body></html>;
}
