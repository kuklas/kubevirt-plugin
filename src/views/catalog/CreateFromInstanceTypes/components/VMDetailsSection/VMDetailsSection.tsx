import React, { FC } from 'react';

import { useInstanceTypeVMStore } from '@catalog/CreateFromInstanceTypes/state/useInstanceTypeVMStore';
import { instanceTypeActionType } from '@catalog/CreateFromInstanceTypes/state/utils/types';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Checkbox, Grid, GridItem, Stack, StackItem } from '@patternfly/react-core';

import DetailsLeftGrid, { DetailsLeftGridProps } from './components/DetailsLeftGrid';
import DetailsRightGrid from './components/DetailsRightGrid';

import './VMDetailsSection.scss';

const VMDetailsSection: FC<DetailsLeftGridProps> = (props) => {
  const { t } = useKubevirtTranslation();
  const { instanceTypeVMState, setInstanceTypeVMState, vmNamespaceTarget } =
    useInstanceTypeVMStore();

  return (
    <div className="instancetypes-vm-details-section instancetypes-vm-details-body">
      <Stack hasGutter>
        <StackItem>
          <Grid hasGutter>
            <GridItem span={5}>
              <DetailsLeftGrid {...props} />
            </GridItem>
            <GridItem span={1}>{/* Spacer */}</GridItem>
            <GridItem span={6}>
              <DetailsRightGrid />
            </GridItem>
          </Grid>
        </StackItem>
        <StackItem>
          <Checkbox
            onChange={(_event, checked) =>
              setInstanceTypeVMState({
                payload: checked,
                type: instanceTypeActionType.setInheritNamespaceMetadata,
              })
            }
            id="instancetypes-inherit-namespace-metadata"
            isChecked={instanceTypeVMState.inheritNamespaceMetadata}
            isDisabled={!vmNamespaceTarget}
            label={t('Inherit labels and annotations from the namespace')}
          />
        </StackItem>
      </Stack>
    </div>
  );
};

export default VMDetailsSection;
