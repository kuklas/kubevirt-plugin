import { useEffect, useMemo, useRef, useState } from 'react';

import { V1VirtualMachine } from '@kubevirt-ui-ext/kubevirt-api/kubevirt';

import { getLabelsForMetadataTable, isShowingDevLabelSamples } from '../utils/devSampleMetadata';
import { partitionVmLabels } from '../utils/labelMetadataUtils';
import { buildLabelDisplayRows, filterLabelDisplayRows } from '../utils/metadataDisplayRows';
import { sliceMetadataTablePage } from '../utils/metadataTablePagination';

type UseMetadataLabelsStateArgs = {
  onLabelsChange: (labels: Record<string, string>) => Promise<void>;
  showSystem: boolean;
  vm: V1VirtualMachine;
};

const useMetadataLabelsState = ({ onLabelsChange, showSystem, vm }: UseMetadataLabelsStateArgs) => {
  const actualLabels = useMemo(() => vm?.metadata?.labels ?? {}, [vm?.metadata?.labels]);
  const persistedLabelKeys = useMemo(() => new Set(Object.keys(actualLabels)), [actualLabels]);
  const showingDevLabelSamples = useMemo(
    () => isShowingDevLabelSamples(actualLabels),
    [actualLabels],
  );
  const [hiddenDevSampleKeys, setHiddenDevSampleKeys] = useState<Set<string>>(() => new Set());

  const baseLabelsForTable = useMemo(() => getLabelsForMetadataTable(actualLabels), [actualLabels]);
  const labelsForTable = useMemo(() => {
    if (!showingDevLabelSamples || hiddenDevSampleKeys.size === 0) {
      return baseLabelsForTable;
    }
    const next = { ...baseLabelsForTable };
    hiddenDevSampleKeys.forEach((k) => {
      delete next[k];
    });
    return next;
  }, [baseLabelsForTable, hiddenDevSampleKeys, showingDevLabelSamples]);

  useEffect(() => {
    if (!showingDevLabelSamples) {
      setHiddenDevSampleKeys(new Set());
    }
  }, [showingDevLabelSamples]);
  const { other, system } = useMemo(() => partitionVmLabels(labelsForTable), [labelsForTable]);
  const { system: actualSystem } = useMemo(() => partitionVmLabels(actualLabels), [actualLabels]);
  const systemKeys = useMemo(() => new Set(system.map(([k]) => k)), [system]);
  const labelCount = system.length + other.length;
  const userLabelCount = other.length;
  const systemLabelCount = system.length;
  const actualSystemLabelCount = actualSystem.length;

  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(5);
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const headerSelectRef = useRef<HTMLInputElement>(null);

  const flatRows = useMemo(
    () => buildLabelDisplayRows(system, other, showSystem),
    [other, showSystem, system],
  );

  const filteredRows = useMemo(() => filterLabelDisplayRows(flatRows, filter), [filter, flatRows]);

  const totalItems = filteredRows.length;
  const { pageRows, showPagination } = sliceMetadataTablePage(filteredRows, page, perPage);

  const keysOnPage = useMemo(
    () => pageRows.filter((row) => row.type === 'label').map((row) => row.entry[0]),
    [pageRows],
  );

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

  const toggleKey = (key: string, checked: boolean) => {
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

  const removeKeys = async (keys: string[]) => {
    const nonSystem = keys.filter((k) => !systemKeys.has(k));
    if (nonSystem.length === 0) {
      return;
    }

    const vmKeys = nonSystem.filter((k) => persistedLabelKeys.has(k));
    const devSampleOnlyKeys = nonSystem.filter((k) => !persistedLabelKeys.has(k));

    if (showingDevLabelSamples && devSampleOnlyKeys.length > 0) {
      setHiddenDevSampleKeys((prev) => {
        const next = new Set(prev);
        devSampleOnlyKeys.forEach((k) => next.add(k));
        return next;
      });
    }

    if (vmKeys.length > 0) {
      const next = { ...actualLabels };
      vmKeys.forEach((k) => delete next[k]);
      await onLabelsChange(next);
    }

    setSelectedKeys((prev) => {
      const n = new Set(prev);
      nonSystem.forEach((k) => n.delete(k));
      return n;
    });
  };

  const handleFilterChange = (value: string) => {
    setFilter(value);
    setPage(1);
  };

  const toggleSelectAllPage = (checked: boolean) => {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      keysOnPage.forEach((k) => {
        if (checked) {
          next.add(k);
        } else {
          next.delete(k);
        }
      });
      return next;
    });
  };

  return {
    actualSystemLabelCount,
    filter,
    handleFilterChange,
    headerSelectRef,
    labelCount,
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
    systemLabelCount,
    toggleKey,
    toggleSelectAllPage,
    totalItems,
    userLabelCount,
  };
};

export default useMetadataLabelsState;
