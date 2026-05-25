import React, { FC, useState } from 'react';

import { useKubevirtTranslation } from '@kubevirt-utils/hooks/useKubevirtTranslation';
import {
  Dropdown,
  DropdownItem,
  DropdownList,
  Flex,
  FlexItem,
  Label,
  MenuToggle,
} from '@patternfly/react-core';

import { useVirtCapabilityDemo } from '../context/VirtCapabilityDemoContext';
import { DemoScenarioId } from '../utils/demoScenarios';

import '../virt-platform-demo-banner.scss';

const ScenarioDemoBanner: FC = () => {
  const { t } = useKubevirtTranslation();
  const { activeScenario, scenarioId, scenarios, setScenarioId } = useVirtCapabilityDemo();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const onSelectScenario = (id: DemoScenarioId) => {
    setScenarioId(id);
    setIsMenuOpen(false);
  };

  return (
    <div className="virt-platform-demo-banner" data-test="virt-platform-demo-banner">
      <Flex
        alignItems={{ default: 'alignItemsCenter' }}
        className="virt-platform-demo-banner__inner"
        gap={{ default: 'gapMd' }}
        wrap="wrap"
      >
        <FlexItem>
          <Label color="purple" isCompact>
            {t('Internal demo')}
          </Label>
        </FlexItem>
        <FlexItem>
          <Dropdown
            toggle={(toggleRef) => (
              <MenuToggle
                aria-label={t('Platform capabilities demo scenario')}
                data-test="virt-platform-demo-scenario"
                isExpanded={isMenuOpen}
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                ref={toggleRef}
              >
                {activeScenario.label}
              </MenuToggle>
            )}
            isOpen={isMenuOpen}
            onOpenChange={setIsMenuOpen}
            popperProps={{ position: 'left' }}
          >
            <DropdownList>
              {scenarios.map((scenario) => (
                <DropdownItem
                  data-test={`virt-platform-demo-scenario-${scenario.id}`}
                  isSelected={scenario.id === scenarioId}
                  key={scenario.id}
                  onClick={() => onSelectScenario(scenario.id)}
                >
                  {scenario.label}
                </DropdownItem>
              ))}
            </DropdownList>
          </Dropdown>
        </FlexItem>
        <FlexItem className="virt-platform-demo-banner__description">
          {activeScenario.description}
        </FlexItem>
      </Flex>
    </div>
  );
};

export default ScenarioDemoBanner;
