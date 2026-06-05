import React, { FC, useMemo } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import {
  Alert,
  AlertVariant,
  Grid,
  GridItem,
  Stack,
  StackItem,
  Title,
} from '@patternfly/react-core';

import { getAutopilotAssetConfigSnapshot } from '../utils/autopilotAssetConfigSnapshots';
import { ResolvedAutopilotAsset } from '../utils/autopilotAssetTypes';
import { AutopilotAssetConfigViewState } from '../utils/getAutopilotAssetConfigViewState';

import AutopilotAssetConfigYamlEditor from './AutopilotAssetConfigYamlEditor';

type AutopilotAssetConfigCompareProps = {
  asset: ResolvedAutopilotAsset;
  isActive: boolean;
  viewState: AutopilotAssetConfigViewState;
};

const AutopilotAssetConfigCompare: FC<AutopilotAssetConfigCompareProps> = ({
  asset,
  isActive,
  viewState,
}) => {
  const { t } = useKubevirtTranslation();
  const snapshot = useMemo(() => getAutopilotAssetConfigSnapshot(asset), [asset]);

  const isApplied = viewState === 'applied';

  return (
    <Stack className="virt-platform-autopilot-asset-config" hasGutter>
      {isApplied && (
        <StackItem>
          <Alert
            className="virt-platform-autopilot-asset-config__applied-alert"
            isInline
            title={t('This configuration is applied on the cluster')}
            variant={AlertVariant.success}
          />
        </StackItem>
      )}
      <StackItem>
        <Grid hasGutter>
          <GridItem md={6} sm={12}>
            <Stack hasGutter>
              <StackItem>
                <Title
                  className="virt-platform-autopilot-asset-config__panel-title"
                  headingLevel="h5"
                  size="md"
                >
                  {t('Current configuration')}
                </Title>
              </StackItem>
              <StackItem>
                <AutopilotAssetConfigYamlEditor
                  content={snapshot.before}
                  isActive={isActive}
                  variant="current"
                />
              </StackItem>
            </Stack>
          </GridItem>
          <GridItem md={6} sm={12}>
            <Stack hasGutter>
              <StackItem>
                <Title
                  className="virt-platform-autopilot-asset-config__panel-title"
                  headingLevel="h5"
                  size="md"
                >
                  {t('Managed by autopilot')}
                </Title>
              </StackItem>
              <StackItem>
                <AutopilotAssetConfigYamlEditor
                  content={snapshot.after}
                  isActive={isActive}
                  variant="managed"
                />
              </StackItem>
            </Stack>
          </GridItem>
        </Grid>
      </StackItem>
    </Stack>
  );
};

export default AutopilotAssetConfigCompare;
