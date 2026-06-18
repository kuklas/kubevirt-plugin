import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Content, ContentVariants } from '@patternfly/react-core';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import {
  getOperatorStatusColumnIntro,
  getOperatorStatusFailedDescription,
  getOperatorStatusReadyDescription,
} from '../utils/getInventoryCapabilityTerminology';

type OperatorStatusHelpRow = {
  description: string;
  status: string;
};

const OperatorStatusColumnHelpContent: FC = () => {
  const { t } = useKubevirtTranslation();
  const { layoutVariantId } = useVirtCapabilityDemo();

  const rows: OperatorStatusHelpRow[] = [
    {
      description: getOperatorStatusReadyDescription(layoutVariantId, t),
      status: t('Ready'),
    },
    {
      description: t('One or more operators are still installing.'),
      status: t('Installing'),
    },
    {
      description: getOperatorStatusFailedDescription(layoutVariantId, t),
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
        {getOperatorStatusColumnIntro(layoutVariantId, t)}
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

export default OperatorStatusColumnHelpContent;
