import { useState, useEffect, useCallback } from 'react';
import MapContainer from './components/MapContainer';
import { Header }   from './components/Header';
import { Sidebar }  from './components/Sidebar/Sidebar';
import { AlgoStepPanel } from './components/AlgoStepPanel';
import type { AlgoType }  from './components/AlgoStepPanel';
import { ToastContainer } from './components/ui/Toast';
import type { ToastMessage, ToastType } from './components/ui/Toast';
import { RouteRecommendationsOverlay } from './components/RouteRecommendationsOverlay';
import { AnalyticsOverlay }            from './components/AnalyticsOverlay';
import { fetchRoutes, fetchAllModes } from './lib/routing';
import type { SelectedLocation, OSRMResult, TransportMode, MetroSegment } from './lib/routing';
import { runDijkstra, snapToGraph } from './lib/dijkstra';
import type { DijkstraResult } from './lib/dijkstra';
import { recommendBestMode, clearRecommenderCache } from './lib/recommender';
import type { Recommendation } from './lib/recommender';
import { findMetroPath, candidateStations, METRO_STATIONS, METRO_LINES } from './lib/metroData';
import { getCurrentTraffic } from './lib/traffic';
import {
  fetchNetwork, fetchRoute, fetchCompareAll, fetchRecommendations,
  closeRoad, openRoad, updateTraffic, fetchStatus,
} from './lib/api';
import type {
  NetworkNode, NetworkEdge,
  RecommendationsResponse, ComparisonResponse, RouteResponse,
} from './lib/api';
import './App.css';



function App() {
  /* ── General ── */
  const [currentPosition, setCurrentPosition] = useState<[number, number] | null>(null);
  const [isCustomGraphMode, setIsCustomGraphMode] = useState(false);
  const [isSearching,       setIsSearching]       = useState(false);
  const [toasts,            setToasts]            = useState<ToastMessage[]>([]);

  /* ── Mode 1: Multi-Modal ── */
  const [origin,         setOrigin]         = useState<SelectedLocation | null>(null);
  const [destination,    setDestination]    = useState<SelectedLocation | null>(null);
  const [mode,           setMode]           = useState<TransportMode>('car');
  const [routeResult,    setRouteResult]    = useState<OSRMResult | null>(null);
  const [activeRouteIdx, setActiveRouteIdx] = useState(0);
  const [metroSegments,  setMetroSegments]  = useState<MetroSegment[]>([]);
  const [blockLocations, setBlockLocations] = useState<SelectedLocation[]>([]);
  const [isAddingBlock,  setIsAddingBlock]  = useState(false);
  const [showHotspots,   setShowHotspots]   = useState(true);
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const [isRecommending, setIsRecommending] = useState(false);

  /* ── Mode 2: Custom Graph ── */
  const [networkNodes,   setNetworkNodes]   = useState<NetworkNode[]>([]);
  const [networkEdges,   setNetworkEdges]   = useState<NetworkEdge[]>([]);
  const [networkVersion, setNetworkVersion] = useState(-1);
  const [customOrigin,   setCustomOrigin]   = useState('');
  const [customDest,     setCustomDest]     = useState('');
  const [customAlgo,     setCustomAlgo]     = useState<'dijkstra' | 'astar' | 'floyd_warshall'>('dijkstra');
  const [customRecs,     setCustomRecs]     = useState<RecommendationsResponse | null>(null);
  const [activeRecKey,   setActiveRecKey]   = useState<'fastest' | 'shortest' | 'least_traffic' | 'balanced'>('fastest');
  const [customComp,     setCustomComp]     = useState<ComparisonResponse | null>(null);
  const [activeRoute,    setActiveRoute]    = useState<RouteResponse | null>(null);
  const [polling,        setPolling]        = useState(true);

  /* ── Algorithm trace (shared) ── */
  const [algoSteps, setAlgoSteps] = useState<any[]>([]);
  const [algoType,  setAlgoType]  = useState<AlgoType>('none');
  const [algoPath,  setAlgoPath]  = useState<string[]>([]);

  /* ── Toast helpers ── */
  const addToast = useCallback((message: string, type: ToastType) => {
    const id = Math.random().toString(36).slice(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
  }, []);
  const removeToast = (id: string) => setToasts(p => p.filter(t => t.id !== id));

  /* ── GPS ── */
  useEffect(() => {
    if (!navigator.geolocation) return;
    const wid = navigator.geolocation.watchPosition(
      pos => setCurrentPosition([pos.coords.latitude, pos.coords.longitude]),
      err => console.warn('GPS:', err.message),
      { enableHighAccuracy: true, timeout: 15000 },
    );
    return () => navigator.geolocation.clearWatch(wid);
  }, []);

  /* ── Load graph network on first switch to DAA mode ── */
  useEffect(() => {
    if (!isCustomGraphMode || networkNodes.length > 0) return;
    (async () => {
      try {
        const [net, stat] = await Promise.all([fetchNetwork(), fetchStatus()]);
        setNetworkNodes(net.nodes);
        setNetworkEdges(net.edges);
        setNetworkVersion(stat.version);
      } catch {
        addToast('Cannot reach backend. Is Flask running on port 5000?', 'error');
      }
    })();
  }, [isCustomGraphMode, networkNodes.length, addToast]);

  /* ── 5-second live polling ── */
  useEffect(() => {
    if (!isCustomGraphMode || !polling) return;
    const tick = async () => {
      try {
        const stat = await fetchStatus();
        if (stat.version === networkVersion) return;           // no change
        setNetworkVersion(stat.version);
        const net = await fetchNetwork();
        setNetworkNodes(net.nodes);
        setNetworkEdges(net.edges);
        if (customOrigin && customDest) {
          const [recs, comp] = await Promise.all([
            fetchRecommendations(customOrigin, customDest, customAlgo),
            fetchCompareAll(customOrigin, customDest, 'time'),
          ]);
          setCustomRecs(recs);
          setCustomComp(comp);
          const det = recs[activeRecKey];
          if (det?.found && det.path)
            setActiveRoute({ path: det.path, path_ids: det.path_ids ?? [], cost: 0,
              distance_km: det.distance_km ?? 0, duration_min: det.duration_min ?? 0,
              traffic_score: det.traffic_score ?? 0, balanced_score: det.balanced_score ?? 0,
              steps: [], analytics: det.analytics ?? { execution_time_ms:0, memory_usage_kb:0, nodes_visited:0 } });
          addToast('Traffic updated — routes recomputed live!', 'info');
        }
      } catch { /* silent */ }
    };
    tick();
    const id = setInterval(tick, 5000);
    return () => clearInterval(id);
  }, [isCustomGraphMode, polling, networkVersion, customOrigin, customDest, customAlgo, activeRecKey, addToast]);

  /* ═══════════════════════════════════════════════
     HANDLERS
  ═══════════════════════════════════════════════ */

  const handleUseMyLocation = useCallback(() => {
    if (!currentPosition) { addToast('GPS unavailable — allow location access.', 'error'); return; }
    setOrigin({ name: 'My Location', lat: currentPosition[0], lon: currentPosition[1] });
    setRouteResult(null);
    addToast('Current location set as origin.', 'info');
  }, [currentPosition, addToast]);

  /* Mode 1 search */
  const handleSearch = useCallback(async () => {
    if (!origin || !destination) return;
    setIsSearching(true);
    setRouteResult(null); setMetroSegments([]); setActiveRouteIdx(0);
    setAlgoSteps([]); setAlgoType('none'); setAlgoPath([]);
    setRecommendation(null); clearRecommenderCache();
    try {
      const result = await fetchRoutes(origin, destination, mode, blockLocations);
      setRouteResult(result);
      if (result.metroSegments) setMetroSegments(result.metroSegments);
      addToast(`Route found — ${result.routes[0].distanceKm} km, ~${result.routes[0].trafficDurationMin} min`, 'success');

      if (mode === 'metro') {
        const oSt = candidateStations(origin.lat, origin.lon, 1)[0];
        const dSt = candidateStations(destination.lat, destination.lon, 1)[0];
        setAlgoSteps([]);
        setAlgoType('none');
        const metroRes = findMetroPath(oSt.id, dSt.id);
        setAlgoPath(metroRes ? metroRes.path.map(s => s.name) : []);
      } else {
        const src = snapToGraph(origin.lat, origin.lon);
        const dst = snapToGraph(destination.lat, destination.lon);
        const dRes: DijkstraResult = runDijkstra(src.id, dst.id, getCurrentTraffic().multiplier);
        setAlgoSteps(dRes.steps); setAlgoType('dijkstra'); setAlgoPath(dRes.pathLabels);
      }

      setIsRecommending(true);
      const allModes = await fetchAllModes(origin, destination, blockLocations);
      setRecommendation(recommendBestMode(allModes));
    } catch (e: any) {
      addToast(e.message ?? 'No route found.', 'error');
    } finally {
      setIsSearching(false);
      setIsRecommending(false);
    }
  }, [origin, destination, mode, blockLocations, addToast]);

  /* Mode 2 search */
  const handleCustomSearch = useCallback(async () => {
    if (!customOrigin || !customDest) return;
    setIsSearching(true);
    setAlgoSteps([]); setAlgoType('none'); setAlgoPath([]);
    setActiveRoute(null); setCustomRecs(null); setCustomComp(null);
    try {
      const [res, recs, comp] = await Promise.all([
        fetchRoute(customOrigin, customDest, customAlgo, 'time'),
        fetchRecommendations(customOrigin, customDest, customAlgo),
        fetchCompareAll(customOrigin, customDest, 'time'),
      ]);
      setActiveRoute(res);
      setAlgoSteps(res.steps);
      setAlgoType(customAlgo === 'astar' ? 'astar' : customAlgo === 'floyd_warshall' ? ('floyd_warshall' as any) : 'dijkstra');
      setAlgoPath(res.path.map(n => n.name));
      setCustomRecs(recs);
      setCustomComp(comp);
      setActiveRecKey('fastest');
      addToast('Routes computed successfully!', 'success');
    } catch (err: any) {
      addToast(err.message ?? 'Failed to compute routes.', 'error');
    } finally {
      setIsSearching(false);
    }
  }, [customOrigin, customDest, customAlgo, addToast]);

  const handleSelectRec = (key: typeof activeRecKey) => {
    setActiveRecKey(key);
    const det = customRecs?.[key];
    if (det?.found && det.path)
      setActiveRoute({ path: det.path, path_ids: det.path_ids ?? [], cost: 0,
        distance_km: det.distance_km ?? 0, duration_min: det.duration_min ?? 0,
        traffic_score: det.traffic_score ?? 0, balanced_score: det.balanced_score ?? 0,
        steps: [], analytics: det.analytics ?? { execution_time_ms:0, memory_usage_kb:0, nodes_visited:0 } });
  };

  const handleSetMode = (m: TransportMode) => {
    setMode(m); setRouteResult(null); setMetroSegments([]); setActiveRouteIdx(0);
  };

  /* Map click — road-block placement (mode 1) or node snap (mode 2) */
  const handleMapClick = useCallback(async (lat: number, lon: number) => {
    if (isCustomGraphMode) {
      if (!networkNodes.length) return;
      const nearest = networkNodes.reduce((best, n) => {
        const d = (n.lat - lat) ** 2 + (n.lng - lon) ** 2;
        return d < (best.d ?? Infinity) ? { n, d } : best;
      }, {} as { n?: NetworkNode; d?: number }).n;
      if (!nearest) return;
      if (!customOrigin) {
        setCustomOrigin(nearest.id);
        addToast(`Origin → ${nearest.name}`, 'info');
      } else {
        setCustomDest(nearest.id);
        addToast(`Destination → ${nearest.name}`, 'info');
      }
      return;
    }
    try {
      const p = new URLSearchParams({ format:'json', lat:String(lat), lon:String(lon), zoom:'17' });
      const data = await (await fetch(`https://nominatim.openstreetmap.org/reverse?${p}`)).json();
      const name = data.display_name?.split(',').slice(0, 2).join(',').trim() ?? `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
      setBlockLocations(prev => [...prev, { name, lat, lon }]);
      addToast(`Block added at ${name}`, 'error');
    } catch {
      setBlockLocations(prev => [...prev, { name:`${lat.toFixed(4)}, ${lon.toFixed(4)}`, lat, lon }]);
    }
    setIsAddingBlock(false);
  }, [isCustomGraphMode, networkNodes, customOrigin, addToast]);

  /* Closure & traffic handlers */
  const handleToggleClosure = async (src: string, dst: string, isClosed: boolean) => {
    try {
      const stat = isClosed ? await openRoad(src, dst) : await closeRoad(src, dst);
      addToast(isClosed ? 'Road opened.' : 'Road closed.', isClosed ? 'success' : 'error');
      setNetworkVersion(stat.version);           // triggers polling refresh
    } catch (e: any) { addToast(e.message, 'error'); }
  };

  const handleUpdateTraffic = async (src: string, dst: string, level: string) => {
    try {
      const stat = await updateTraffic(src, dst, level);
      addToast(`Traffic → ${level}`, 'success');
      setNetworkVersion(stat.version);
    } catch (e: any) { addToast(e.message, 'error'); }
  };

  const handleRandomizeTraffic = async () => {
    try {
      const net = await fetchNetwork();
      setNetworkNodes(net.nodes);
      setNetworkEdges(net.edges);
      addToast('Traffic levels refreshed.', 'success');
    } catch { addToast('Refresh failed.', 'error'); }
  };

  /* ── Coordinate helpers ── */
  const getNodeCoords = (id: string): [number, number] | null => {
    const n = networkNodes.find(n => n.id === id);
    return n ? [n.lat, n.lng] : null;
  };
  const originCoords = isCustomGraphMode ? getNodeCoords(customOrigin)
    : (origin ? [origin.lat, origin.lon] as [number, number] : null);
  const destCoords   = isCustomGraphMode ? getNodeCoords(customDest)
    : (destination ? [destination.lat, destination.lon] as [number, number] : null);

  /* ── Has algo panel (to push recommendations overlay up) ── */

  /* ══════════════════════════════════════════════════════════
     RENDER
  ══════════════════════════════════════════════════════════ */
  return (
    <div className="app-layout">
      <Header isSearching={isSearching} routeFound={isCustomGraphMode ? !!activeRoute : !!routeResult} />

      <div className="main-content">

        {/* ────── LEFT SIDEBAR ────── */}
        <Sidebar
          isCustomGraphMode={isCustomGraphMode}
          onToggleMode={val => {
            setIsCustomGraphMode(val);
            setAlgoSteps([]); setAlgoType('none'); setAlgoPath([]);
          }}
          /* Mode 1 */
          origin={origin}
          setOrigin={l => { setOrigin(l); setRouteResult(null); setRecommendation(null); }}
          destination={destination}
          setDestination={l => { setDestination(l); setRouteResult(null); setRecommendation(null); }}
          mode={mode}               setMode={handleSetMode}
          onSearch={handleSearch}   onUseMyLocation={handleUseMyLocation}
          isSearching={isSearching} hasLocation={!!currentPosition}
          routeResult={routeResult}
          activeRouteIdx={activeRouteIdx} onSelectRoute={setActiveRouteIdx}
          blockLocations={blockLocations} onRemoveBlock={i => setBlockLocations(p => p.filter((_, j) => j !== i))}
          isAddingBlock={isAddingBlock}   onToggleAddBlock={() => setIsAddingBlock(p => !p)}
          showHotspots={showHotspots}     onToggleHotspots={() => setShowHotspots(p => !p)}
          recommendation={recommendation}
          isRecommending={isRecommending}
          currentMode={mode}
          /* Mode 2 */
          networkNodes={networkNodes}
          networkEdges={networkEdges}
          customOrigin={customOrigin}
          onCustomOriginChange={v => { setCustomOrigin(v); setActiveRoute(null); setCustomRecs(null); }}
          customDestination={customDest}
          onCustomDestinationChange={v => { setCustomDest(v); setActiveRoute(null); setCustomRecs(null); }}
          customAlgorithm={customAlgo}
          onCustomAlgorithmChange={setCustomAlgo}
          onCustomSearch={handleCustomSearch}
          onRemoveClosure={(src, dst) => handleToggleClosure(src, dst, true)}
          onRandomizeTraffic={handleRandomizeTraffic}
          isPollingActive={polling}
          onTogglePolling={() => setPolling(p => !p)}
        />

        {/* ────── MAP + OVERLAYS ────── */}
        <div className={`map-container-wrapper${isAddingBlock ? ' cursor-crosshair' : ''}`}>

          {/* Block mode hint */}
          {isAddingBlock && (
            <div className="map-hint" style={{ background:'rgba(239,68,68,0.9)', color:'white', borderColor:'transparent' }}>
              🚫 Click on the map to place a road block
            </div>
          )}

          {/* Empty state hint */}
          {!routeResult && !activeRoute && !isSearching && !origin && !customOrigin && (
            <div className="map-hint">
              {isCustomGraphMode
                ? '⚙️ Select origin & destination, then click "Find Route"'
                : '🔍 Choose a transport mode and search any two places in Bangalore'}
            </div>
          )}

          {/* The Map */}
          <MapContainer
            routes={routeResult?.routes ?? []}
            activeRouteIdx={activeRouteIdx}
            onRouteSelect={setActiveRouteIdx}
            currentPosition={currentPosition}
            originCoords={originCoords}
            destCoords={destCoords}
            blockLocations={blockLocations}
            showHotspots={showHotspots}
            isAddingBlock={isAddingBlock}
            onMapClick={handleMapClick}
            metroSegments={metroSegments}
            isCustomGraphMode={isCustomGraphMode}
            networkNodes={networkNodes}
            networkEdges={networkEdges}
            activePathIds={activeRoute?.path_ids ?? []}
            onNodeSelect={(id, type) => {
              if (type === 'origin') { setCustomOrigin(id); setActiveRoute(null); setCustomRecs(null); }
              else                   { setCustomDest(id);   setActiveRoute(null); setCustomRecs(null); }
            }}
            onToggleClosure={handleToggleClosure}
            onUpdateTraffic={handleUpdateTraffic}
          />

          {/* ── OVERLAY: Algorithm Trace (bottom-left) ── */}
          {algoSteps.length > 0 && (
            <AlgoStepPanel steps={algoSteps} algoType={algoType} pathLabels={algoPath} />
          )}

          {/* ── OVERLAYS: right column — Recommendations + Analytics (DAA mode only) ── */}
          {isCustomGraphMode && (customRecs || isSearching || customComp) && (
            <div style={{
              position: 'absolute',
              bottom: 24,
              right: 24,
              zIndex: 900,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              maxHeight: 'calc(100vh - 120px)',
              overflowY: 'auto',
            }}>
              <RouteRecommendationsOverlay
                recommendations={customRecs}
                activeKey={activeRecKey}
                onSelect={handleSelectRec}
                isSearching={isSearching}
              />
              {customComp && (
                <AnalyticsOverlay comparison={customComp} activeAlgo={customAlgo} />
              )}
            </div>
          )}
        </div>
      </div>

      <ToastContainer toasts={toasts} onDismiss={removeToast} />
    </div>
  );
}

export default App;
