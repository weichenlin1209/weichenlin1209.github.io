// ── 全局站点配置（多语言版）──
export type Lang = 'zh' | 'en';

export const langs: Lang[] = ['zh', 'en'];

export const site = {
  // 网站名称（导航栏 logo、页脚、页面标题后缀、SEO）
  name: "Windson's Blog",

  // 站点域名（必须带 https://，SEO/canonical/sitemap 依赖它）
  url: 'https://www.windson.cc/',

  // 社交分享预览图（public/ 下）
  // ogImage: '/default-og-img.webp',
  ogSiteName: "Windson's Blog",

  // 背景图片：图片放 public/ 后填路径；light/dark 可各设一张，留空则用纯色背景
  // 例：background: { light: '/images/bg-light.jpg', dark: '/images/bg-dark.jpg' },
  //background: {
  //  light: '/images/bg-light.webp',
  //  dark: '/images/bg-dark.webp',
  //},

  // 首页右侧图片（public/ 下路径或 HTTP(S) URL；本地文件不存在时自动隐藏）
  homeImage: 'https://gravatar.com/avatar/932e22160c9aeb41469a8c0ece40b38b0a62bd10598009d35a94e30dcb48b64d?v=1796433444000&size=256&d=initials',
  author: {
    name: 'Windson',
    github: 'weichenlin1209',
    email: 'info@windson.cc',
    location: 'My bed',
  },

  // 页脚文字链接（icon: 首页图标按钮用的图标名，见 components/SocialIcon.astro）
  socials: [
    { label: 'GitHub', href: 'https://github.com/weichenlin1209', icon: 'github' },
    { label: 'Email', href: 'mailto:info@windson.cc', icon: 'email' },
    { label: 'RSS', href: '/zh/rss.xml', icon: 'rss' },
  ],

  // 默认语言（根路径重定向目标）
  defaultLang: 'zh' as Lang,

  // now 頁面顯示的 Markdown 路徑（相對於 src/content/{zh,en}/）
  nowContentPath: {
    zh: 'posts/2026/10/diary-26-10.md',
    en: 'posts/2026/10/diary-26-10.md'
  },

  // 各语言的站点文案与导航
  locales: {
    zh: {
      htmlLang: 'zh-TW',
      defaultTitle: '首頁',
      description:
        "Here is Windson's personal blog, a junior in National Chung Hsing University, majoring in Applied Mathematics.",
      nav: [
        { href: '/zh/posts', label: '文章' },
        { href: '/zh/archive', label: '歸檔' },
        { href: '/zh/blogroll', label: '部落滾' },
        { href: '/zh/photo', label: '相簿' },
        { href: '/zh/now', label: '近況' },
        { href: '/zh/note', label: '筆記' },
        { href: '/zh/game', label: '遊戲' },
        { href: '/zh/about', label: '關於' },
      ],
    },
    en: {
      htmlLang: 'en',
      defaultTitle: 'Windson',
      description:
        "Here is Windson's personal blog, a junior in National Chung Hsing University, majoring in Applied Mathematics.",
      nav: [
        { href: '/en/posts', label: 'Blog' },
        { href: '/en/archive', label: 'Archive' },
        { href: '/en/photo', label: 'Gallery' },
        { href: '/en/now', label: 'Now' },
        { href: '/en/note', label: 'Note' },
        { href: '/en/blogroll', label: 'Blogroll' },
        { href: '/en/game', label: 'Games' },
        { href: '/en/about', label: 'About' },
      ],
    },
  },
};
