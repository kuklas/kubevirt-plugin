import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Content, ContentVariants } from '@patternfly/react-core';

const ConfigurationColumnHelpContent: FC = () => {
  const { t } = useKubevirtTranslation();

  return (
    <div className="virt-platform-feature-status-column-help">
      <Content component={ContentVariants.p}>
        {t(
          'Shows the configuration policy for this feature. Recommended means OpenShift Virtualization maintains settings. Manual means you manage configuration for all operators. Mixed means some operators use recommended configuration and others use custom configuration. Change policy per operator from the operator row actions menu.',
        )}
      </Content>
      <table className="virt-platform-feature-status-column-help__table">
        <thead>
          <tr>
            <th scope="col">{t('Mode')}</th>
            <th scope="col">{t('Meaning')}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>{t('Recommended')}</td>
            <td>
              {t(
                'OpenShift Virtualization maintains and applies recommended settings for this feature.',
              )}
            </td>
          </tr>
          <tr>
            <td>{t('Mixed')}</td>
            <td>
              {t(
                'Operators in this feature use different configuration policies. Expand the feature to manage each operator.',
              )}
            </td>
          </tr>
          <tr>
            <td>{t('Manual')}</td>
            <td>
              {t(
                'You manage configuration for all operators in this feature. Change policy per operator from the operator row actions menu.',
              )}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default ConfigurationColumnHelpContent;
