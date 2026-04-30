import React, { FC, useMemo } from 'react';
import { useParams } from 'react-router-dom-v5-compat';

import HorizontalNavbar from '@kubevirt-utils/components/HorizontalNavbar/HorizontalNavbar';
import { SidebarEditorProvider } from '@kubevirt-utils/components/SidebarEditor/SidebarEditorContext';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Stack, StackItem } from '@patternfly/react-core';

import { useWizardVMContext } from '../utils/WizardVMContext';

import { WizardEmptyState } from './components/WizardEmptyState';
import { WizardFooter } from './components/WizardFooter';
import { WizardHeader } from './components/WizardHeader';
import { wizardNavPages } from './tabs';

import './Wizard.scss';

const Wizard: FC = () => {
  const { t } = useKubevirtTranslation();
  const { ns } = useParams<{ ns: string }>();
  const { vm } = useWizardVMContext();

  const wizardPages = useMemo(
    () =>
      wizardNavPages.map((page) =>
        page.href === 'metadata' ? { ...page, title: t('Labels and Annotations') } : page,
      ),
    [t],
  );

  if (!vm) return <WizardEmptyState namespace={ns} />;

  return (
    <SidebarEditorProvider>
      <Stack hasGutter>
        <WizardHeader namespace={ns} />
        <StackItem className="vm-wizard-body" isFilled>
          <HorizontalNavbar loaded pages={wizardPages} vm={vm} />
        </StackItem>
        <WizardFooter namespace={ns} />
      </Stack>
    </SidebarEditorProvider>
  );
};
export default Wizard;
