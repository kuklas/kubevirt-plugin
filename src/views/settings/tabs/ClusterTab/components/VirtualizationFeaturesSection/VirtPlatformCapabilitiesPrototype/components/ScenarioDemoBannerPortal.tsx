import React, { FC, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

import ScenarioDemoBanner from './ScenarioDemoBanner';

const BANNER_ROOT_ID = 'virt-platform-demo-banner-root';

const MASTHEAD_SELECTORS = [
  'header.pf-v6-c-masthead',
  '.pf-v6-c-masthead',
  '.co-masthead',
  '#page-main-header',
  '.co-global-header',
];

const MASTHEAD_BRAND_SELECTORS = [
  '.pf-v6-c-masthead__brand',
  '.co-masthead-brand',
  'a.pf-v6-c-masthead__brand',
  '.co-brand',
];

const findMasthead = (): HTMLElement | null => {
  for (const selector of MASTHEAD_SELECTORS) {
    const element = document.querySelector<HTMLElement>(selector);
    if (element) {
      return element;
    }
  }
  return null;
};

const findElementAfterLogo = (masthead: HTMLElement): HTMLElement | null => {
  for (const selector of MASTHEAD_BRAND_SELECTORS) {
    const element = masthead.querySelector<HTMLElement>(selector);
    if (element) {
      return element;
    }
  }

  return (
    masthead.querySelector<HTMLElement>('.pf-v6-c-masthead__main > :first-child') ??
    masthead.querySelector<HTMLElement>('.co-header > :first-child')
  );
};

const insertBannerRootAfter = (anchor: HTMLElement): HTMLElement => {
  const parent = anchor.parentElement ?? anchor;
  let root = document.getElementById(BANNER_ROOT_ID);

  if (!root) {
    root = document.createElement('div');
    root.id = BANNER_ROOT_ID;
    root.className = 'virt-platform-demo-banner-root virt-platform-demo-banner-root--masthead';
    parent.insertBefore(root, anchor.nextSibling);
  }

  return root;
};

/** Renders the demo scenario switcher in the console masthead, to the right of the logo. */
const ScenarioDemoBannerPortal: FC = () => {
  const [bannerRoot, setBannerRoot] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const attachBannerRoot = (): boolean => {
      const masthead = findMasthead();
      const logoAnchor = masthead ? findElementAfterLogo(masthead) : null;

      if (!logoAnchor) {
        return false;
      }

      setBannerRoot(insertBannerRootAfter(logoAnchor));
      return true;
    };

    if (attachBannerRoot()) {
      return () => {
        document.getElementById(BANNER_ROOT_ID)?.remove();
        setBannerRoot(null);
      };
    }

    const observer = new MutationObserver(() => {
      if (attachBannerRoot()) {
        observer.disconnect();
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      document.getElementById(BANNER_ROOT_ID)?.remove();
      setBannerRoot(null);
    };
  }, []);

  if (!bannerRoot) {
    return null;
  }

  return createPortal(<ScenarioDemoBanner isCompact />, bannerRoot);
};

export default ScenarioDemoBannerPortal;
