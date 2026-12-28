import portrait from "./abdullah-jan.png";

export const janProfile = {
  name:"압둘라 잔", englishName:"Abdullah Jan", photo:portrait.src,
  scholar:"https://scholar.google.com/citations?user=VLwb9s8AAAAJ&hl=ko",
  papers:[
    [2026,"Efficient camera pose estimation for single and multiple scenes using performer attention encoders","Asim Iqbal, Abdullah Jan, Keonwon Seo","Computer Vision and Image Understanding","10.1016/j.cviu.2026.104998"],
    [2025,"Accurate structural crack detection using NestedUNet from drone and handheld camera images","Safran Khan, Abdullah Jan, Keonwon Seo","KSCE Journal of Civil Engineering","10.1016/j.kscej.2025.100204"],
    [2023,"Structural Crack Detection Using Deep Learning: An In-depth Review","Safran Khan, Abdullah Jan, Suyoung Seo","Korean Journal of Remote Sensing","10.7780/kjrs.2023.39.4.1"],
    [2023,"Monocular Depth Estimation Using Res-UNet with an Attention Model","Abdullah Jan, Suyoung Seo","Applied Sciences","10.3390/app13106319"],
    [2023,"Deep Learning-based Depth Map Estimation: A Review","Abdullah Jan, Safran Khan, Suyoung Seo","Korean Journal of Remote Sensing","10.7780/kjrs.2023.39.1.1"]
  ] as const
};
