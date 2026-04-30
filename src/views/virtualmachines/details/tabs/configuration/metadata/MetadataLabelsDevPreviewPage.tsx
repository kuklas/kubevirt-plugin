import React, { FC, useCallback, useState } from 'react';

import { V1VirtualMachine } from '@kubevirt-ui-ext/kubevirt-api/kubevirt';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import {
  Alert,
  AlertVariant,
  ExpandableSection,
  PageSection,
  Stack,
  StackItem,
  Switch,
  Title,
} from '@patternfly/react-core';

import MetadataLabelsSection from './components/MetadataLabelsSection';

import './metadata-tab.scss';

const createDevPreviewVm = (): V1VirtualMachine => ({
  apiVersion: 'kubevirt.io/v1',
  kind: 'VirtualMachine',
  metadata: {
    annotations: {},
    labels: {},
    name: 'dev-preview',
    namespace: 'default',
  },
  spec: {
    template: {
      metadata: {},
      spec: {
        domain: {
          devices: {},
        },
      },
    },
  },
});

/**
 * Dev-only route (see virtualmachines/extensions). Typical URL while `npm run dev` + local console:
 * `/k8s/all-namespaces/kubevirt.io~v1~VirtualMachine/metadata-dev-preview`
 * (or `.../all-clusters/...` on multicluster). Labels start empty so dev sample data can fill the table.
 */
const MetadataLabelsDevPreviewPage: FC = () => {
  const { t } = useKubevirtTranslation();
  const [vm, setVm] = useState<V1VirtualMachine>(() => createDevPreviewVm());
  const [showSystem, setShowSystem] = useState(false);
  const [showLiteralRows, setShowLiteralRows] = useState(false);

  const onLabelsChange = useCallback(async (labels: Record<string, string>) => {
    setVm((prev) => ({
      ...prev,
      metadata: {
        ...prev.metadata,
        labels,
      },
    }));
  }, []);

  return (
    <PageSection>
      <Stack hasGutter>
        <StackItem>
          <Alert isInline title={t('Development preview')} variant={AlertVariant.info}>
            {t(
              'This page is only in development plugin builds. Open a URL that ends with {{pathSuffix}} (for example all-namespaces or all-clusters). Label changes stay in local preview state and are not sent to the cluster.',
              {
                pathSuffix: 'kubevirt.io~v1~VirtualMachine/metadata-dev-preview',
              },
            )}
          </Alert>
        </StackItem>
        <StackItem>
          <Title headingLevel="h1">{t('Labels (development preview)')}</Title>
        </StackItem>
        <StackItem>
          <ExpandableSection
            className="kv-metadata-advanced-view"
            data-test-id="kv-metadata-dev-advanced-view"
            isIndented
            toggleText={t('Advanced view settings')}
          >
            <Stack className="kv-metadata-advanced-view__switches" hasGutter>
              <StackItem>
                <Switch
                  id="kv-metadata-dev-show-system"
                  isChecked={showSystem}
                  label={t('Show system-managed metadata')}
                  onChange={(_event, checked) => setShowSystem(checked)}
                />
              </StackItem>
              <StackItem>
                <Switch
                  id="kv-metadata-dev-show-as-yaml"
                  isChecked={showLiteralRows}
                  label={t('Show as in YAML')}
                  onChange={(_event, checked) => setShowLiteralRows(checked)}
                />
              </StackItem>
            </Stack>
          </ExpandableSection>
          <MetadataLabelsSection
            namespaceLabels={undefined}
            onLabelsChange={onLabelsChange}
            onShowSystemMetadata={() => setShowSystem(true)}
            showHeadingCountBadge
            showLiteralRows={showLiteralRows}
            showSystem={showSystem}
            vm={vm}
          />
        </StackItem>
      </Stack>
    </PageSection>
  );
};

export default MetadataLabelsDevPreviewPage;
