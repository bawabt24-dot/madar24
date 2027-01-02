import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "وكالة مصر 27 الإخبارية",
    short_name: "مصر 27",
    description: "بوابة إخبارية شاملة على مدار الساعة - أخبار مصر والعالم لحظة بلحظة",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#c90000",
    dir: "rtl",
    lang: "ar",
    icons: [
      {
        src: "/images/logo.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/images/logo.jpg",
        sizes: "1024x1024",
        type: "image/jpeg",
      },
    ],
  };
}
