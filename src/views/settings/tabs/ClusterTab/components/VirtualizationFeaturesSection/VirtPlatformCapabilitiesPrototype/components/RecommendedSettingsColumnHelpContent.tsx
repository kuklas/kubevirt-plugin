import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Content, ContentVariants } from '@patternfly/react-core';

type RecommendedSettingsHelpRow = {
  description: string;
  status: string;
};

const RecommendedSettingsColumnHelpContent: FC = () => {
  const { t } = useKubevirtTranslation();

  const rows: RecommendedSettingsHelpRow[] = [
    {
      description: t(
        'All managed recommended settings match. No status is shown when settings are in sync.',
      ),
      status: '—',
    },
    {
      description: t(
        'You chose not to apply recommended settings. Drift from the recommendation is expected and does not require action.',
      ),
      status: t('Custom configuration'),
    },
    {
      description: t('One or more settings differ. Use Apply recommended to realign.'),
      status: t('Out of sync'),
    },
    {
      description: t(
        'Some recommended settings could not be applied. Review settings for details.',
      ),
      status: t('Could not apply'),
    },
    {
      description: t('Recommended settings are applied when installation completes.'),
      status: t('Applying…'),
    },
    {
      description: t('Install operators before recommended settings can be evaluated.'),
      status: '—',
    },
  ];

  return (
    <div className="virt-platform-feature-status-column-help">
      <Content component={ContentVariants.p}>
        {t(
          'Shows recommended settings that need your attention. When settings are in sync, this column is empty.',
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

export default RecommendedSettingsColumnHelpContent;
