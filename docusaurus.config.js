// @ts-check
const lightCodeTheme = require('prism-react-renderer/themes/github');
const darkCodeTheme = require('prism-react-renderer/themes/dracula');
const flowcharts = require('./plugins/remark-flowcharts');

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: "Paul's Blog",
  tagline: '前端开发、AI 与图可视化的学习笔记和实践',
  url: process.env.SITE_URL || 'http://localhost:3000',
  baseUrl: '/',
  onBrokenLinks: 'throw',
  onBrokenMarkdownLinks: 'warn',
  favicon: 'img/mountain.svg',
  organizationName: 'Paulpalpa',
  projectName: 'Docs',
  i18n: {defaultLocale: 'zh-Hans', locales: ['zh-Hans']},
  plugins: [require.resolve('./plugins/reading-index')],
  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          sidebarPath: require.resolve('./sidebars.js'),
          remarkPlugins: [flowcharts],
        },
        blog: {
          remarkPlugins: [flowcharts],
          blogTitle: '文章',
          blogDescription: '从实际问题出发，记录前端开发、AI 应用、本体建模和图编辑器实践。',
          blogSidebarCount: 0,
          showReadingTime: true,
          postsPerPage: 'ALL',
          blogListComponent: '@site/src/components/ArticleIndex',
          blogTagsPostsComponent: '@site/src/components/ArticleIndex',
        },
        theme: {customCss: require.resolve('./src/css/custom.css')},
      }),
    ],
  ],
  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      navbar: {
        title: "Paul's Blog",
        logo: {alt: '', src: 'img/mountain.svg'},
        items: [
          {to: '/', label: '首页', activeBaseRegex: '^/$', position: 'left'},
          {to: '/blog', label: '文章', position: 'left'},
          {type: 'doc', docId: 'intro', label: '笔记', position: 'left'},
          {to: '/about', label: '关于', position: 'left'},
          {type: 'search', position: 'right'},
          {
            href: 'https://github.com/Paulpalpa/Docs',
            label: 'GitHub',
            className: 'github-link',
            position: 'right',
          },
        ],
      },
      footer: {
        links: [
          {label: '全部文章', to: '/blog'},
          {label: '笔记索引', to: '/docs/intro'},
          {label: '关于本站', to: '/about'},
        ],
        copyright: `© ${new Date().getFullYear()} Paul's Blog`,
      },
      prism: {theme: lightCodeTheme, darkTheme: darkCodeTheme},
    }),
};

module.exports = config;
