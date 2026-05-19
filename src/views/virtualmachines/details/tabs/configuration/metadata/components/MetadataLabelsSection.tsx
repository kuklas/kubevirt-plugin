import React, { FC, useCallback } from 'react';
import { useNavigate } from 'react-router-dom-v5-compat';

import { V1VirtualMachine } from '@kubevirt-ui-ext/kubevirt-api/kubevirt';
import { useModal } from '@kubevirt-utils/components/ModalProvider/ModalProvider';
import { documentationURL } from '@kubevirt-utils/constants/documentation';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { getNamespace } from '@kubevirt-utils/resources/shared';
import { getCluster } from '@multicluster/helpers/selectors';
import {
  Button,
  ButtonVariant,
  Flex,
  FlexItem,
  Pagination,
  PerPageOptions,
} from '@patternfly/react-core';
import { buildVirtualMachineLabelSearchUrl } from '@virtualmachines/search/utils/buildVirtualMachineLabelSearchUrl';

import useMetadataLabelsState from '../hooks/useMetadataLabelsState';

import AddLabelsModal from './AddLabelsModal';
import MetadataLabelsEmptyState from './MetadataLabelsEmptyState';
import MetadataLabelsTable from './MetadataLabelsTable';
import MetadataSectionCard from './MetadataSectionCard';
import MetadataSectionHeading from './MetadataSectionHeading';

import '../metadata-tab.scss';

const METADATA_TABLE_PER_PAGE_OPTIONS: PerPageOptions[] = [
  { title: '5', value: 5 },
  { title: '10', value: 10 },
  { title: '25', value: 25 },
];

type MetadataLabelsSectionProps = {
  namespaceLabels?: Record<string, string>;
  onLabelsChange: (labels: Record<string, string>) => Promise<void>;
  onShowAdvancedView?: () => void;
  showHeadingCountBadge?: boolean;
  showLiteralRows: boolean;
  showSystem?: boolean;
  vm: V1VirtualMachine;
};

const MetadataLabelsSection: FC<MetadataLabelsSectionProps> = ({
  namespaceLabels,
  onLabelsChange,
  onShowAdvancedView,
  showHeadingCountBadge = false,
  showLiteralRows,
  showSystem = false,
  vm,
}) => {
  const { t } = useKubevirtTranslation();
  const navigate = useNavigate();
  const { createModal } = useModal();
  const state = useMetadataLabelsState({ onLabelsChange, showSystem, vm });

  const onSearchForLabel = useCallback(
    (labelKey: string, labelValue: string) => {
      navigate(
        buildVirtualMachineLabelSearchUrl({
          cluster: getCluster(vm),
          labelKey,
          labelValue,
          namespace: getNamespace(vm),
        }),
      );
    },
    [navigate, vm],
  );

  const openAddModal = () =>
    createModal(({ isOpen, onClose }) => (
      <AddLabelsModal
        existingLabelKeys={Object.keys(namespaceLabels ?? {})}
        isOpen={isOpen}
        onClose={onClose}
        onSubmit={(nextLabels) => onLabelsChange(nextLabels)}
        vm={vm}
      />
    ));

  const showLabelsEmptyState =
    state.userLabelCount === 0 && !(showSystem && state.systemLabelCount > 0);

  return (
    <MetadataSectionCard
      bodyClassName={
        showLabelsEmptyState
          ? 'kv-metadata-section__body kv-metadata-section__body--labels-empty'
          : 'kv-metadata-section__body'
      }
      heading={
        <MetadataSectionHeading
          action={
            !showLabelsEmptyState ? (
              <Button onClick={openAddModal} variant={ButtonVariant.primary}>
                {t('Add label')}
              </Button>
            ) : undefined
          }
          count={state.labelCount}
          description={t('Labels can be used to organize and categorize VMs.')}
          documentationHref={documentationURL.LABELS}
          showCountBadge={showHeadingCountBadge}
          systemCreatedCount={state.systemLabelCount}
          title={t('Labels')}
          userCreatedCount={state.userLabelCount}
        />
      }
    >
      {showLabelsEmptyState ? (
        <MetadataLabelsEmptyState
          onShowAdvancedView={
            onShowAdvancedView && state.actualSystemLabelCount > 0 ? onShowAdvancedView : undefined
          }
          onAddLabel={openAddModal}
          systemLabelCount={state.actualSystemLabelCount}
        />
      ) : (
        <>
          <MetadataLabelsTable
            onRemoveKeys={state.removeKeys}
            onSearchForLabel={onSearchForLabel}
            pageRows={state.pageRows}
            showLiteralRows={showLiteralRows}
          />
          {state.showPagination && (
            <Flex
              className="kv-metadata-table-pagination"
              justifyContent={{ default: 'justifyContentFlexEnd' }}
            >
              <FlexItem>
                <Pagination
                  onPerPageSelect={(_e, nextPerPage) => {
                    state.setPerPage(nextPerPage);
                    state.setPage(1);
                  }}
                  isLastFullPageShown
                  itemCount={state.totalItems}
                  onSetPage={(_e, nextPage) => state.setPage(nextPage)}
                  page={state.page}
                  perPage={state.perPage}
                  perPageOptions={METADATA_TABLE_PER_PAGE_OPTIONS}
                />
              </FlexItem>
            </Flex>
          )}
        </>
      )}
    </MetadataSectionCard>
  );
};

export default MetadataLabelsSection;
