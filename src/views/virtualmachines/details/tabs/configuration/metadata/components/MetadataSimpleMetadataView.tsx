import React, { FC } from 'react';

import { VirtualMachineModel } from '@kubevirt-ui-ext/kubevirt-api/console';
import { V1VirtualMachine } from '@kubevirt-ui-ext/kubevirt-api/kubevirt';
import DescriptionItemAnnotations from '@kubevirt-utils/components/DescriptionItem/components/DescriptionItemAnnotations';
import DescriptionItemLabels from '@kubevirt-utils/components/DescriptionItem/components/DescriptionItemLabels';
import SearchItem from '@kubevirt-utils/components/SearchItem/SearchItem';
import { DescriptionList, Grid } from '@patternfly/react-core';

import { updateAnnotation, updateLabels } from '../../details/utils/utils';

type MetadataSimpleMetadataViewProps = {
  vm: V1VirtualMachine;
};

const MetadataSimpleMetadataView: FC<MetadataSimpleMetadataViewProps> = ({ vm }) => (
  <Grid span={6}>
    <DescriptionList>
      <DescriptionItemLabels
        descriptionHeaderWrapper={(children) => <SearchItem id="labels">{children}</SearchItem>}
        model={VirtualMachineModel}
        onLabelsSubmit={(labels) => updateLabels(vm, labels)}
        resource={vm}
      />
      <DescriptionItemAnnotations
        descriptionHeaderWrapper={(children) => (
          <SearchItem id="annotations">{children}</SearchItem>
        )}
        model={VirtualMachineModel}
        onAnnotationsSubmit={(annotations) => updateAnnotation(vm, annotations)}
        resource={vm}
      />
    </DescriptionList>
  </Grid>
);

export default MetadataSimpleMetadataView;
