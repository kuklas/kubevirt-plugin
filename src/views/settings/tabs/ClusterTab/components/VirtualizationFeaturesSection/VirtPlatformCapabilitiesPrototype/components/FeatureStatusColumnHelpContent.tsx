import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Content, ContentVariants } from '@patternfly/react-core';

type FeatureStatusHelpRow = {
  description: string;
  status: string;
};

const FeatureStatusColumnHelpContent: FC = () => {
  const { t } = useKubevirtTranslation();

  const rows: FeatureStatusHelpRow[] = [
    {
      description: t('Required operators are healthy and all recommended settings match.'),
      status: `${t('Healthy')} · ${t('In sync')}`,
    },
    {
      description: t(
        'Operators are healthy, but one or more settings differ. Use Apply recommended to realign.',
      ),
      status: `${t('Needs attention')} · ${t('Out of sync')}`,
    },
    {
      description: t(
        'One or more operators failed or are degraded. Expand the feature to review operator status.',
      ),
      status: `${t('Needs attention')} · ${t('Operator failed')}`,
    },
    {
      description: t('Operators are healthy, but some recommended settings could not be applied.'),
      status: `${t('Needs attention')} · ${t('Could not apply')}`,
    },
    {
      description: t('Operators are healthy and recommended settings are being applied.'),
      status: `${t('Needs attention')} · ${t('Applying…')}`,
    },
    {
      description: t(
        'Operators are missing or still installing. Install them from the Installed column.',
      ),
      status: '—',
    },
  ];

  return (
    <div className="virt-platform-feature-status-column-help">
      <Content component={ContentVariants.p}>
        {t(
          'Shows whether required operators are healthy and whether recommended settings match. Install progress is shown in the Installed column.',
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

export default FeatureStatusColumnHelpContent;
