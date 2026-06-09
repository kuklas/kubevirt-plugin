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

import InventoryLayoutSwitcher from './InventoryLayoutSwitcher';

import '../virt-platform-demo-banner.scss';

type ScenarioDemoBannerProps = {
  /** Masthead placement: inline layout with light text on the dark masthead. */
  isCompact?: boolean;
};

const ScenarioDemoBanner: FC<ScenarioDemoBannerProps> = ({ isCompact = false }) => {
  const { t } = useKubevirtTranslation();
  const { activeLayoutVariant, activeScenario, scenarioId, scenarios, setScenarioId } =
    useVirtCapabilityDemo();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const onSelectScenario = (id: DemoScenarioId) => {
    setScenarioId(id);
    setIsMenuOpen(false);
  };

  return (
    <div
      className={`virt-platform-demo-banner${
        isCompact ? ' virt-platform-demo-banner--compact' : ''
      }`}
      data-test="virt-platform-demo-banner"
    >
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
          <InventoryLayoutSwitcher isCompact={isCompact} />
        </FlexItem>
        <FlexItem>
          <Dropdown
            toggle={(toggleRef) => (
              <MenuToggle
                aria-describedby={isCompact ? 'virt-platform-demo-scenario-description' : undefined}
                aria-label={t('Platform capabilities demo scenario')}
                className="virt-platform-demo-banner__scenario-toggle"
                data-test="virt-platform-demo-scenario"
                isExpanded={isMenuOpen}
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                ref={toggleRef}
                title={isCompact ? activeScenario.description : undefined}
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
          <span id="virt-platform-layout-description">{activeLayoutVariant.description}</span>
          {!isCompact && (
            <span className="virt-platform-demo-banner__scenario-description">
              {activeScenario.description}
            </span>
          )}
        </FlexItem>
      </Flex>
    </div>
  );
};

export default ScenarioDemoBanner;
