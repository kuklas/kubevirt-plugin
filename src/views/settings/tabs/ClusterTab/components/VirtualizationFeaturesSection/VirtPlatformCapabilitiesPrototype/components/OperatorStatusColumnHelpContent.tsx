import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Content, ContentVariants } from '@patternfly/react-core';

type OperatorStatusHelpRow = {
  description: string;
  status: string;
};

const OperatorStatusColumnHelpContent: FC = () => {
  const { t } = useKubevirtTranslation();

  const rows: OperatorStatusHelpRow[] = [
    {
      description: t('All required operators are installed and healthy.'),
      status: t('Healthy'),
    },
    {
      description: t(
        'One or more operators failed, are degraded, or are still installing. Expand the feature for details.',
      ),
      status: t('Needs attention'),
    },
    {
      description: t(
        'Operators are not installed yet. Install progress is shown in the Installed column.',
      ),
      status: '—',
    },
  ];

  return (
    <div className="virt-platform-feature-status-column-help">
      <Content component={ContentVariants.p}>
        {t(
          'Shows whether required operators for this feature are healthy. Install progress is shown in the Installed column.',
        )}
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
