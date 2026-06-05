import React, { FC, Suspense } from 'react';

import Loading from '@kubevirt-utils/components/Loading/Loading';
import { YAMLEditor } from '@openshift-console/dynamic-plugin-sdk';

const EDITOR_MIN_HEIGHT = '220px';

type AutopilotAssetConfigYamlEditorProps = {
  content: string;
  isActive: boolean;
  variant: 'current' | 'managed';
};

/** Read-only console YAML editor in a bordered panel (modal-safe top-level styles). */
const AutopilotAssetConfigYamlEditor: FC<AutopilotAssetConfigYamlEditorProps> = ({
  content,
  isActive,
  variant,
}) => {
  const panelClass = `virt-platform-autopilot-asset-config__editor-panel virt-platform-autopilot-asset-config__editor-panel--${variant}`;

  if (!isActive) {
    return <div aria-hidden="true" className={panelClass} />;
  }

  return (
    <div className={panelClass}>
      <Suspense fallback={<Loading />}>
        <YAMLEditor
          minHeight={EDITOR_MIN_HEIGHT}
          options={{ readOnly: true, scrollBeyondLastLine: false }}
          value={content}
        />
      </Suspense>
    </div>
  );
};

export default AutopilotAssetConfigYamlEditor;
