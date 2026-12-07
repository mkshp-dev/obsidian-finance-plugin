import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

const config: Config = {
  title: 'Beancount ledger',
  tagline: 'Comprehensive financial dashboard for Obsidian with Beancount integration',
  favicon: 'img/favicon.png',

  // Future flags, see https://docusaurus.io/docs/api/docusaurus-config#future
  future: {
    v4: true, // Improve compatibility with the upcoming Docusaurus v4
  },

  // Set the production url of your site here
  url: 'https://docs.mkshp.dev',
  // Set the /<baseUrl>/ pathname under which your site is served
  baseUrl: '/obsidian-finance-plugin/',

  // GitHub pages deployment config.
  organizationName: 'mkshp-dev',
  projectName: 'obsidian-finance-plugin',

  onBrokenLinks: 'throw',

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          editUrl:
            'https://github.com/mkshp-dev/obsidian-finance-plugin/tree/dev/docs-site/',
          routeBasePath: '/',
          versions: {
            current: {
              label: 'In-Progress',
            },
          },
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],
  plugins: [
    [
      require.resolve('@easyops-cn/docusaurus-search-local'),
      {
        hashed: true,
        language: ['en'],
        docsRouteBasePath: '/',
        indexDocs: true,
        indexBlog: false,
      },
    ],
  ],

  themeConfig: {
    // Social card shown when a docs link is shared (1200x630).
    image: 'img/social-card.jpg',
    docs: {
      sidebar: {
        // Adds a "Collapse sidebar" button at the bottom of the left sidebar.
        hideable: true,
      },
    },
    colorMode: {
      defaultMode: 'dark',
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: 'Beancount ledger',
      logo: {
        alt: 'Beancount ledger Logo',
        src: 'img/favicon.png',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'tutorialSidebar',
          position: 'left',
          label: 'Documentation',
        },
        {
          type: 'docsVersionDropdown',
          position: 'right',
          dropdownActiveClassDisabled: true,
        },
        {
          href: 'https://github.com/mkshp-dev/obsidian-finance-plugin',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Docs',
          items: [
            {
              label: 'Getting Started',
              to: '/getting-started/quickstart',
            },
            {
              label: 'Installation',
              to: '/getting-started/installation',
            },
            {
              label: 'Dashboard',
              to: '/dashboards/overview',
            },
          ],
        },
        {
          title: 'Community',
          items: [
            {
              label: 'GitHub Issues',
              href: 'https://github.com/mkshp-dev/obsidian-finance-plugin/issues',
            },
            {
              label: 'Discussions',
              href: 'https://github.com/mkshp-dev/obsidian-finance-plugin/discussions',
            },
          ],
        },
        {
          title: 'More',
          items: [
            {
              label: 'GitHub',
              href: 'https://github.com/mkshp-dev/obsidian-finance-plugin',
            },
            {
              label: 'Report Issues',
              href: 'https://github.com/mkshp-dev/obsidian-finance-plugin/issues/new',
            },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} mkshp. Built with Docusaurus.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ['python', 'bash', 'powershell', 'json'],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
