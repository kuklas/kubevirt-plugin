import React, { FC, useCallback } from 'react';
import { useNavigate } from 'react-router-dom-v5-compat';

import { V1VirtualMachine } from '@kubevirt-ui-ext/kubevirt-api/kubevirt';
import { useModal } from '@kubevirt-utils/components/ModalProvider/ModalProvider';
import { documentationURL } from '@kubevirt-utils/constants/documentation';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { getNamespace } from '@kubevirt-utils/resources/shared';
import { getCluster } from '@multicluster/helpers/selectors';
import { Flex, FlexItem, Pagination, PerPageOptions } from '@patternfly/react-core';
import { buildVirtualMachineLabelSearchUrl } from '@virtualmachines/search/utils/buildVirtualMachineLabelSearchUrl';

import useMetadataLabelsState from '../hooks/useMetadataLabelsState';

import AddLabelsModal from './AddLabelsModal';
import MetadataLabelsEmptyState from './MetadataLabelsEmptyState';
import MetadataLabelsTable from './MetadataLabelsTable';
import MetadataLabelsToolbar from './MetadataLabelsToolbar';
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
  onShowSystemMetadata?: () => void;
  showHeadingCountBadge?: boolean;
  showLiteralRows: boolean;
  showSystem?: boolean;
  vm: V1VirtualMachine;
};

const MetadataLabelsSection: FC<MetadataLabelsSectionProps> = ({
  namespaceLabels,
  onLabelsChange,
  onShowSystemMetadata,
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
    <div className="kv-metadata-section">
      <MetadataSectionHeading
        description={t(
          'Labels identify and filter resources. System labels are set by OpenShift Virtualization; other labels may come from the project or be added by you.',
        )}
        count={state.labelCount}
        documentationHref={documentationURL.LABELS}
        showCountBadge={showHeadingCountBadge}
        systemCreatedCount={state.systemLabelCount}
        title={t('Labels')}
        userCreatedCount={state.userLabelCount}
      />
      <div
        className={
          showLabelsEmptyState
            ? 'kv-metadata-section__body kv-metadata-section__body--labels-empty'
            : 'kv-metadata-section__body'
        }
      >
        {showLabelsEmptyState ? (
          <MetadataLabelsEmptyState
            onShowSystemLabels={
              onShowSystemMetadata && state.systemLabelCount > 0 && !showSystem
                ? onShowSystemMetadata
                : undefined
            }
            onAddLabel={openAddModal}
            systemLabelCount={state.systemLabelCount}
          />
        ) : (
          <>
            <MetadataLabelsToolbar
              filter={state.filter}
              headerSelectRef={state.headerSelectRef}
              onAddClick={openAddModal}
              onFilterChange={state.handleFilterChange}
              onRemoveSelected={() => state.removeKeys([...state.selectedKeys])}
              onToggleSelectAllPage={state.toggleSelectAllPage}
              page={state.page}
              pageAllSelected={state.pageAllSelected}
              pageSomeSelected={state.pageSomeSelected}
              perPage={state.perPage}
              selectedKeysCount={state.selectedKeys.size}
              totalItems={state.totalItems}
            />
            <MetadataLabelsTable
              isGroupExpanded={state.isGroupExpanded}
              onRemoveKeys={state.removeKeys}
              onSearchForLabel={onSearchForLabel}
              onToggleKey={state.toggleKey}
              onToggleLabelGroupKeys={state.toggleLabelGroupKeys}
              pageRows={state.pageRows}
              selectedKeys={state.selectedKeys}
              setSystemExpanded={state.setSystemExpanded}
              showLiteralRows={showLiteralRows}
              start={state.start}
              systemExpanded={state.systemExpanded}
              toggleGroupExpanded={state.toggleGroupExpanded}
            />
            {state.totalItems > 0 && (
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
      </div>
    </div>
  );
};

export default MetadataLabelsSection;
