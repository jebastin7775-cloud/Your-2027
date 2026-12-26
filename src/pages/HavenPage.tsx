import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bath,
  BedDouble,
  Bot,
  Check,
  Heart,
  Home,
  Lightbulb,
  Music2,
  Pause,
  Play,
  Power,
  Settings,
  SkipBack,
  SkipForward,
  Sofa,
  Sun,
  Utensils,
} from 'lucide-react';

const ROOM_VIDEO =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261118_005751_ccbea518-0364-45d9-8951-be0c8e36bd0a.mp4';
const ROOM_POSTER =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261118_005657_e8371ddf-b918-4539-b7c2-07cd5010e4e6.png&w=1920&q=85';

type RoomId = 'favorites' | 'living' | 'kitchen' | 'bathroom' | 'bedroom';

interface RoomConfig {
  id: RoomId;
  label: string;
  dialTitle: string;
  defaultTemp: number;
  minTemp: number;
  maxTemp: number;
  unitLabel: string;
  activeStatus: string;
  sceneName: string;
  applianceName: string;
  applianceIdle: string;
  applianceActive: string;
  lightsName: string;
  cameraImage?: string;
}

const ROOMS: Record<RoomId, RoomConfig> = {
  favorites: {
    id: 'favorites',
    label: 'Favorites',
    dialTitle: 'Thermostat',
    defaultTemp: 22,
    minTemp: 16,
    maxTemp: 30,
    unitLabel: 'Target temperature',
    activeStatus: 'Heating',
    sceneName: 'Morning',
    applianceName: 'Robot vacuum',
    applianceIdle: 'Docked · 100% battery',
    applianceActive: 'Cleaning',
    lightsName: 'Ceiling lights',
  },
  living: {
    id: 'living',
    label: 'Living room',
    dialTitle: 'Thermostat',
    defaultTemp: 22,
    minTemp: 16,
    maxTemp: 30,
    unitLabel: 'Target temperature',
    activeStatus: 'Heating',
    sceneName: 'Morning',
    applianceName: 'Robot vacuum',
    applianceIdle: 'Docked · 100% battery',
    applianceActive: 'Cleaning',
    lightsName: 'Ceiling lights',
  },
  kitchen: {
    id: 'kitchen',
    label: 'Kitchen',
    dialTitle: 'Oven',
    defaultTemp: 180,
    minTemp: 50,
    maxTemp: 250,
    unitLabel: 'Oven temperature',
    activeStatus: 'Preheating',
    sceneName: 'Breakfast',
    applianceName: 'Dishwasher',
    applianceIdle: 'Idle',
    applianceActive: 'Washing',
    lightsName: 'Pendant lights',
    cameraImage:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261118_005653_23f1bd6a-f11f-492b-99af-c726f290bb4e.png&w=1100&q=85',
  },
  bathroom: {
    id: 'bathroom',
    label: 'Bathroom',
    dialTitle: 'Floor heat',
    defaultTemp: 26,
    minTemp: 16,
    maxTemp: 32,
    unitLabel: 'Floor temperature',
    activeStatus: 'Heating',
    sceneName: 'Spa',
    applianceName: 'Towel warmer',
    applianceIdle: 'Off',
    applianceActive: 'Warming',
    lightsName: 'Mirror light',
    cameraImage:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261118_005653_c18141e3-13e9-4ca0-b182-094207ea14b2.png&w=1100&q=85',
  },
  bedroom: {
    id: 'bedroom',
    label: 'Bedroom',
    dialTitle: 'Thermostat',
    defaultTemp: 19,
    minTemp: 16,
    maxTemp: 30,
    unitLabel: 'Target temperature',
    activeStatus: 'Cooling',
    sceneName: 'Wind down',
    applianceName: 'Air purifier',
    applianceIdle: 'Standby',
    applianceActive: 'Purifying',
    lightsName: 'Bedside lamps',
    cameraImage:
      'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261118_005652_b7c02446-6122-4a60-bf93-2f968214b55e.png&w=1100&q=85',
  },
};

interface Track {
  title: string;
  artist: string;
  durationSec: number;
  art: string;
}

const TRACKS: Track[] = [
  {
    title: 'Slow Bloom',
    artist: 'Nami',
    durationSec: 204,
    art: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261118_005653_8b53b6f2-a379-434c-9c37-3766a3c6ae3f.png&w=400&q=85',
  },
  {
    title: 'Sea Glass',
    artist: 'Oda Marin',
    durationSec: 188,
    art: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261118_005653_bd9be7e9-7cc8-4336-9688-ba74f5a13e75.png&w=400&q=85',
  },
  {
    title: 'Fern Light',
    artist: 'Juniper',
    durationSec: 222,
    art: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261118_005653_60c08159-38f9-4ed3-a13d-e9c65cee4f7b.png&w=400&q=85',
  },
];

const ROOM_TABS: {
  id: RoomId;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'favorites', label: 'Favorites', icon: Heart },
  { id: 'living', label: 'Living room', icon: Sofa },
  { id: 'kitchen', label: 'Kitchen', icon: Utensils },
  { id: 'bathroom', label: 'Bathroom', icon: Bath },
  { id: 'bedroom', label: 'Bedroom', icon: BedDouble },
];

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function formatRecClock(d: Date): string {
  return [d.getHours(), d.getMinutes(), d.getSeconds()]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
}

interface HavenPageProps {
  brightness: number;
  onBrightnessChange: (val: number) => void;
  lightsOn: boolean;
  onLightsChange: (on: boolean) => void;
}

export const HavenPage: React.FC<HavenPageProps> = ({
  brightness,
  onBrightnessChange,
  lightsOn,
  onLightsChange,
}) => {
  const [activeRoom, setActiveRoom] = useState<RoomId>('living');
  const [curtainKey, setCurtainKey] = useState(0);
  const [cameraExpanded, setCameraExpanded] = useState(false);

  const [temp, setTemp] = useState<number>(22);
  const [dialOn, setDialOn] = useState<boolean>(true);
  const dialSvgRef = useRef<SVGSVGElement | null>(null);
  const draggingDialRef = useRef(false);

  const sliderRef = useRef<HTMLDivElement | null>(null);
  const [draggingSlider, setDraggingSlider] = useState(false);

  const [sceneSpinning, setSceneSpinning] = useState(false);
  const [applianceOn, setApplianceOn] = useState(false);
  const [applianceProgress, setApplianceProgress] = useState(0);

  const [trackIdx, setTrackIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [elapsedSec, setElapsedSec] = useState(72);

  const [recClock, setRecClock] = useState(() => formatRecClock(new Date()));
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const room = ROOMS[activeRoom];
  const currentTrack = TRACKS[trackIdx];

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2400);
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      setRecClock(formatRecClock(new Date()));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => {
        if (prev + 1 >= currentTrack.durationSec) {
          setTrackIdx((t) => (t + 1) % TRACKS.length);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlaying, currentTrack.durationSec]);

  useEffect(() => {
    if (!applianceOn) return;
    const id = window.setInterval(() => {
      setApplianceProgress((prev) => {
        if (prev + 2 >= 100) {
          setApplianceOn(false);
          showToast(`${room.applianceName} finished`);
          return 0;
        }
        return prev + 2;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [applianceOn, room.applianceName, showToast]);

  const handleRoomSwitch = (id: RoomId) => {
    if (id === activeRoom) return;
    setActiveRoom(id);
    setCurtainKey((k) => k + 1);
    setTemp(ROOMS[id].defaultTemp);
    setApplianceOn(false);
    setApplianceProgress(0);
    showToast(`Switched to ${ROOMS[id].label}`);
  };

  const dialRatio = useMemo(() => {
    const span = room.maxTemp - room.minTemp;
    return Math.max(0, Math.min(1, (temp - room.minTemp) / span));
  }, [temp, room.minTemp, room.maxTemp]);

  const updateTempFromPointer = (clientX: number, clientY: number) => {
    const svg = dialSvgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let deg = (Math.atan2(clientX - cx, -(clientY - cy)) * 180) / Math.PI;
    if (deg < -135) deg = -135;
    if (deg > 135) deg = 135;
    const ratio = (deg + 135) / 270;
    setTemp(Math.round(room.minTemp + ratio * (room.maxTemp - room.minTemp)));
  };

  const updateBrightnessFromPointer = (clientX: number) => {
    const el = sliderRef.current;
    if (!el || !lightsOn) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    onBrightnessChange(Math.max(1, Math.round(ratio * 100)));
  };

  const handlePlayScene = () => {
    setSceneSpinning(true);
    setTimeout(() => setSceneSpinning(false), 2400);
    onLightsChange(true);
    onBrightnessChange(86);
    setDialOn(true);
    setTemp(room.defaultTemp);
    setIsPlaying(true);
    showToast(`${room.sceneName} scene · lights 86%, ${room.defaultTemp}°, music on`);
  };

  const handlePrevTrack = () => {
    if (elapsedSec > 5) {
      setElapsedSec(0);
    } else {
      setTrackIdx((t) => (t - 1 + TRACKS.length) % TRACKS.length);
      setElapsedSec(0);
    }
  };

  const handleNextTrack = () => {
    setTrackIdx((t) => (t + 1) % TRACKS.length);
    setElapsedSec(0);
  };

  const radius = 104;
  const circumference = 2 * Math.PI * radius;
  const arcLength = circumference * 0.75;
  const activeArcLength = dialOn ? arcLength * dialRatio : 0;
  const knobAngleRad = ((-135 + dialRatio * 270 - 90) * Math.PI) / 180;
  const knobX = 130 + radius * Math.cos(knobAngleRad);
  const knobY = 130 + radius * Math.sin(knobAngleRad);

  return (
    <div className="space-y-4 text-white">
      {/* Room Switcher Pill */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-1 p-1 rounded-full bg-white/10 border border-white/15 overflow-x-auto max-w-full">
          {ROOM_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeRoom === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleRoomSwitch(tab.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
                style={{
                  backgroundColor: active ? '#ffffff' : 'transparent',
                  color: active ? '#1b1d19' : 'rgba(255,255,255,0.85)',
                }}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {cameraExpanded ? (
        <div
          onClick={() => setCameraExpanded(false)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && setCameraExpanded(false)}
          className="relative w-full h-[420px] sm:h-[460px] rounded-[24px] overflow-hidden cursor-pointer border border-white/20"
        >
          {room.cameraImage ? (
            <img
              src={room.cameraImage}
              alt={`${room.label} camera`}
              className="w-full h-full object-cover haven-ken-burns"
            />
          ) : (
            <video
              src={ROOM_VIDEO}
              poster={ROOM_POSTER}
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover scale-125"
            />
          )}
          <div className="haven-scanlines absolute inset-0 pointer-events-none" />
          <div className="absolute top-4 left-4 px-3 py-1 rounded-full haven-glass text-xs font-semibold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#7ee8d0] animate-pulse" />
            Live · Click to dock
          </div>
          <div className="absolute top-4 right-4 text-xs font-mono text-white/85">
            REC · {recClock}
          </div>
          <div className="absolute bottom-4 left-4">
            <p className="text-lg font-semibold">{room.label}</p>
            <p className="text-xs text-white/75">Live camera</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Left Column */}
          <div className="md:col-span-6 flex flex-col gap-3.5">
            {/* Live Camera */}
            <div
              onClick={() => setCameraExpanded(true)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setCameraExpanded(true)}
              className="haven-card relative h-48 sm:h-52 overflow-hidden cursor-pointer"
            >
              {room.cameraImage ? (
                <img
                  src={room.cameraImage}
                  alt={`${room.label} camera`}
                  className="w-full h-full object-cover haven-ken-burns"
                />
              ) : (
                <video
                  src={ROOM_VIDEO}
                  poster={ROOM_POSTER}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover scale-135"
                  style={{
                    transformOrigin: '62% 45%',
                    filter: 'contrast(1.06)',
                  }}
                />
              )}
              {curtainKey > 0 && (
                <div
                  key={curtainKey}
                  className="haven-curtain absolute inset-0 bg-[#1b1a14] pointer-events-none"
                />
              )}
              <div className="haven-scanlines absolute inset-0 pointer-events-none" />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(to bottom, rgba(0,0,0,0.28) 0%, transparent 35%, transparent 60%, rgba(0,0,0,0.5) 100%)',
                }}
              />
              <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full haven-glass text-[11px] font-semibold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#7ee8d0] animate-pulse" />
                Live
              </div>
              <div className="absolute top-3 right-3 text-[11px] font-mono text-white/85">
                REC · {recClock}
              </div>
              <div className="absolute bottom-3 left-3">
                <p className="text-sm font-semibold">{room.label}</p>
                <p className="text-[11px] text-white/75">Live camera</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="flex flex-col gap-3.5">
                {/* Scene Pill */}
                <div className="haven-card rounded-full px-3 py-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                      style={{
                        background: 'var(--haven-grad)',
                        color: '#142a26',
                      }}
                    >
                      <Sun
                        className={`w-5 h-5 ${sceneSpinning ? 'haven-spin' : ''}`}
                      />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">
                        {room.sceneName}
                      </p>
                      <p className="text-[11px] text-white/65">Scene</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handlePlayScene}
                    aria-label={`Play ${room.sceneName} scene`}
                    className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer shrink-0"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                  </button>
                </div>

                {/* Robot Vacuum / Appliance */}
                <div className="haven-card p-4 flex flex-col justify-between gap-3 flex-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-8 h-8 rounded-full bg-white/12 flex items-center justify-center">
                        <Bot className={`w-4 h-4 ${applianceOn ? 'haven-spin' : ''}`} />
                      </span>
                      <span className="w-8 h-8 rounded-full bg-white/12 flex items-center justify-center">
                        <Home className="w-4 h-4" />
                      </span>
                    </div>
                    <span className="text-xs text-white/75">
                      {applianceOn ? `${applianceProgress}%` : room.applianceIdle.split(' · ')[0]}
                    </span>
                  </div>

                  <div>
                    <p className="text-sm font-semibold">{room.applianceName}</p>
                    <p className="text-xs text-white/65 mt-0.5">
                      {applianceOn
                        ? `${room.applianceActive} · ${applianceProgress}% done`
                        : room.applianceIdle}
                    </p>
                    {applianceOn && (
                      <div className="mt-2 h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${applianceProgress}%`,
                            background: 'var(--haven-grad)',
                          }}
                        />
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={applianceOn}
                    aria-label={`Toggle ${room.applianceName}`}
                    onClick={() => {
                      const next = !applianceOn;
                      setApplianceOn(next);
                      if (!next) setApplianceProgress(0);
                      showToast(
                        next
                          ? `${room.applianceName} started`
                          : `${room.applianceName} paused`
                      );
                    }}
                    className="w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer"
                    style={{
                      backgroundColor: applianceOn
                        ? '#3cc4b4'
                        : 'rgba(255,255,255,0.2)',
                    }}
                  >
                    <span
                      className="block w-5 h-5 rounded-full bg-white transition-transform"
                      style={{
                        transform: applianceOn
                          ? 'translateX(20px)'
                          : 'translateX(0)',
                      }}
                    />
                  </button>
                </div>
              </div>

              {/* Ceiling Lights + Brightness Slider */}
              <div className="flex flex-col gap-3.5">
                <div
                  className={`p-4 flex flex-col justify-between gap-3 flex-1 ${
                    lightsOn ? 'haven-mint-card' : 'haven-card'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="w-9 h-9 rounded-full flex items-center justify-center"
                      style={{
                        backgroundColor: lightsOn
                          ? 'rgba(255,255,255,0.55)'
                          : 'rgba(255,255,255,0.12)',
                        boxShadow: lightsOn
                          ? `0 0 ${Math.round(brightness / 4)}px rgba(255,255,215,0.9)`
                          : 'none',
                      }}
                    >
                      <Lightbulb className="w-4 h-4" />
                    </span>
                    <span className="text-xs font-semibold">
                      {lightsOn ? 'On' : 'Off'}
                    </span>
                  </div>

                  <div>
                    <p className="text-sm font-semibold">{room.lightsName}</p>
                    <p className="text-xs mt-0.5 opacity-80">
                      {lightsOn ? `On · ${brightness}%` : 'Off'}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={lightsOn}
                    aria-label={`Toggle ${room.lightsName}`}
                    onClick={() => {
                      const next = !lightsOn;
                      onLightsChange(next);
                      showToast(
                        `${room.lightsName} ${next ? 'turned on' : 'turned off'}`
                      );
                    }}
                    className="w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer"
                    style={{
                      backgroundColor: lightsOn
                        ? 'rgba(20,42,38,0.28)'
                        : 'rgba(255,255,255,0.2)',
                    }}
                  >
                    <span
                      className="block w-5 h-5 rounded-full bg-white transition-transform"
                      style={{
                        transform: lightsOn
                          ? 'translateX(20px)'
                          : 'translateX(0)',
                      }}
                    />
                  </button>
                </div>

                {/* Brightness Slider */}
                <div
                  ref={sliderRef}
                  onPointerDown={(e) => {
                    if (!lightsOn) return;
                    setDraggingSlider(true);
                    e.currentTarget.setPointerCapture(e.pointerId);
                    updateBrightnessFromPointer(e.clientX);
                  }}
                  onPointerMove={(e) => {
                    if (draggingSlider) {
                      updateBrightnessFromPointer(e.clientX);
                    }
                  }}
                  onPointerUp={() => setDraggingSlider(false)}
                  className={`haven-card relative h-12 rounded-full overflow-hidden flex items-center justify-between px-4 cursor-pointer ${
                    !lightsOn ? 'opacity-45 grayscale cursor-not-allowed' : ''
                  }`}
                >
                  <div
                    className="absolute inset-y-0 left-0 rounded-full transition-all duration-150 pointer-events-none"
                    style={{
                      width: `${Math.max(18, brightness)}%`,
                      background: 'var(--haven-grad)',
                    }}
                  />
                  <Sun
                    className={`w-4 h-4 relative z-10 ${
                      draggingSlider ? 'haven-spin' : ''
                    }`}
                    style={{ color: '#142a26' }}
                  />
                  <span className="text-xs font-semibold relative z-10 text-white drop-shadow">
                    {brightness}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="md:col-span-6 flex flex-col gap-3.5">
            {/* Thermostat Dial */}
            <div className="haven-card p-5 flex flex-col items-center justify-between flex-1">
              <div className="w-full flex items-start justify-between">
                <div>
                  <h2 className="text-lg sm:text-xl font-semibold">
                    {room.dialTitle} · {temp}°
                  </h2>
                  <div className="mt-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-xs">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{
                        backgroundColor: !dialOn
                          ? '#9ca3af'
                          : room.activeStatus === 'Cooling'
                            ? '#7ee8d0'
                            : '#fb923c',
                      }}
                    />
                    <span>{dialOn ? room.activeStatus : 'Off'}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => showToast(`${room.dialTitle} schedule synced`)}
                  aria-label="Climate settings"
                  className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:rotate-120 transition-transform duration-300 cursor-pointer"
                >
                  <Settings className="w-4 h-4" />
                </button>
              </div>

              <div className="relative my-1 flex items-center justify-center">
                <svg
                  ref={dialSvgRef}
                  viewBox="0 0 260 260"
                  className="w-48 h-48 sm:w-52 sm:h-52 touch-none cursor-grab active:cursor-grabbing"
                  onPointerDown={(e) => {
                    if (!dialOn) return;
                    draggingDialRef.current = true;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    updateTempFromPointer(e.clientX, e.clientY);
                  }}
                  onPointerMove={(e) => {
                    if (draggingDialRef.current) {
                      updateTempFromPointer(e.clientX, e.clientY);
                    }
                  }}
                  onPointerUp={() => {
                    if (draggingDialRef.current) {
                      draggingDialRef.current = false;
                      showToast(`${room.dialTitle} set to ${temp}°`);
                    }
                  }}
                >
                  <defs>
                    <linearGradient
                      id="havenMintDial"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      <stop offset="0%" stopColor="#e3fbb0" />
                      <stop offset="45%" stopColor="#8ef0d6" />
                      <stop offset="100%" stopColor="#3cc4b4" />
                    </linearGradient>
                  </defs>

                  {Array.from({ length: 31 }).map((_, idx) => {
                    const frac = idx / 30;
                    const angle = ((-135 + frac * 270 - 90) * Math.PI) / 180;
                    const innerR = idx % 5 === 0 ? 74 : 79;
                    const outerR = 85;
                    const lit = dialOn && frac <= dialRatio;
                    return (
                      <line
                        key={idx}
                        x1={130 + innerR * Math.cos(angle)}
                        y1={130 + innerR * Math.sin(angle)}
                        x2={130 + outerR * Math.cos(angle)}
                        y2={130 + outerR * Math.sin(angle)}
                        stroke={
                          lit
                            ? 'rgba(255,255,255,0.9)'
                            : 'rgba(255,255,255,0.22)'
                        }
                        strokeWidth={idx % 5 === 0 ? 2 : 1.2}
                        strokeLinecap="round"
                      />
                    );
                  })}

                  <circle
                    cx="130"
                    cy="130"
                    r={radius}
                    fill="none"
                    stroke="rgba(40,42,38,0.45)"
                    strokeWidth="20"
                    strokeDasharray={`${arcLength} ${circumference}`}
                    strokeLinecap="round"
                    transform="rotate(135 130 130)"
                  />

                  <circle
                    cx="130"
                    cy="130"
                    r={radius}
                    fill="none"
                    stroke="url(#havenMintDial)"
                    strokeWidth="20"
                    strokeDasharray={`${activeArcLength} ${circumference}`}
                    strokeLinecap="round"
                    transform="rotate(135 130 130)"
                    style={{
                      transition: draggingDialRef.current
                        ? 'none'
                        : 'stroke-dasharray 0.7s var(--haven-out)',
                    }}
                  />

                  {dialOn && (
                    <circle
                      cx={knobX}
                      cy={knobY}
                      r="7"
                      fill="#ffffff"
                      className="pointer-events-none"
                    />
                  )}
                </svg>

                <button
                  type="button"
                  onClick={() => {
                    const next = !dialOn;
                    setDialOn(next);
                    showToast(
                      `${room.dialTitle} ${next ? 'turned on' : 'turned off'}`
                    );
                  }}
                  aria-label={`Toggle ${room.dialTitle}`}
                  className="absolute w-14 h-14 rounded-full bg-[#242824]/85 flex items-center justify-center cursor-pointer transition-shadow"
                  style={{
                    boxShadow: dialOn
                      ? '0 0 0 6px rgba(126, 232, 208, 0.25)'
                      : 'none',
                  }}
                >
                  <Power className="w-5 h-5 text-white" />
                </button>
              </div>

              <div className="text-center">
                <p className="text-3xl font-semibold">{temp}°</p>
                <p className="text-xs text-white/65">{room.unitLabel}</p>
              </div>
            </div>

            {/* Music Player */}
            <div className="haven-card p-4 flex items-center gap-4">
              <img
                src={currentTrack.art}
                alt={`${currentTrack.title} cover`}
                className="w-24 h-24 rounded-2xl object-cover shrink-0"
              />
              <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/12 text-[11px] font-medium ${
                      isPlaying ? '' : 'haven-eq-paused'
                    }`}
                  >
                    <Music2 className="w-3 h-3" style={{ color: '#7ee8d0' }} />
                    Now Playing
                    <span className="inline-flex items-end gap-0.5 h-3 ml-0.5">
                      <span
                        className="haven-eq-bar w-0.5 h-full bg-white rounded-full"
                        style={{ animationDelay: '0s' }}
                      />
                      <span
                        className="haven-eq-bar w-0.5 h-full bg-white rounded-full"
                        style={{ animationDelay: '0.25s' }}
                      />
                      <span
                        className="haven-eq-bar w-0.5 h-full bg-white rounded-full"
                        style={{ animationDelay: '0.45s' }}
                      />
                    </span>
                  </span>
                  <span className="text-[11px] text-white/70 tabular-nums">
                    {formatSeconds(elapsedSec)} /{' '}
                    {formatSeconds(currentTrack.durationSec)}
                  </span>
                </div>

                <div className="min-w-0">
                  <p className="text-base font-semibold truncate">
                    {currentTrack.title}
                  </p>
                  <p className="text-xs text-white/65 truncate">
                    {currentTrack.artist}
                  </p>
                </div>

                <div
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const ratio = Math.max(
                      0,
                      Math.min(1, (e.clientX - rect.left) / rect.width)
                    );
                    setElapsedSec(Math.round(ratio * currentTrack.durationSec));
                  }}
                  className="h-1.5 w-full rounded-full bg-white/20 overflow-hidden cursor-pointer"
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${(elapsedSec / currentTrack.durationSec) * 100}%`,
                      background: 'var(--haven-grad)',
                    }}
                  />
                </div>

                <div className="flex items-center justify-center gap-4 pt-0.5">
                  <button
                    type="button"
                    onClick={handlePrevTrack}
                    aria-label="Previous track"
                    className="p-1.5 text-white/80 hover:text-white cursor-pointer"
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    aria-label={isPlaying ? 'Pause music' : 'Play music'}
                    className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center cursor-pointer"
                  >
                    {isPlaying ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4 fill-current" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleNextTrack}
                    aria-label="Next track"
                    className="p-1.5 text-white/80 hover:text-white cursor-pointer"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 haven-glass px-4 py-2 rounded-full flex items-center gap-2 text-xs font-medium animate-page-in"
        >
          <span
            className="w-5 h-5 rounded-full flex items-center justify-center"
            style={{ background: 'var(--haven-grad)', color: '#142a26' }}
          >
            <Check className="w-3 h-3" strokeWidth={2.8} />
          </span>
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
};
