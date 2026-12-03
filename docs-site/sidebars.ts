import type { SidebarsConfig } from '@docusaurus/plugin-content-docs';

/**
 * Creating a sidebar enables you to:
 - create an ordered group of docs
 - render a sidebar for each doc of that group
 - provide next/previous navigation

 The sidebars can be generated from the filesystem, or explicitly defined here.

 Create as many sidebars as you want.
 */
const sidebars: SidebarsConfig = {
  tutorialSidebar: [
    'intro',
    {
      type: 'category',
      label: 'Getting Started',
      collapsed: false,
      items: [
        'getting-started/quickstart',
        'getting-started/beancount-basics',
        'getting-started/requirements',
        'getting-started/installation',
        'getting-started/first-time-setup',
      ],
    },
    {
      type: 'category',
      label: 'Adding Financial Data',
      collapsed: false,
      items: [
        'adding-data/using-plus-button',
        'adding-data/quick-add',
        'adding-data/editing-files',
        'adding-data/adding-account-commodity',
        'adding-data/adding-price-metadata',
        'adding-data/importing-statements',
        'adding-data/account-aliases',
      ],
    },
    {
      type: 'category',
      label: 'Dashboards',
      collapsed: false,
      items: [
        'dashboards/overview',
        'dashboards/transactions',
        'dashboards/journal',
        'dashboards/accounts-balances',
        'dashboards/income-statement',
        'dashboards/commodities',
      ],
    },
    'queries/bql',
    {
      type: 'category',
      label: 'Snapshot View',
      collapsed: false,
      items: [
        'snapshot-view',
        'reconciliation',
        'upcoming-transactions',
      ],
    },
    {
      type: 'category',
      label: 'Workflows',
      collapsed: false,
      items: [
        'workflows/first-time-account-setup',
        'workflows/loans-and-amortization',
        'workflows/tracking-subscriptions',
        'workflows/periodic-reconciliation',
      ],
    },
    'plugin-api',
    'settings',
    {
      type: 'category',
      label: 'Advanced',
      items: [
        'advanced/beancount-syntax',
        'advanced/advanced-queries',
        'advanced/bean-price-support',
        'advanced/inter-tab-navigation',
      ],
    },
    'troubleshooting',
    'changelog',
  ],
};

export default sidebars;
