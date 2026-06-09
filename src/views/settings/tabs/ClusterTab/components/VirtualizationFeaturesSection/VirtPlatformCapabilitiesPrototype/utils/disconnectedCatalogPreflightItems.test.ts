import {
  DISCONNECTED_CATALOG_PREFLIGHT_ITEM_IDS,
  isDisconnectedCatalogPreflightComplete,
} from './disconnectedCatalogPreflightItems';

describe('disconnectedCatalogPreflightItems', () => {
  it('requires every checklist item before preflight is complete', () => {
    expect(isDisconnectedCatalogPreflightComplete({})).toBe(false);
    expect(
      isDisconnectedCatalogPreflightComplete({
        'apply-cluster-resources': true,
        'mirror-catalogs': true,
      }),
    ).toBe(false);
    expect(
      isDisconnectedCatalogPreflightComplete(
        DISCONNECTED_CATALOG_PREFLIGHT_ITEM_IDS.reduce(
          (acc, itemId) => ({ ...acc, [itemId]: true }),
          {},
        ),
      ),
    ).toBe(true);
  });
});
