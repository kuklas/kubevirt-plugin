import React, { FC, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

import ScenarioDemoBanner from './ScenarioDemoBanner';

const BANNER_ROOT_ID = 'virt-platform-demo-banner-root';

const MASTHEAD_SELECTORS = [
  '.pf-v6-c-masthead',
  '.co-masthead',
  'header.pf-v6-c-masthead',
  '#page-main-header',
  '.co-global-header',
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

const getBannerMountParent = (): { insertBefore: Node | null; parent: HTMLElement } | null => {
  const masthead = findMasthead();
  if (masthead?.parentElement) {
    return { insertBefore: masthead, parent: masthead.parentElement };
  }

  if (document.body) {
    return { insertBefore: document.body.firstChild, parent: document.body };
  }

  return null;
};

/** Renders the demo banner in the console shell, directly above the masthead. */
const ScenarioDemoBannerPortal: FC = () => {
  const [bannerRoot, setBannerRoot] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const attachBannerRoot = (): boolean => {
      const mountTarget = getBannerMountParent();
      if (!mountTarget) {
        return false;
      }

      const { insertBefore, parent } = mountTarget;
      let root = document.getElementById(BANNER_ROOT_ID);

      if (!root) {
        root = document.createElement('div');
        root.id = BANNER_ROOT_ID;
        root.className = 'virt-platform-demo-banner-root';
        if (insertBefore) {
          parent.insertBefore(root, insertBefore);
        } else {
          parent.appendChild(root);
        }
      }

      setBannerRoot(root);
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

  return createPortal(<ScenarioDemoBanner />, bannerRoot);
};

export default ScenarioDemoBannerPortal;
