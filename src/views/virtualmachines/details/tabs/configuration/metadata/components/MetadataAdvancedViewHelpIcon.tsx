import React, { FC } from 'react';

import HelpTextIcon from '@kubevirt-utils/components/HelpTextIcon/HelpTextIcon';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Content, ContentVariants, PopoverPosition } from '@patternfly/react-core';

const MetadataAdvancedViewHelpIcon: FC = () => {
  const { t } = useKubevirtTranslation();

  return (
    <HelpTextIcon
      bodyContent={
        <>
          <Content component={ContentVariants.p}>
            {t(
              'Shows the classic metadata editor with editable label and annotation lists, similar to other OpenShift resource pages.',
            )}
          </Content>
          <Content component={ContentVariants.p}>
            {t('The advanced view also includes system-managed labels and annotations.')}
          </Content>
        </>
      }
      buttonAriaLabel={t('Help for show advanced view')}
      headerContent={t('Show advanced view')}
      position={PopoverPosition.right}
    />
  );
};

export default MetadataAdvancedViewHelpIcon;
