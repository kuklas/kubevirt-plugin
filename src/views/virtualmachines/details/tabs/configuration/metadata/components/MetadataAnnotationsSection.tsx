import React, { FC } from 'react';

import { V1VirtualMachine } from '@kubevirt-ui-ext/kubevirt-api/kubevirt';
import { useModal } from '@kubevirt-utils/components/ModalProvider/ModalProvider';
import { documentationURL } from '@kubevirt-utils/constants/documentation';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { Flex, FlexItem, Pagination, PerPageOptions } from '@patternfly/react-core';

import useMetadataAnnotationsState from '../hooks/useMetadataAnnotationsState';

import AddAnnotationsModal from './AddAnnotationsModal';
import MetadataAnnotationsEmptyState from './MetadataAnnotationsEmptyState';
import MetadataAnnotationsTable from './MetadataAnnotationsTable';
import MetadataAnnotationsToolbar from './MetadataAnnotationsToolbar';
import MetadataSectionHeading from './MetadataSectionHeading';

import '../metadata-tab.scss';

const METADATA_TABLE_PER_PAGE_OPTIONS: PerPageOptions[] = [
  { title: '5', value: 5 },
  { title: '10', value: 10 },
  { title: '25', value: 25 },
];

type MetadataAnnotationsSectionProps = {
  onAnnotationsChange: (annotations: Record<string, string>) => Promise<void>;
  onShowSystemMetadata?: () => void;
  showHeadingCountBadge?: boolean;
  showLiteralRows: boolean;
  showSystem?: boolean;
  vm: V1VirtualMachine;
};

const MetadataAnnotationsSection: FC<MetadataAnnotationsSectionProps> = ({
  onAnnotationsChange,
  onShowSystemMetadata,
  showHeadingCountBadge = false,
  showLiteralRows,
  showSystem = false,
  vm,
}) => {
  const { t } = useKubevirtTranslation();
  const { createModal } = useModal();
  const state = useMetadataAnnotationsState({ onAnnotationsChange, showSystem, vm });

  const openAddModal = () =>
    createModal(({ isOpen, onClose }) => (
      <AddAnnotationsModal
        isOpen={isOpen}
        onClose={onClose}
        onSubmit={(nextAnnotations) => onAnnotationsChange(nextAnnotations)}
        vm={vm}
      />
    ));

  const showAnnotationsEmptyState =
    state.clusterUserAnnotationCount === 0 &&
    !(showSystem && state.clusterSystemAnnotationCount > 0);

  return (
    <div className="kv-metadata-section">
      <MetadataSectionHeading
        description={t(
          'Annotations store extra metadata that is not used to select resources. Large values are often stored here.',
        )}
        count={state.clusterAnnotationCount}
        documentationHref={documentationURL.ANNOTATIONS}
        showCountBadge={showHeadingCountBadge}
        systemCreatedCount={state.clusterSystemAnnotationCount}
        title={t('Annotations')}
        userCreatedCount={state.clusterUserAnnotationCount}
      />
      <div
        className={
          showAnnotationsEmptyState
            ? 'kv-metadata-section__body kv-metadata-section__body--annotations-empty'
            : 'kv-metadata-section__body'
        }
      >
        {showAnnotationsEmptyState ? (
          <MetadataAnnotationsEmptyState
            onShowSystemAnnotations={
              onShowSystemMetadata && state.clusterSystemAnnotationCount > 0 && !showSystem
                ? onShowSystemMetadata
                : undefined
            }
            onAddAnnotation={openAddModal}
            systemAnnotationCount={state.clusterSystemAnnotationCount}
          />
        ) : (
          <>
            <MetadataAnnotationsToolbar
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
            <MetadataAnnotationsTable
              onRemoveKeys={state.removeKeys}
              onToggleKey={state.toggleKey}
              pageRows={state.pageRows}
              selectedKeys={state.selectedKeys}
              showLiteralRows={showLiteralRows}
              start={state.start}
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

export default MetadataAnnotationsSection;
