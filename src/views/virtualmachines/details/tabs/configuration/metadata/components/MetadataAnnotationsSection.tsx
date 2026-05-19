import React, { FC } from 'react';

import { V1VirtualMachine } from '@kubevirt-ui-ext/kubevirt-api/kubevirt';
import { useModal } from '@kubevirt-utils/components/ModalProvider/ModalProvider';
import { documentationURL } from '@kubevirt-utils/constants/documentation';
import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import {
  Button,
  ButtonVariant,
  Flex,
  FlexItem,
  Pagination,
  PerPageOptions,
} from '@patternfly/react-core';

import useMetadataAnnotationsState from '../hooks/useMetadataAnnotationsState';

import AddAnnotationsModal from './AddAnnotationsModal';
import MetadataAnnotationsEmptyState from './MetadataAnnotationsEmptyState';
import MetadataAnnotationsTable from './MetadataAnnotationsTable';
import MetadataSectionCard from './MetadataSectionCard';
import MetadataSectionHeading from './MetadataSectionHeading';

import '../metadata-tab.scss';

const METADATA_TABLE_PER_PAGE_OPTIONS: PerPageOptions[] = [
  { title: '5', value: 5 },
  { title: '10', value: 10 },
  { title: '25', value: 25 },
];

type MetadataAnnotationsSectionProps = {
  onAnnotationsChange: (annotations: Record<string, string>) => Promise<void>;
  onShowAdvancedView?: () => void;
  showHeadingCountBadge?: boolean;
  showLiteralRows: boolean;
  showSystem?: boolean;
  vm: V1VirtualMachine;
};

const MetadataAnnotationsSection: FC<MetadataAnnotationsSectionProps> = ({
  onAnnotationsChange,
  onShowAdvancedView,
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
    <MetadataSectionCard
      bodyClassName={
        showAnnotationsEmptyState
          ? 'kv-metadata-section__body kv-metadata-section__body--annotations-empty'
          : 'kv-metadata-section__body'
      }
      heading={
        <MetadataSectionHeading
          action={
            !showAnnotationsEmptyState ? (
              <Button onClick={openAddModal} variant={ButtonVariant.primary}>
                {t('Add annotation')}
              </Button>
            ) : undefined
          }
          description={t(
            'Annotations store extra metadata. Unlike labels, they cannot select resources and suit larger values or configuration details.',
          )}
          count={state.clusterAnnotationCount}
          documentationHref={documentationURL.ANNOTATIONS}
          showCountBadge={showHeadingCountBadge}
          systemCreatedCount={state.clusterSystemAnnotationCount}
          title={t('Annotations')}
          userCreatedCount={state.clusterUserAnnotationCount}
        />
      }
    >
      {showAnnotationsEmptyState ? (
        <MetadataAnnotationsEmptyState
          onShowAdvancedView={
            onShowAdvancedView && state.clusterSystemAnnotationCount > 0
              ? onShowAdvancedView
              : undefined
          }
          onAddAnnotation={openAddModal}
          systemAnnotationCount={state.clusterSystemAnnotationCount}
        />
      ) : (
        <>
          <MetadataAnnotationsTable
            onRemoveKeys={state.removeKeys}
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

export default MetadataAnnotationsSection;
