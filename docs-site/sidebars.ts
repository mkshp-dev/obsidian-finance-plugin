import type { SidebarsConfig } from '@docusaurus/plugin-content-docs';

/**
 * The sidebar is grouped by what a reader is trying to do, not by where files
 * live: page URLs come from the file paths under docs/, so pages can move
 * between sections here without breaking links.
 *
 * - Get started: install, first run, the ideas you need.
 * - Guides: task walkthroughs, labelled as tasks.
 * - Reference: one page per screen, form or feature, to look things up.
 * - Help, then developer material last.
 */
const doc = (id: string, label: string) => ({ type: 'doc' as const, id, label });

const sidebars: SidebarsConfig = {
  tutorialSidebar: [
    doc('intro', 'Welcome'),
    {
      type: 'category',
      label: 'Get started',
      collapsed: false,
      items: [
        'getting-started/quickstart',
        'getting-started/beancount-basics',
        'getting-started/requirements',
        doc('getting-started/mobile', 'Mobile and the built-in engine'),
        'getting-started/installation',
        doc('getting-started/first-time-setup', 'Setup wizard'),
      ],
    },
    {
      type: 'category',
      label: 'Guides',
      collapsed: false,
      items: [
        doc('workflows/first-time-account-setup', 'Set up your accounts'),
        doc('adding-data/importing-statements', 'Import a bank statement'),
        doc('adding-data/quick-add-recipes', 'Add transactions from other plugins'),
        doc('workflows/note-dashboards', 'Build dashboards in your notes'),
        doc('workflows/periodic-reconciliation', 'Reconcile your accounts'),
        doc('workflows/tracking-subscriptions', 'Track subscriptions and bills'),
        doc('workflows/loans-and-amortization', 'Track a loan'),
      ],
    },
    {
      type: 'category',
      label: 'Reference',
      collapsed: false,
      items: [
        {
          type: 'category',
          label: 'Adding data',
          items: [
            doc('adding-data/using-plus-button', 'Add form (+ button)'),
            doc('adding-data/quick-add', 'Quick add'),
            doc('adding-data/editing-files', 'File editor'),
            doc('adding-data/adding-account-commodity', 'Accounts and commodities'),
            doc('adding-data/adding-price-metadata', 'Prices'),
            doc('advanced/bean-price-support', 'Automatic price fetching'),
            doc('adding-data/account-aliases', 'Account aliases'),
          ],
        },
        {
          type: 'category',
          label: 'Dashboard',
          items: [
            doc('dashboards/overview', 'Overview'),
            doc('dashboards/transactions', 'Transactions'),
            doc('dashboards/journal', 'Journal'),
            doc('dashboards/accounts-balances', 'Accounts & Balances'),
            doc('dashboards/income-statement', 'Income Statement'),
            doc('dashboards/commodities', 'Commodities'),
            doc('advanced/inter-tab-navigation', 'Jumping between tabs'),
          ],
        },
        {
          type: 'category',
          label: 'Snapshot sidebar',
          items: [
            doc('snapshot-view', 'Snapshot view'),
            doc('reconciliation', 'Reconciliation'),
            doc('upcoming-transactions', 'Upcoming transactions'),
          ],
        },
        {
          type: 'category',
          label: 'Queries in notes',
          items: [
            doc('queries/bql', 'BQL queries'),
            doc('advanced/advanced-queries', 'Query recipes'),
          ],
        },
        doc('advanced/beancount-syntax', 'Beancount syntax'),
        'settings',
      ],
    },
    {
      type: 'category',
      label: 'Help',
      collapsed: false,
      items: ['faq', 'troubleshooting', 'changelog'],
    },
    {
      type: 'category',
      label: 'For developers',
      items: [doc('plugin-api', 'Plugin API')],
    },
  ],
};

export default sidebars;
