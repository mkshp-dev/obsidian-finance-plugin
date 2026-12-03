/**
 * Ejected from @docusaurus/theme-classic (3.9.2) DocItem/Layout.
 * Local change: the desktop table of contents (right sidebar) can be
 * collapsed and expanded; the choice is remembered in localStorage.
 */
import React, {type ReactNode, useCallback, useEffect, useState} from 'react';
import clsx from 'clsx';
import {useWindowSize} from '@docusaurus/theme-common';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import DocItemPaginator from '@theme/DocItem/Paginator';
import DocVersionBanner from '@theme/DocVersionBanner';
import DocVersionBadge from '@theme/DocVersionBadge';
import DocItemFooter from '@theme/DocItem/Footer';
import DocItemTOCMobile from '@theme/DocItem/TOC/Mobile';
import DocItemTOCDesktop from '@theme/DocItem/TOC/Desktop';
import DocItemContent from '@theme/DocItem/Content';
import DocBreadcrumbs from '@theme/DocBreadcrumbs';
import ContentVisibility from '@theme/ContentVisibility';
import type {Props} from '@theme/DocItem/Layout';
import styles from './styles.module.css';

const STORAGE_KEY = 'docs-toc-collapsed';

function Chevron({className}: {className?: string}): ReactNode {
  return (
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
      aria-hidden="true"
      className={className}>
      <path
        d="M6 3.5 10.5 8 6 12.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function useTOCCollapsed(): [boolean, () => void] {
  const [collapsed, setCollapsed] = useState(false);
  // Read after mount so the server render and first client render match.
  useEffect(() => {
    try {
      setCollapsed(window.localStorage.getItem(STORAGE_KEY) === 'true');
    } catch {
      // Storage unavailable (private mode etc.): keep the default.
    }
  }, []);
  const toggle = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);
  return [collapsed, toggle];
}

function useDocTOC() {
  const {frontMatter, toc} = useDoc();
  const windowSize = useWindowSize();
  const hidden = frontMatter.hide_table_of_contents;
  const canRender = !hidden && toc.length > 0;
  const mobile = canRender ? <DocItemTOCMobile /> : undefined;
  const desktop =
    canRender && (windowSize === 'desktop' || windowSize === 'ssr') ? (
      <DocItemTOCDesktop />
    ) : undefined;
  return {hidden, mobile, desktop};
}

export default function DocItemLayout({children}: Props): ReactNode {
  const docTOC = useDocTOC();
  const {metadata} = useDoc();
  const [tocCollapsed, toggleTOC] = useTOCCollapsed();
  const showDesktopTOC = Boolean(docTOC.desktop) && !tocCollapsed;

  return (
    <div className="row">
      <div
        className={clsx(
          'col',
          !docTOC.hidden && !tocCollapsed && styles.docItemCol,
        )}>
        <ContentVisibility metadata={metadata} />
        <DocVersionBanner />
        <div className={styles.docItemContainer}>
          <article>
            <DocBreadcrumbs />
            <DocVersionBadge />
            {docTOC.mobile}
            <DocItemContent>{children}</DocItemContent>
            <DocItemFooter />
          </article>
          <DocItemPaginator />
        </div>
      </div>
      {showDesktopTOC && (
        <div className="col col--3">
          <div className={styles.tocSticky}>
            <button
              type="button"
              className={styles.tocToggle}
              title="Hide contents"
              aria-label="Hide contents"
              onClick={toggleTOC}>
              <span>On this page</span>
              <Chevron className={styles.icon} />
            </button>
            {docTOC.desktop}
          </div>
        </div>
      )}
      {docTOC.desktop && tocCollapsed && (
        <div className={styles.tocCollapsedCol}>
          <button
            type="button"
            className={clsx(styles.tocToggle, styles.tocExpand)}
            title="Show contents"
            aria-label="Show contents"
            onClick={toggleTOC}>
            <Chevron className={clsx(styles.icon, styles.iconFlipped)} />
          </button>
        </div>
      )}
    </div>
  );
}
