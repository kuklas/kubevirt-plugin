import { useCallback } from 'react';
import { saveAs } from 'file-saver';

import {
  DISCONNECTED_OPERATOR_BUNDLE_FILENAME,
  getDisconnectedOperatorBundleImageSetYaml,
} from './getDisconnectedOperatorBundleImageSetYaml';

export const useDownloadDisconnectedOperatorBundle = () =>
  useCallback(() => {
    const yaml = getDisconnectedOperatorBundleImageSetYaml();
    const blob = new Blob([yaml], { type: 'text/yaml;charset=utf-8' });
    saveAs(blob, DISCONNECTED_OPERATOR_BUNDLE_FILENAME);
  }, []);
