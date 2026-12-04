/// <reference types="google.maps" />
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useMapsLibrary,
  useMap,
  useApiLoadingStatus,
  APILoadingStatus,
} from '@vis.gl/react-google-maps';
import {
  MapPin,
  Navigation,
  PhoneCall,
  LocateFixed,
  Search,
  Building2,
  Clock,
  AlertCircle,
  ExternalLink,
  Loader2,
  CheckCircle2,
  Calendar,
} from 'lucide-react';
import { INDIAN_STATES_AND_UTS, getStatePortalInfo } from '../data/indianStatesDistricts';
import { useSchemeTranslation } from '../context/SchemeTranslationContext';
import { SelectedOffice, UserLocationContext } from '../types';

interface OfficeResult {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  phone?: string;
  hoursSummary?: string;
  googleMapsUrl?: string;
  websiteUrl?: string;
  distanceKm?: number;
}

export interface GovernmentOfficeFinderProps {
  contextTitle?: string;
  documentName?: string;
  departmentName: string;
  officeTypeLabel?: string;
  officeSearchQuery?: string;
  officeServices?: string[];
  officialOfficeFinderUrl?: string;
  schemeId?: string;
  schemeTitle?: string;
  documentId?: string;
  selectedState: string;
  selectedDistrict: string;
  initialCity?: string;
  initialPin?: string;
  initialCoords?: { lat: number; lng: number } | null;
  autoSearchOnMount?: boolean;
  compact?: boolean;
  selectedOfficeId?: string | null;
  onSelectOffice?: (office: SelectedOffice) => void;
  onBookAppointment?: (office: SelectedOffice) => void;
  onLocationResolved?: (loc: UserLocationContext) => void;
  language: string;
}

const MAPS_LIBRARIES: ('places')[] = ['places'];
const DEFAULT_INDIA_CENTER = { lat: 21.2514, lng: 81.6296 };

function haversineDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

const OfficeFinderInner: React.FC<GovernmentOfficeFinderProps> = ({
  contextTitle,
  documentName,
  departmentName,
  officeTypeLabel,
  officeSearchQuery,
  officeServices = [],
  officialOfficeFinderUrl,
  schemeId,
  schemeTitle,
  documentId,
  selectedState,
  selectedDistrict,
  initialCity = '',
  initialPin = '',
  initialCoords = null,
  autoSearchOnMount = false,
  compact = false,
  selectedOfficeId = null,
  onSelectOffice,
  onBookAppointment,
  onLocationResolved,
  language,
}) => {
  const { dtDoc, st, tState, tDynamic, translateDynamicTexts } = useSchemeTranslation();
  const placesLib = useMapsLibrary('places');
  const map = useMap();
  const apiStatus = useApiLoadingStatus();

  const subjectLabel = contextTitle || schemeTitle || documentName || 'Government Citizen Services';

  const [finderState, setFinderState] = useState(
    selectedState && selectedState !== 'All' ? selectedState : 'Chhattisgarh'
  );
  const [finderDistrict, setFinderDistrict] = useState(
    selectedDistrict && selectedDistrict !== 'All Districts' ? selectedDistrict : 'Raipur'
  );
  const [cityTown, setCityTown] = useState(initialCity || '');
  const [pinCode, setPinCode] = useState(initialPin || '');
  const [pinResolvedNote, setPinResolvedNote] = useState('');
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(initialCoords);
  const [locatingGps, setLocatingGps] = useState(false);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [offices, setOffices] = useState<OfficeResult[]>([]);
  const [activeOfficeId, setActiveOfficeId] = useState<string | null>(selectedOfficeId || null);
  const [mapCenter, setMapCenter] = useState(initialCoords || DEFAULT_INDIA_CENTER);
  const [mapZoom, setMapZoom] = useState(initialCoords ? 12 : 11);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const inFlightKeyRef = useRef<string | null>(null);
  const lastFailedKeyRef = useRef<string | null>(null);
  const hasAutoSearchedRef = useRef(false);

  useEffect(() => {
    if (apiStatus === APILoadingStatus.AUTH_FAILURE) {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }
  }, [apiStatus]);

  useEffect(() => {
    if (selectedState && selectedState !== 'All') {
      setFinderState(selectedState);
      if (selectedDistrict && selectedDistrict !== 'All Districts') {
        setFinderDistrict(selectedDistrict);
      } else {
        const meta = getStatePortalInfo(selectedState);
        setFinderDistrict(meta?.districts.find(d => d !== 'All Districts') || '');
      }
    }
  }, [selectedState, selectedDistrict]);

  useEffect(() => {
    if (initialPin) setPinCode(initialPin);
  }, [initialPin]);

  useEffect(() => {
    if (initialCity) setCityTown(initialCity);
  }, [initialCity]);

  useEffect(() => {
    if (initialCoords) {
      setUserCoords(initialCoords);
      setMapCenter(initialCoords);
    }
  }, [initialCoords]);

  useEffect(() => {
    if (selectedOfficeId) {
      setActiveOfficeId(selectedOfficeId);
    }
  }, [selectedOfficeId]);

  useEffect(() => {
    if (language !== 'en' && officeServices.length > 0) {
      translateDynamicTexts(officeServices);
    }
  }, [language, officeServices, translateDynamicTexts]);

  const toSelectedOffice = useCallback(
    (office: OfficeResult): SelectedOffice => ({
      id: office.id,
      name: office.name,
      address: office.address,
      phone: office.phone,
      lat: office.lat,
      lng: office.lng,
      distanceKm: office.distanceKm,
      hours: office.hoursSummary,
      website: office.websiteUrl,
      googleMapsUri: office.googleMapsUrl,
      department: departmentName,
      officeTypeLabel,
      services: officeServices,
      schemeId,
      schemeTitle,
      documentId,
      documentName,
      state: finderState,
      district: finderDistrict || undefined,
      pinCode: pinCode || undefined,
    }),
    [departmentName, officeTypeLabel, officeServices, schemeId, schemeTitle, documentId, documentName, finderState, finderDistrict, pinCode]
  );

  const executePlacesSearch = useCallback(
    async (opts?: {
      coords?: { lat: number; lng: number } | null;
      customState?: string;
      customDistrict?: string;
      customCity?: string;
      customPin?: string;
      isManual?: boolean;
    }) => {
      if (!placesLib?.Place) {
        setSearchError(st('officePinRequiredErr'));
        return;
      }

      const activeCoords = opts?.coords !== undefined ? opts.coords : userCoords;
      const targetState = opts?.customState ?? finderState;
      const targetDistrict = opts?.customDistrict ?? finderDistrict;
      const targetCity = (opts?.customCity ?? cityTown).trim();
      const targetPin = (opts?.customPin ?? pinCode).trim();

      const baseQuery = officeSearchQuery || `${subjectLabel} government office`;
      const searchKey = `${baseQuery}|${targetState}|${targetDistrict}|${targetCity}|${targetPin}|${activeCoords ? `${activeCoords.lat.toFixed(3)},${activeCoords.lng.toFixed(3)}` : ''}`;

      if (inFlightKeyRef.current === searchKey) return;
      if (!opts?.isManual && lastFailedKeyRef.current === searchKey) return;

      inFlightKeyRef.current = searchKey;
      setSearching(true);
      setSearchError('');
      setHasSearched(true);
      setPinResolvedNote('');

      let locationString = '';
      let resolvedState = targetState;
      let resolvedDistrict = targetDistrict;
      let resolvedCity = targetCity;

      if (targetPin) {
        if (!/^[1-9][0-9]{5}$/.test(targetPin)) {
          inFlightKeyRef.current = null;
          setSearching(false);
          setSearchError(st('officePinRequiredErr'));
          return;
        }
        try {
          const pinRes = await fetch(`/api/location/pin/${targetPin}`);
          if (pinRes.ok) {
            const pinData = await pinRes.json();
            resolvedState = pinData.state || resolvedState;
            resolvedDistrict = pinData.district || resolvedDistrict;
            resolvedCity = pinData.postOffice || resolvedCity;
            setFinderState(resolvedState);
            if (resolvedDistrict) setFinderDistrict(resolvedDistrict);
            setPinResolvedNote(
              `PIN ${pinData.pin}: ${pinData.postOffice}, ${pinData.district}, ${pinData.state}`
            );
            locationString = `${pinData.postOffice} ${pinData.district} ${pinData.state} ${pinData.pin} India`;
          } else {
            locationString = `${targetCity ? targetCity + ' ' : ''}${targetDistrict} ${targetState} ${targetPin} India`;
          }
        } catch {
          locationString = `${targetCity ? targetCity + ' ' : ''}${targetDistrict} ${targetState} ${targetPin} India`;
        }
      } else if (activeCoords && !opts?.customState && !targetCity) {
        locationString = targetDistrict ? `near ${targetDistrict} ${targetState} India` : 'near me India';
      } else {
        locationString = `${targetCity ? targetCity + ' ' : ''}${targetDistrict ? targetDistrict + ' ' : ''}${targetState} India`;
      }

      onLocationResolved?.({
        state: resolvedState,
        district: resolvedDistrict || undefined,
        city: resolvedCity || undefined,
        pinCode: targetPin || undefined,
        lat: activeCoords?.lat,
        lng: activeCoords?.lng,
        source: targetPin ? 'pin' : activeCoords ? 'gps' : 'manual',
        label: [resolvedCity, resolvedDistrict, resolvedState, targetPin].filter(Boolean).join(', '),
      });

      const fullQuery = `${baseQuery} ${locationString}`.trim();

      try {
        const request: google.maps.places.SearchByTextRequest = {
          textQuery: fullQuery,
          fields: [
            'id',
            'displayName',
            'formattedAddress',
            'location',
            'nationalPhoneNumber',
            'internationalPhoneNumber',
            'regularOpeningHours',
            'googleMapsURI',
            'websiteURI',
          ],
          maxResultCount: 8,
          region: 'IN',
          language: language === 'hi' || language === 'cg' ? 'hi' : 'en',
        };

        if (activeCoords && !targetPin && !opts?.customState && !targetCity) {
          request.locationBias = {
            center: { lat: activeCoords.lat, lng: activeCoords.lng },
            radius: 25000,
          };
        }

        const { places } = await placesLib.Place.searchByText(request);
        lastFailedKeyRef.current = null;
        const mapped: OfficeResult[] = (places || [])
          .filter(p => p.location)
          .map(p => {
            const lat = p.location!.lat();
            const lng = p.location!.lng();
            const dist = activeCoords ? haversineDistanceKm(activeCoords.lat, activeCoords.lng, lat, lng) : undefined;
            const phone = p.nationalPhoneNumber || p.internationalPhoneNumber || undefined;
            const hoursSummary = p.regularOpeningHours?.weekdayDescriptions?.[0] || undefined;

            return {
              id: p.id,
              name: p.displayName || 'Government Office',
              address: p.formattedAddress || 'Address available on Google Maps',
              lat,
              lng,
              phone,
              hoursSummary,
              googleMapsUrl:
                p.googleMapsURI ||
                `https://www.google.com/maps/search/?api=1&query=${lat},${lng}&query_place_id=${encodeURIComponent(p.id)}`,
              websiteUrl: p.websiteURI || undefined,
              distanceKm: dist,
            };
          });

        if (activeCoords) {
          mapped.sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999));
        }

        setOffices(mapped);
        if (mapped.length > 0) {
          setActiveOfficeId(prev => prev && mapped.some(m => m.id === prev) ? prev : mapped[0].id);
          const first = mapped[0];
          setMapCenter({ lat: first.lat, lng: first.lng });
          setMapZoom(12);
          if (map) {
            map.panTo({ lat: first.lat, lng: first.lng });
            map.setZoom(12);
          }
        } else {
          setActiveOfficeId(null);
        }
      } catch (err: any) {
        lastFailedKeyRef.current = searchKey;
        const msg = String(err?.message || err || '');
        if (
          msg.includes('RESOURCE_EXHAUSTED') ||
          msg.includes('OVER_QUERY_LIMIT') ||
          msg.includes('Quota') ||
          err?.status === 429
        ) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          setSearchError(st('officeMapsKeyInactiveSub'));
        } else {
          setSearchError(st('officeNoNearbyMatch'));
        }
      } finally {
        inFlightKeyRef.current = null;
        setSearching(false);
      }
    },
    [
      placesLib,
      userCoords,
      finderState,
      finderDistrict,
      cityTown,
      pinCode,
      officeSearchQuery,
      subjectLabel,
      language,
      map,
      st,
      onLocationResolved,
    ]
  );

  useEffect(() => {
    if (!autoSearchOnMount || hasAutoSearchedRef.current || !placesLib?.Place) return;
    const hasSeedLocation = Boolean(
      initialCoords ||
        (initialPin && /^[1-9][0-9]{5}$/.test(initialPin)) ||
        initialCity ||
        (selectedState && selectedState !== 'All')
    );
    if (hasSeedLocation) {
      hasAutoSearchedRef.current = true;
      executePlacesSearch({
        coords: initialCoords,
        customState: selectedState && selectedState !== 'All' ? selectedState : finderState,
        customDistrict: selectedDistrict && selectedDistrict !== 'All Districts' ? selectedDistrict : finderDistrict,
        customCity: initialCity,
        customPin: initialPin,
      });
    }
  }, [
    autoSearchOnMount,
    placesLib,
    initialCoords,
    initialPin,
    initialCity,
    selectedState,
    selectedDistrict,
    finderState,
    finderDistrict,
    executePlacesSearch,
  ]);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setSearchError(st('officeGeoUnsupportedErr'));
      return;
    }
    setLocatingGps(true);
    setSearchError('');
    navigator.geolocation.getCurrentPosition(
      pos => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserCoords(coords);
        setMapCenter(coords);
        setMapZoom(13);
        setPinCode('');
        setCityTown('');
        setLocatingGps(false);
        executePlacesSearch({ coords, customCity: '', customPin: '', isManual: true });
      },
      err => {
        setLocatingGps(false);
        if (err.code === err.PERMISSION_DENIED) {
          setSearchError(st('officeLocationDeniedErr'));
        } else {
          setSearchError(st('officePinRequiredErr'));
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleFocusOfficeOnMap = (office: OfficeResult) => {
    setActiveOfficeId(office.id);
    setMapCenter({ lat: office.lat, lng: office.lng });
    setMapZoom(15);
    if (map) {
      map.panTo({ lat: office.lat, lng: office.lng });
      map.setZoom(15);
    }
    mapContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const activeOffice = offices.find(o => o.id === activeOfficeId) || null;
  const stateObj = INDIAN_STATES_AND_UTS.find(s => s.state === finderState);
  const districtOptions = (stateObj?.districts || ['All Districts']).filter(d => d !== 'All Districts');
  const mapHeight = compact ? '260px' : '380px';

  return (
    <div className={compact ? 'space-y-4' : 'space-y-6'}>
      {/* Location & Manual Search Controls */}
      <div className={`bg-[#202020] border border-[#D4AF37]/25 rounded-2xl ${compact ? 'p-3.5 space-y-3' : 'p-5 space-y-4'}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-[#F5D76E]">
              {officeTypeLabel || st('officeFinderHeader')}
            </p>
            <p className="text-xs text-[#B8B8B8] mt-0.5 leading-relaxed">
              {st('officeDeptPrefix')} <span className="text-white font-semibold">{departmentName}</span> ·{' '}
              <span className="text-[#D4AF37] font-semibold">{subjectLabel}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={handleUseMyLocation}
            disabled={locatingGps || searching}
            className="px-4 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#F5D76E] text-[#080808] font-extrabold text-xs inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 shrink-0 cursor-pointer"
          >
            {locatingGps ? <Loader2 className="w-4 h-4 animate-spin" /> : <LocateFixed className="w-4 h-4" />}
            <span>{locatingGps ? st('officeDetectingGps') : dtDoc('useMyLocation')}</span>
          </button>
        </div>

        <div className={`grid grid-cols-1 sm:grid-cols-2 ${compact ? 'lg:grid-cols-5' : 'lg:grid-cols-5'} gap-2.5 items-end`}>
          <div>
            <label htmlFor={`office-state-${compact ? 'c' : 'f'}`} className="block text-[11px] font-bold uppercase text-[#B8B8B8] mb-1">
              {dtDoc('selectState')}
            </label>
            <select
              id={`office-state-${compact ? 'c' : 'f'}`}
              value={finderState}
              onChange={e => {
                const selectedSt = e.target.value;
                setFinderState(selectedSt);
                const meta = getStatePortalInfo(selectedSt);
                setFinderDistrict(meta?.districts.find(d => d !== 'All Districts') || '');
              }}
              className="w-full px-3 py-2 rounded-xl bg-[#151515] border border-[#D4AF37]/30 text-white text-xs font-semibold focus:outline-none focus:border-[#F5D76E]"
            >
              {INDIAN_STATES_AND_UTS.map(s => (
                <option key={s.state} value={s.state}>
                  {tState(s.state)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor={`office-district-${compact ? 'c' : 'f'}`} className="block text-[11px] font-bold uppercase text-[#B8B8B8] mb-1">
              {dtDoc('selectDistrict')}
            </label>
            <select
              id={`office-district-${compact ? 'c' : 'f'}`}
              value={finderDistrict}
              onChange={e => setFinderDistrict(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#151515] border border-[#D4AF37]/30 text-white text-xs font-semibold focus:outline-none focus:border-[#F5D76E]"
            >
              <option value="">{st('officeAllDistrictsOpt')}</option>
              {districtOptions.map(d => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor={`office-city-${compact ? 'c' : 'f'}`} className="block text-[11px] font-bold uppercase text-[#B8B8B8] mb-1">
              City / Town (Optional)
            </label>
            <input
              id={`office-city-${compact ? 'c' : 'f'}`}
              type="text"
              value={cityTown}
              onChange={e => setCityTown(e.target.value)}
              placeholder="e.g. Bhilai / Korba"
              className="w-full px-3 py-2 rounded-xl bg-[#151515] border border-[#D4AF37]/30 text-white placeholder:text-[#777] text-xs font-semibold focus:outline-none focus:border-[#F5D76E]"
            />
          </div>

          <div>
            <label htmlFor={`office-pin-${compact ? 'c' : 'f'}`} className="block text-[11px] font-bold uppercase text-[#B8B8B8] mb-1">
              {st('officePinOptional')}
            </label>
            <input
              id={`office-pin-${compact ? 'c' : 'f'}`}
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={pinCode}
              onChange={e => setPinCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="e.g. 492001"
              className="w-full px-3 py-2 rounded-xl bg-[#151515] border border-[#D4AF37]/30 text-white placeholder:text-[#777] text-xs font-semibold focus:outline-none focus:border-[#F5D76E]"
            />
          </div>

          <button
            type="button"
            onClick={() =>
              executePlacesSearch({
                customState: finderState,
                customDistrict: finderDistrict,
                customCity: cityTown,
                customPin: pinCode,
                isManual: true,
              })
            }
            disabled={searching}
            className="w-full px-4 py-2 rounded-xl bg-[#151515] hover:bg-[#D4AF37] text-[#F5D76E] hover:text-[#080808] border border-[#D4AF37] font-extrabold text-xs inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
          >
            {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            <span>{searching ? st('officeSearchingPlaces') : dtDoc('searchOffices')}</span>
          </button>
        </div>

        {pinResolvedNote && (
          <p className="text-xs text-[#F5D76E] font-semibold">
            {pinResolvedNote}
          </p>
        )}
        {userCoords && (
          <p className="text-[11px] text-[#F5D76E] font-medium flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
            <span>
              GPS Location Active ({userCoords.lat.toFixed(4)}, {userCoords.lng.toFixed(4)}) — distances shown in km.
            </span>
          </p>
        )}
        {searchError && (
          <div className="p-3 rounded-xl bg-[#1A1508] border border-[#D4AF37]/50 text-[#F5D76E] text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
            <span>{searchError}</span>
          </div>
        )}
      </div>

      {/* Interactive Google Map + Results Grid */}
      <div className={`grid grid-cols-1 lg:grid-cols-12 ${compact ? 'gap-4' : 'gap-6'} items-start`}>
        <div
          ref={mapContainerRef}
          className="lg:col-span-6 rounded-2xl overflow-hidden border border-[#D4AF37]/35 bg-[#151515] shadow-lg"
        >
          <GoogleMap
            center={mapCenter}
            zoom={mapZoom}
            onCameraChanged={ev => {
              setMapCenter(ev.detail.center);
              setMapZoom(ev.detail.zoom);
            }}
            mapId="DEMO_MAP_ID"
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            gestureHandling="cooperative"
            style={{ width: '100%', height: mapHeight }}
          >
            {userCoords && (
              <AdvancedMarker position={userCoords} title="Your Current Location">
                <Pin background="#111111" borderColor="#F5D76E" glyphColor="#F5D76E" />
              </AdvancedMarker>
            )}

            {offices.map(office => (
              <AdvancedMarker
                key={office.id}
                position={{ lat: office.lat, lng: office.lng }}
                title={office.name}
                onClick={() => setActiveOfficeId(office.id)}
              >
                <Pin
                  background={office.id === activeOfficeId ? '#F5D76E' : '#D4AF37'}
                  borderColor="#080808"
                  glyphColor="#080808"
                />
              </AdvancedMarker>
            ))}

            {activeOffice && (
              <InfoWindow
                position={{ lat: activeOffice.lat, lng: activeOffice.lng }}
                onCloseClick={() => setActiveOfficeId(null)}
              >
                <div className="p-1 max-w-xs text-neutral-900 space-y-1">
                  <p className="font-bold text-xs text-neutral-950">{activeOffice.name}</p>
                  <p className="text-[11px] text-neutral-700">{activeOffice.address}</p>
                  {activeOffice.phone && (
                    <p className="text-[11px] font-semibold text-neutral-900">Tel: {activeOffice.phone}</p>
                  )}
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${activeOffice.lat},${activeOffice.lng}&destination_place_id=${encodeURIComponent(activeOffice.id)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block text-[11px] font-bold text-[#8B6914] underline"
                    >
                      {dtDoc('getDirections')} →
                    </a>
                    {onBookAppointment && (
                      <button
                        type="button"
                        onClick={() => onBookAppointment(toSelectedOffice(activeOffice))}
                        className="inline-block text-[11px] font-bold text-neutral-950 bg-[#F5D76E] px-2 py-0.5 rounded"
                      >
                        Book Visit
                      </button>
                    )}
                  </div>
                </div>
              </InfoWindow>
            )}
          </GoogleMap>
        </div>

        <div
          className={`lg:col-span-6 space-y-3 overflow-y-auto pr-1 ${compact ? 'max-h-[260px]' : 'max-h-[380px]'}`}
        >
          {!hasSearched ? (
            <div className="bg-[#151515] border border-[#D4AF37]/25 rounded-2xl p-6 text-center space-y-3">
              <Building2 className="w-9 h-9 text-[#D4AF37] mx-auto" />
              <h3 className="text-sm font-bold text-white">{st('officeFindRealNearbyBtn')}</h3>
              <p className="text-xs text-[#B8B8B8] leading-relaxed">
                <strong className="text-[#F5D76E]">{dtDoc('useMyLocation')}</strong> · <strong className="text-[#F5D76E]">{dtDoc('searchOffices')}</strong>
              </p>
              {officialOfficeFinderUrl && (
                <a
                  href={officialOfficeFinderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F5D76E] underline"
                >
                  <span>{st('officeOpenOfficialLocator')}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          ) : searching ? (
            <div className="space-y-3">
              {[1, 2, 3].map(n => (
                <div key={n} className="h-28 rounded-2xl bg-[#151515] border border-[#D4AF37]/20 animate-pulse" />
              ))}
            </div>
          ) : offices.length === 0 ? (
            <div className="bg-[#151515] border border-[#D4AF37]/25 rounded-2xl p-6 text-center space-y-3">
              <MapPin className="w-8 h-8 text-[#D4AF37] mx-auto" />
              <p className="text-sm font-bold text-white">{st('officeNoNearbyMatch')}</p>
              <a
                href={officialOfficeFinderUrl || 'https://locator.csccloud.in/'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D4AF37] text-[#080808] font-bold text-xs"
              >
                <span>{st('officeOpenOfficialLocator')}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ) : (
            offices.map(office => {
              const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${office.lat},${office.lng}&destination_place_id=${encodeURIComponent(office.id)}`;
              const isSelected = office.id === activeOfficeId || office.id === selectedOfficeId;
              return (
                <article
                  key={office.id}
                  className={`rounded-2xl p-4 border transition-all space-y-2.5 ${
                    isSelected
                      ? 'bg-[#202020] border-[#F5D76E]'
                      : 'bg-[#151515] border-[#D4AF37]/25 hover:border-[#D4AF37]/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-extrabold text-white leading-snug">{office.name}</h3>
                        {selectedOfficeId === office.id && (
                          <span className="px-2 py-0.5 rounded bg-[#D4AF37]/20 border border-[#D4AF37]/50 text-[#F5D76E] text-[10px] font-bold">
                            Selected Office
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#B8B8B8] mt-1 leading-relaxed">{office.address}</p>
                    </div>
                    {office.distanceKm !== undefined && (
                      <span className="px-2.5 py-1 rounded-lg bg-[#080808] border border-[#D4AF37]/40 text-[#F5D76E] text-[11px] font-bold whitespace-nowrap shrink-0">
                        {office.distanceKm} km
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#B8B8B8]">
                    <span>
                      {st('officePhonePrefix')}{' '}
                      <strong className="text-white">
                        {office.phone || st('officeNoVerifiedPhone')}
                      </strong>
                    </span>
                    {office.hoursSummary && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3 text-[#D4AF37]" />
                        <span>{office.hoursSummary}</span>
                      </span>
                    )}
                  </div>

                  {officeServices.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {officeServices.slice(0, 4).map((srv, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded bg-[#080808] border border-[#D4AF37]/25 text-[10px] font-semibold text-[#F5D76E]"
                        >
                          {tDynamic(srv)}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {onSelectOffice && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveOfficeId(office.id);
                          onSelectOffice(toSelectedOffice(office));
                        }}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                          selectedOfficeId === office.id
                            ? 'bg-[#F5D76E] text-[#080808]'
                            : 'bg-[#080808] hover:bg-[#D4AF37] text-[#F5D76E] hover:text-[#080808] border border-[#D4AF37]/50'
                        }`}
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{selectedOfficeId === office.id ? 'Selected' : 'Select Office'}</span>
                      </button>
                    )}

                    {onBookAppointment && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveOfficeId(office.id);
                          onSelectOffice?.(toSelectedOffice(office));
                          onBookAppointment(toSelectedOffice(office));
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#D4AF37] hover:bg-[#F5D76E] text-[#080808] text-[11px] font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Calendar className="w-3 h-3" />
                        <span>Book Appointment</span>
                      </button>
                    )}

                    <a
                      href={directionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-[#080808] hover:bg-[#202020] text-[#F5D76E] border border-[#D4AF37]/40 text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Navigation className="w-3 h-3" />
                      <span>{dtDoc('getDirections')}</span>
                    </a>

                    {office.phone ? (
                      <a
                        href={`tel:${office.phone.replace(/[^\d+]/g, '')}`}
                        className="px-3 py-1.5 rounded-lg bg-[#080808] hover:bg-[#202020] text-white border border-[#D4AF37]/40 text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors"
                      >
                        <PhoneCall className="w-3 h-3 text-[#D4AF37]" />
                        <span>{dtDoc('callOffice')}</span>
                      </a>
                    ) : (
                      <span className="px-2.5 py-1.5 rounded-lg bg-[#080808]/60 text-[#777] border border-[#333] text-[11px] font-medium">
                        {st('officeNoVerifiedPhone')}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => handleFocusOfficeOnMap(office)}
                      className="px-3 py-1.5 rounded-lg bg-[#080808] hover:bg-[#202020] text-[#B8B8B8] hover:text-white border border-[#333] text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <MapPin className="w-3 h-3 text-[#D4AF37]" />
                      <span>{dtDoc('viewOnMap')}</span>
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export const GovernmentOfficeFinder: React.FC<GovernmentOfficeFinderProps> = props => {
  const { st } = useSchemeTranslation();
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
  const mapsLang =
    props.language === 'cg'
      ? 'hi'
      : props.language === 'bn-BD'
      ? 'bn'
      : ['en', 'hi', 'mr', 'ta', 'te', 'kn', 'ml', 'gu', 'pa', 'bn', 'or', 'as', 'ur', 'ne', 'si', 'ar', 'fr', 'es', 'de', 'pt', 'ru', 'ja', 'ko', 'zh'].includes(
          props.language
        )
      ? props.language
      : 'en';

  if (!apiKey) {
    return (
      <div className="bg-[#202020] border border-[#D4AF37]/30 rounded-2xl p-6 text-center space-y-3">
        <MapPin className="w-8 h-8 text-[#D4AF37] mx-auto" />
        <h3 className="text-sm font-bold text-white">{st('officeMapsKeyInactive')}</h3>
        <p className="text-xs text-[#B8B8B8] max-w-lg mx-auto">
          {st('officeMapsKeyInactiveSub')}
        </p>
        <a
          href={props.officialOfficeFinderUrl || 'https://locator.csccloud.in/'}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D4AF37] text-[#080808] font-bold text-xs"
        >
          <span>{st('officeOpenOfficialLocator')}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    );
  }

  return (
    <APIProvider
      apiKey={apiKey}
      libraries={MAPS_LIBRARIES}
      language={mapsLang}
      region="IN"
    >
      <OfficeFinderInner {...props} />
    </APIProvider>
  );
};
