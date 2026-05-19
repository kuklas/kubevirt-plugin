import { useEffect, useMemo, useRef, useState } from 'react';

import { V1VirtualMachine } from '@kubevirt-ui-ext/kubevirt-api/kubevirt';
import { getAnnotations } from '@kubevirt-utils/resources/shared';

import {
  getAnnotationsForMetadataTable,
  isShowingDevAnnotationSamples,
} from '../utils/devSampleMetadata';
import { getAnnotationSourceKind } from '../utils/labelMetadataUtils';
import { sliceMetadataTablePage } from '../utils/metadataTablePagination';

type UseMetadataAnnotationsStateArgs = {
  onAnnotationsChange: (annotations: Record<string, string>) => Promise<void>;
  showSystem: boolean;
  vm: V1VirtualMachine;
};

const useMetadataAnnotationsState = ({
  onAnnotationsChange,
  showSystem,
  vm,
}: UseMetadataAnnotationsStateArgs) => {
  const actualAnnotations = useMemo(() => getAnnotations(vm, {}), [vm]);

  const clusterAnnotationEntries = useMemo(
    () => Object.entries(actualAnnotations),
    [actualAnnotations],
  );
  const clusterSystemAnnotationCount = useMemo(
    () => clusterAnnotationEntries.filter(([k]) => getAnnotationSourceKind(k) === 'system').length,
    [clusterAnnotationEntries],
  );
  const clusterUserAnnotationCount = useMemo(
    () => clusterAnnotationEntries.length - clusterSystemAnnotationCount,
    [clusterAnnotationEntries, clusterSystemAnnotationCount],
  );
  const clusterAnnotationCount = useMemo(
    () => Object.keys(actualAnnotations).length,
    [actualAnnotations],
  );

  const persistedAnnotationKeys = useMemo(
    () => new Set(Object.keys(actualAnnotations)),
    [actualAnnotations],
  );
  const showingDevAnnotationSamples = useMemo(
    () => isShowingDevAnnotationSamples(actualAnnotations),
    [actualAnnotations],
  );
  const [hiddenDevSampleKeys, setHiddenDevSampleKeys] = useState<Set<string>>(() => new Set());

  const baseAnnotationsForTable = useMemo(
    () => getAnnotationsForMetadataTable(actualAnnotations),
    [actualAnnotations],
  );
  const annotationsForTable = useMemo(() => {
    if (!showingDevAnnotationSamples || hiddenDevSampleKeys.size === 0) {
      return baseAnnotationsForTable;
    }
    const next = { ...baseAnnotationsForTable };
    hiddenDevSampleKeys.forEach((k) => {
      delete next[k];
    });
    return next;
  }, [baseAnnotationsForTable, hiddenDevSampleKeys, showingDevAnnotationSamples]);

  useEffect(() => {
    if (!showingDevAnnotationSamples) {
      setHiddenDevSampleKeys(new Set());
    }
  }, [showingDevAnnotationSamples]);

  const entries = useMemo(
    () => Object.entries(annotationsForTable).sort(([a], [b]) => a.localeCompare(b)),
    [annotationsForTable],
  );

  const systemKeys = useMemo(
    () => new Set(entries.filter(([k]) => getAnnotationSourceKind(k) === 'system').map(([k]) => k)),
    [entries],
  );

  const systemAnnotationCount = useMemo(
    () => entries.filter(([k]) => getAnnotationSourceKind(k) === 'system').length,
    [entries],
  );
  const userAnnotationCount = entries.length - systemAnnotationCount;

  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(5);
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const headerSelectRef = useRef<HTMLInputElement>(null);

  const filteredEntries = useMemo(() => {
    const q = filter.trim().toLowerCase();
    return entries.filter(([k, v]) => {
      if (!showSystem && getAnnotationSourceKind(k) === 'system') {
        return false;
      }
      if (!q) {
        return true;
      }
      return k.toLowerCase().includes(q) || (v ?? '').toLowerCase().includes(q);
    });
  }, [entries, filter, showSystem]);

  const totalItems = filteredEntries.length;
  const { pageRows, showPagination } = sliceMetadataTablePage(filteredEntries, page, perPage);

  const keysOnPage = useMemo(() => pageRows.map(([k]) => k), [pageRows]);
  const pageAllSelected = keysOnPage.length > 0 && keysOnPage.every((k) => selectedKeys.has(k));
  const pageSomeSelected = keysOnPage.some((k) => selectedKeys.has(k)) && !pageAllSelected;

  useEffect(() => {
    if (headerSelectRef.current) {
      headerSelectRef.current.indeterminate = pageSomeSelected;
    }
  }, [pageSomeSelected]);

  useEffect(() => {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      let changed = false;
      systemKeys.forEach((k) => {
        if (next.delete(k)) {
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  }, [systemKeys]);

  const handleFilterChange = (value: string) => {
    setFilter(value);
    setPage(1);
  };

  const toggleKey = (key: string, checked: boolean) => {
    if (systemKeys.has(key)) {
      return;
    }
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      if (checked) {
        next.add(key);
      } else {
        next.delete(key);
      }
      return next;
    });
  };

  const toggleSelectAllPage = (checked: boolean) => {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      keysOnPage.forEach((k) => {
        if (systemKeys.has(k)) {
          return;
        }
        if (checked) {
          next.add(k);
        } else {
          next.delete(k);
        }
      });
      return next;
    });
  };

  const removeKeys = async (keys: string[]) => {
    const nonSystem = keys.filter((k) => !systemKeys.has(k));
    if (nonSystem.length === 0) {
      return;
    }

    const vmKeys = nonSystem.filter((k) => persistedAnnotationKeys.has(k));
    const devSampleOnlyKeys = nonSystem.filter((k) => !persistedAnnotationKeys.has(k));

    if (showingDevAnnotationSamples && devSampleOnlyKeys.length > 0) {
      setHiddenDevSampleKeys((prev) => {
        const next = new Set(prev);
        devSampleOnlyKeys.forEach((k) => next.add(k));
        return next;
      });
    }

    if (vmKeys.length > 0) {
      const next = { ...actualAnnotations };
      vmKeys.forEach((k) => delete next[k]);
      await onAnnotationsChange(next);
    }

    setSelectedKeys((prev) => {
      const n = new Set(prev);
      nonSystem.forEach((k) => n.delete(k));
      return n;
    });
  };

  return {
    clusterAnnotationCount,
    clusterSystemAnnotationCount,
    clusterUserAnnotationCount,
    entries,
    filter,
    handleFilterChange,
    headerSelectRef,
    page,
    pageAllSelected,
    pageRows,
    pageSomeSelected,
    perPage,
    removeKeys,
    selectedKeys,
    setPage,
    setPerPage,
    showPagination,
    systemAnnotationCount,
    toggleKey,
    toggleSelectAllPage,
    totalItems,
    userAnnotationCount,
  };
};

export default useMetadataAnnotationsState;
