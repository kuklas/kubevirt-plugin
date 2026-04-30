import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Button, ButtonVariant } from '@patternfly/react-core';

import { formatLiteralYamlKeyValue } from '../utils/formatLiteralYamlKeyValue';

import '../metadata-tab.scss';

type MetadataLabelSearchClickTargetProps = {
  display: 'literal' | 'value';
  labelKey: string;
  labelValue: string;
  onSearchForLabel?: (key: string, value: string) => void;
};

const MetadataLabelSearchClickTarget: FC<MetadataLabelSearchClickTargetProps> = ({
  display,
  labelKey,
  labelValue,
  onSearchForLabel,
}) => {
  const { t } = useKubevirtTranslation();

  const text = display === 'literal' ? formatLiteralYamlKeyValue(labelKey, labelValue) : labelValue;

  if (!onSearchForLabel) {
    return <>{text}</>;
  }

  return (
    <Button
      aria-label={t('Find virtual machines with label {{labelKey}}={{labelValue}}', {
        labelKey,
        labelValue,
      })}
      className={
        display === 'literal'
          ? 'kv-metadata-label-value-link kv-metadata-literal-line'
          : 'kv-metadata-label-value-link'
      }
      isInline
      onClick={() => onSearchForLabel(labelKey, labelValue)}
      variant={ButtonVariant.link}
    >
      {text}
    </Button>
  );
};

export default MetadataLabelSearchClickTarget;
