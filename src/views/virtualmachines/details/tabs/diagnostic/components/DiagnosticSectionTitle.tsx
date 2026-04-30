import React, { FC, ReactNode } from 'react';
import classNames from 'classnames';

import HelpTextIcon from '@kubevirt-utils/components/HelpTextIcon/HelpTextIcon';
import { Content, Stack, StackItem, Title } from '@patternfly/react-core';

type DiagnosticSectionTitleProps = {
  description?: ReactNode;
  helpContent?: ReactNode;
  /** Merges with the default section head class (e.g. compact spacing). */
  stackClassName?: string;
  title: string;
};

const DiagnosticSectionTitle: FC<DiagnosticSectionTitleProps> = ({
  description,
  helpContent,
  stackClassName,
  title,
}) => {
  const showHelp = Boolean(description || helpContent);

  return (
    <Stack
      className={classNames('VirtualMachineDiagnosticTab--section-head', stackClassName)}
      hasGutter
    >
      <StackItem>
        <Title className="VirtualMachineDiagnosticTab--section-title" headingLevel="h3">
          {title}
          {showHelp && (
            <HelpTextIcon
              bodyContent={
                <Stack hasGutter>
                  {description && (
                    <StackItem>
                      <Content component="p">{description}</Content>
                    </StackItem>
                  )}
                  {helpContent && <StackItem>{helpContent}</StackItem>}
                </Stack>
              }
              helpIconClassName="pf-v6-u-ml-sm"
              size="headingMd"
            />
          )}
        </Title>
      </StackItem>
    </Stack>
  );
};

export default DiagnosticSectionTitle;
