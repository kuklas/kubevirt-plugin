import React, { FC, Suspense, useState } from 'react';

import Loading from '@kubevirt-utils/components/Loading/Loading';
import { ResourceYAMLEditor } from '@openshift-console/dynamic-plugin-sdk';
import { Bullseye } from '@patternfly/react-core';
import { NavPageComponentProps } from '@virtualmachines/details/utils/types';

import VirtualMachineYAMLHighlightedEditor from './VirtualMachineYAMLHighlightedEditor';
import {
  KV_VM_YAML_HIGHLIGHT_SESSION_KEY,
  VM_YAML_HIGHLIGHT_METADATA_ANNOTATIONS,
  VM_YAML_HIGHLIGHT_METADATA_LABELS,
} from './vmYamlHighlightSession';

import './virtual-machine-yaml-page.scss';

const readHighlightPathsFromSession = (): string[] => {
  if (typeof sessionStorage === 'undefined') {
    return [];
  }
  const raw = sessionStorage.getItem(KV_VM_YAML_HIGHLIGHT_SESSION_KEY);
  if (raw === VM_YAML_HIGHLIGHT_METADATA_LABELS || raw === VM_YAML_HIGHLIGHT_METADATA_ANNOTATIONS) {
    sessionStorage.removeItem(KV_VM_YAML_HIGHLIGHT_SESSION_KEY);
    return [raw];
  }
  return [];
};

const VirtualMachineYAMLPage: FC<NavPageComponentProps> = (props) => {
  const { obj: vm } = props;
  const [highlightPaths] = useState(readHighlightPathsFromSession);

  const loading = (
    <Bullseye>
      <Loading />
    </Bullseye>
  );

  if (!vm) {
    return loading;
  }

  if (highlightPaths.length > 0) {
    return <VirtualMachineYAMLHighlightedEditor pathsToHighlight={highlightPaths} vm={vm} />;
  }

  return (
    <Suspense fallback={loading}>
      <div className="VirtualMachineYAML--main">
        <ResourceYAMLEditor initialResource={vm} />
      </div>
    </Suspense>
  );
};

export default VirtualMachineYAMLPage;
