import React, { FC } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Content, FormGroup, Radio, Stack, StackItem } from '@patternfly/react-core';

export type LabelCaseVariantResolution = 'merge-with-existing' | 'separate-key';

type LabelCaseVariantChoiceProps = {
  canonicalKey: string;
  onChange: (resolution: LabelCaseVariantResolution) => void;
  rowIndex: number;
  typedKey: string;
  value: LabelCaseVariantResolution | undefined;
};

const LabelCaseVariantChoice: FC<LabelCaseVariantChoiceProps> = ({
  canonicalKey,
  onChange,
  rowIndex,
  typedKey,
  value,
}) => {
  const { t } = useKubevirtTranslation();
  const mergeSelected = value !== 'separate-key';

  return (
    <FormGroup fieldId={`label-case-variant-${rowIndex}`}>
      <Content className="kv-metadata-case-variant-hint" component="p">
        {t(
          'The key {{typed}} matches an existing label key {{canonical}} except for letter case. Choose how to add it.',
          { canonical: canonicalKey, typed: typedKey },
        )}
      </Content>
      <Stack hasGutter>
        <StackItem>
          <Radio
            className="kv-metadata-case-variant-radio"
            id={`label-case-merge-${rowIndex}`}
            isChecked={mergeSelected}
            label={t('Add as another value for {{key}} (recommended)', { key: canonicalKey })}
            name={`label-case-variant-${rowIndex}`}
            onChange={() => onChange('merge-with-existing')}
          />
        </StackItem>
        <StackItem>
          <Radio
            id={`label-case-separate-${rowIndex}`}
            isChecked={value === 'separate-key'}
            label={t('Use a separate Kubernetes key {{key}}', { key: typedKey })}
            name={`label-case-variant-${rowIndex}`}
            onChange={() => onChange('separate-key')}
          />
        </StackItem>
      </Stack>
    </FormGroup>
  );
};

export default LabelCaseVariantChoice;
