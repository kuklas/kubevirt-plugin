import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Content, ContentVariants } from '@patternfly/react-core';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import {
  getEcosystemStatusColumnIntro,
  getEcosystemStatusFailedDescription,
  getEcosystemStatusSucceededDescription,
} from '../utils/getInventoryCapabilityTerminology';

type EcosystemStatusHelpRow = {
  description: string;
  status: string;
};

const EcosystemStatusColumnHelpContent: FC = () => {
  const { t } = useKubevirtTranslation();
  const { layoutVariantId } = useVirtCapabilityDemo();

  const rows: EcosystemStatusHelpRow[] = [
    {
      description: getEcosystemStatusSucceededDescription(layoutVariantId, t),
      status: t('Succeeded'),
    },
    {
      description: t('One or more operators are still installing.'),
      status: t('Installing'),
    },
    {
      description: getEcosystemStatusFailedDescription(layoutVariantId, t),
      status: t('Failed'),
    },
    {
      description: t('Required operators are not installed yet.'),
      status: t('Not installed'),
    },
  ];

  return (
    <div className="virt-platform-feature-status-column-help">
      <Content component={ContentVariants.p}>
        {getEcosystemStatusColumnIntro(layoutVariantId, t)}
      </Content>
      <table className="virt-platform-feature-status-column-help__table">
        <thead>
          <tr>
            <th scope="col">{t('Status')}</th>
            <th scope="col">{t('Meaning')}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.status}>
              <td>{row.status}</td>
              <td>{row.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default EcosystemStatusColumnHelpContent;
