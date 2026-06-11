import React, { FC } from 'react';
import { useNavigate } from 'react-router';
import classNames from 'classnames';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import { isEmpty } from '@kubevirt-utils/utils/utils';
import { K8sModel } from '@openshift-console/dynamic-plugin-sdk';
import { Label, LabelGroup, Truncate } from '@patternfly/react-core';

import { getSearchLabelHREF } from '../Labels/utils';

import './metadata-labels.scss';

type MetadataLabelsProps = {
  className?: string;
  cluster?: string;
  labels?: { [key: string]: string };
  model: K8sModel;
  numLabels?: number;
  truncate?: boolean;
};

const MetadataLabels: FC<MetadataLabelsProps> = ({
  className,
  cluster,
  labels,
  model,
  numLabels = 10,
  truncate = false,
}) => {
  const { t } = useKubevirtTranslation();
  const navigate = useNavigate();

  const labelsKeys = Object.keys(labels || {});

  if (isEmpty(labelsKeys)) {
    return <div className="pf-v6-u-text-color-subtle">{t('No labels')}</div>;
  }

  return (
    <LabelGroup
      className={classNames({ 'metadata-labels--truncate': truncate }, className)}
      numLabels={numLabels}
    >
      {labelsKeys.map((key) => {
        const labelText = labels[key] ? `${key}=${labels[key]}` : key;

        return (
          <Label
            className={classNames('co-label', { 'metadata-labels__label--truncate': truncate })}
            isClickable
            key={key}
            onClick={() => navigate(getSearchLabelHREF(model.kind, key, labels[key], cluster))}
          >
            {truncate ? <Truncate content={labelText} /> : labelText}
          </Label>
        );
      })}
    </LabelGroup>
  );
};

export default MetadataLabels;
