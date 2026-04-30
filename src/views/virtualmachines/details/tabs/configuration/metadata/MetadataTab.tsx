import React, { FC, useMemo, useState } from 'react';

import SearchItem from '@kubevirt-utils/components/SearchItem/SearchItem';
import SidebarEditor from '@kubevirt-utils/components/SidebarEditor/SidebarEditor';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import useKubevirtWatchResource from '@kubevirt-utils/hooks/useKubevirtWatchResource/useKubevirtWatchResource';
import { NamespaceModel } from '@kubevirt-utils/models';
import { getNamespace } from '@kubevirt-utils/resources/shared';
import { PATHS_TO_HIGHLIGHT } from '@kubevirt-utils/resources/vm/utils/constants';
import { getCluster } from '@multicluster/helpers/selectors';
import {
  getGroupVersionKindForModel,
  K8sResourceCommon,
} from '@openshift-console/dynamic-plugin-sdk';
import { PageSection, Switch, Title } from '@patternfly/react-core';

import { onSubmitYAML, updateAnnotation, updateLabels } from '../details/utils/utils';
import { ConfigurationInnerTabProps } from '../utils/types';

import MetadataAnnotationsSection from './components/MetadataAnnotationsSection';
import MetadataLabelsSection from './components/MetadataLabelsSection';
import MetadataSimpleMetadataView from './components/MetadataSimpleMetadataView';

import './metadata-tab.scss';

const MetadataTab: FC<ConfigurationInnerTabProps> = ({ vm }) => {
  const { t } = useKubevirtTranslation();
  const [showLegacyMetadataEditor, setShowLegacyMetadataEditor] = useState(false);

  const nsWatch = useMemo(
    () => ({
      cluster: getCluster(vm),
      groupVersionKind: getGroupVersionKindForModel(NamespaceModel),
      isList: false,
      name: getNamespace(vm),
      namespaced: false,
    }),
    [vm],
  );

  const [namespace] = useKubevirtWatchResource<K8sResourceCommon>(nsWatch);
  const namespaceLabels = namespace?.metadata?.labels as Record<string, string> | undefined;

  if (!vm) {
    return null;
  }

  return (
    <SidebarEditor
      onResourceUpdate={onSubmitYAML}
      pathsToHighlight={PATHS_TO_HIGHLIGHT.METADATA_TAB}
      resource={vm}
    >
      {(resource) => (
        <PageSection>
          <Title headingLevel="h2">
            <SearchItem id="metadata">{t('Labels and Annotations')}</SearchItem>
          </Title>
          <div className="kv-metadata-top-switches">
            <Switch
              id="kv-metadata-show-advanced"
              isChecked={showLegacyMetadataEditor}
              label={t('Show advanced view (including system-managed)')}
              onChange={(_event, checked) => setShowLegacyMetadataEditor(checked)}
            />
          </div>
          {showLegacyMetadataEditor ? (
            <MetadataSimpleMetadataView vm={resource} />
          ) : (
            <>
              <MetadataLabelsSection
                onLabelsChange={(nextLabels) =>
                  updateLabels(resource, nextLabels).then(() => undefined)
                }
                namespaceLabels={namespaceLabels}
                showLiteralRows={false}
                vm={resource}
              />
              <div className="kv-metadata-section-spacer" />
              <MetadataAnnotationsSection
                onAnnotationsChange={(nextAnn) =>
                  updateAnnotation(resource, nextAnn).then(() => undefined)
                }
                showLiteralRows={false}
                vm={resource}
              />
            </>
          )}
        </PageSection>
      )}
    </SidebarEditor>
  );
};

export default MetadataTab;
