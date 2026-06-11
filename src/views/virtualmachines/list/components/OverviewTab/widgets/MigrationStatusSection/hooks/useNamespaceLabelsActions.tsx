import React, { useCallback, useMemo } from 'react';

import { modelToGroupVersionKind, NamespaceModel } from '@kubevirt-ui-ext/kubevirt-api/console';
import { LabelsModal } from '@kubevirt-utils/components/LabelsModal/LabelsModal';
import { useModal } from '@kubevirt-utils/components/ModalProvider/ModalProvider';
import useKubevirtWatchResource from '@kubevirt-utils/hooks/useKubevirtWatchResource/useKubevirtWatchResource';
import { asAccessReview } from '@kubevirt-utils/resources/shared';
import { kubevirtK8sPatch } from '@multicluster/k8sRequests';
import { K8sResourceCommon } from '@openshift-console/dynamic-plugin-sdk';
import { useFleetAccessReview } from '@stolostron/multicluster-sdk';

import NamespaceLabelsModal from '../components/NamespaceLabelsModal';

type UseNamespaceLabelsActionsProps = {
  cluster?: string;
  namespace: string;
};

const useNamespaceLabelsActions = ({ cluster, namespace }: UseNamespaceLabelsActionsProps) => {
  const { createModal } = useModal();
  const [namespaceResource, loaded, error] = useKubevirtWatchResource<K8sResourceCommon>({
    cluster,
    groupVersionKind: modelToGroupVersionKind(NamespaceModel),
    isList: false,
    name: namespace,
    namespaced: false,
  });

  const accessReview = useMemo(
    () => (namespaceResource ? asAccessReview(NamespaceModel, namespaceResource, 'patch') : null),
    [namespaceResource],
  );
  const [canPatchNamespace, canPatchLoaded] = useFleetAccessReview(accessReview ?? {});

  const labels = namespaceResource?.metadata?.labels;
  const canEditLabels = canPatchLoaded && canPatchNamespace && Boolean(namespaceResource);

  const openEditLabelsModal = useCallback(() => {
    if (!namespaceResource) {
      return;
    }

    createModal(({ isOpen, onClose }) => (
      <LabelsModal
        onLabelsSubmit={(updatedLabels) =>
          kubevirtK8sPatch({
            cluster,
            data: [
              {
                op: 'replace',
                path: '/metadata/labels',
                value: updatedLabels,
              },
            ],
            model: NamespaceModel,
            resource: namespaceResource,
          })
        }
        isOpen={isOpen}
        obj={namespaceResource}
        onClose={onClose}
      />
    ));
  }, [cluster, createModal, namespaceResource]);

  const openViewLabelsModal = useCallback(() => {
    createModal(({ isOpen, onClose }) => (
      <NamespaceLabelsModal
        onEditClick={
          canEditLabels
            ? () => {
                onClose();
                openEditLabelsModal();
              }
            : undefined
        }
        cluster={cluster}
        isOpen={isOpen}
        labels={labels}
        namespace={namespace}
        onClose={onClose}
      />
    ));
  }, [canEditLabels, cluster, createModal, labels, namespace, openEditLabelsModal]);

  return {
    canEditLabels,
    error,
    labels,
    loaded,
    openEditLabelsModal,
    openViewLabelsModal,
  };
};

export default useNamespaceLabelsActions;
