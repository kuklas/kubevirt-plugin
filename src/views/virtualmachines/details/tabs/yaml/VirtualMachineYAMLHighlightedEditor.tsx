import React, { FC, Suspense, useEffect, useState } from 'react';
import { dump, load } from 'js-yaml';

import { V1VirtualMachine } from '@kubevirt-ui-ext/kubevirt-api/kubevirt';
import Loading from '@kubevirt-utils/components/Loading/Loading';
import { useEditorHighlighter } from '@kubevirt-utils/components/SidebarEditor/useEditorHighlighter';
import { YAMLEditor } from '@openshift-console/dynamic-plugin-sdk';
import { Bullseye } from '@patternfly/react-core';

import { onSubmitYAML } from '../configuration/details/utils/utils';

const YAML_DUMP_OPTS = { forceQuotes: true, skipInvalid: true } as const;

/**
 * js-yaml `dump` omits undefined keys, so `metadata.labels` may be absent from the string even
 * when the user navigated from Labels → View in YAML. Line-based fold/unfold then has no anchor.
 */
const dumpVmForHighlightPaths = (vmResource: V1VirtualMachine, paths: string[]): string => {
  const metadata = { ...(vmResource.metadata ?? {}) };

  if (paths.includes('metadata.labels') && metadata.labels === undefined) {
    metadata.labels = {};
  }
  if (paths.includes('metadata.annotations') && metadata.annotations === undefined) {
    metadata.annotations = {};
  }

  return dump(
    {
      ...vmResource,
      metadata,
    },
    YAML_DUMP_OPTS,
  );
};

type VirtualMachineYAMLHighlightedEditorProps = {
  pathsToHighlight: string[];
  vm: V1VirtualMachine;
};

const VirtualMachineYAMLHighlightedEditor: FC<VirtualMachineYAMLHighlightedEditorProps> = ({
  pathsToHighlight,
  vm,
}) => {
  const [yaml, setYaml] = useState(() => dumpVmForHighlightPaths(vm, pathsToHighlight));
  const editorRef = useEditorHighlighter(yaml, pathsToHighlight, true);

  useEffect(() => {
    setYaml(dumpVmForHighlightPaths(vm, pathsToHighlight));
    // Only re-serialize when the server revision changes (not on every parent re-render).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vm?.metadata?.resourceVersion, pathsToHighlight]);

  const loading = (
    <Bullseye>
      <Loading />
    </Bullseye>
  );

  return (
    <Suspense fallback={loading}>
      <div className="VirtualMachineYAML--main">
        <YAMLEditor
          minHeight="calc(100vh - 16rem)"
          onChange={(next) => setYaml(next)}
          onSave={() => onSubmitYAML(load(yaml) as V1VirtualMachine)}
          ref={editorRef}
          value={yaml}
        />
      </div>
    </Suspense>
  );
};

export default VirtualMachineYAMLHighlightedEditor;
