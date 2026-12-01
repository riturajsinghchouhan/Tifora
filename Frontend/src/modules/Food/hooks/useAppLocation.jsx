import { useLocationContext } from '../context/locationContext';

/**
 * Read centralized location + zone from LocationProvider.
 * Use this in pages/components instead of mounting the geo engine directly.
 */
export function useAppLocation() {
  const ctx = useLocationContext();
  if (!ctx) {
    return {
      isLocationResolved: false,
      location: null,
      effectiveLocation: null,
      zoneId: null,
      address: null,
      zoneStatus: 'loading',
      loading: true,
      isOutOfService: false,
      deliveryAddressMode: 'saved',
      tiffinZoneId: null,
      tiffinZoneStatus: 'loading',
      tiffinZoneLoading: true,
      isTiffinServiceable: false,
      isTiffinOutOfZone: false,
    };
  }

  return {
    isLocationResolved: ctx.isLocationResolved,
    location: ctx.location,
    effectiveLocation: ctx.effectiveLocation,
    zoneId: ctx.zoneId,
    address: ctx.address,
    zoneStatus: ctx.zoneStatus,
    loading: ctx.loading,
    isOutOfService: ctx.isOutOfService,
    deliveryAddressMode: ctx.deliveryAddressMode,
    tiffinZoneId: ctx.tiffinZoneId,
    tiffinZoneStatus: ctx.tiffinZoneStatus,
    tiffinZoneLoading: ctx.tiffinZoneLoading,
    isTiffinServiceable: ctx.isTiffinServiceable,
    isTiffinOutOfZone: ctx.isTiffinOutOfZone,
    requestLocation: ctx.requestLocation,
    setSavedLocation: ctx.setSavedLocation,
    setDeliveryAddressMode: ctx.setDeliveryAddressMode,
    refreshZone: ctx.refreshZone,
  };
}
