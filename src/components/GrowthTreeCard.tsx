import React, { useId, useState } from 'react';
import { CheckCircle2, Sparkles, X } from 'lucide-react';
import {
  GROWTH_STAGES,
  type GrowthTreeProgress,
} from '../utils/progress';

const TREE_MOTIVATIONS = [
  'Every little step helps you bloom.',
  'Your consistency is growing something beautiful.',
  'Keep showing up for yourself.',
] as const;

interface IllustrationProps {
  stage: 1 | 2 | 3 | 4 | 5 | 6;
  size?: number;
}

/**
 * 3D-illustrated animated cherry blossom tree across 6 distinct growth stages.
 */
export const CherryBlossomIllustration: React.FC<IllustrationProps> = ({
  stage,
  size = 112,
}) => {
  const uid = useId().replace(/:/g, '');
  const potGrad = `pot-${uid}`;
  const trunkGrad = `trunk-${uid}`;
  const leafGrad = `leaf-${uid}`;
  const blossomLight = `blossom-l-${uid}`;
  const blossomDeep = `blossom-d-${uid}`;
  const glowGrad = `glow-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 140 140"
      fill="none"
      aria-hidden="true"
      className="overflow-visible select-none"
    >
      <defs>
        <radialGradient id={glowGrad} cx="50%" cy="42%" r="50%">
          <stop offset="0%" stopColor="#fdf9f4" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#f8e4e6" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#f8e4e6" stopOpacity="0" />
        </radialGradient>

        <linearGradient id={potGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fdf9f4" />
          <stop offset="55%" stopColor="#edd8d2" />
          <stop offset="100%" stopColor="#d4b3ae" />
        </linearGradient>

        <linearGradient id={trunkGrad} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#7a5b58" />
          <stop offset="45%" stopColor="#9c7874" />
          <stop offset="100%" stopColor="#6b4e4c" />
        </linearGradient>

        <linearGradient id={leafGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#b9ccb1" />
          <stop offset="60%" stopColor="#8da387" />
          <stop offset="100%" stopColor="#6f8769" />
        </linearGradient>

        <radialGradient id={blossomLight} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#fdf9f4" />
          <stop offset="55%" stopColor="#f8dce2" />
          <stop offset="100%" stopColor="#df9fa7" />
        </radialGradient>

        <radialGradient id={blossomDeep} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#f8e4e6" />
          <stop offset="60%" stopColor="#d4969e" />
          <stop offset="100%" stopColor="#b5727b" />
        </radialGradient>
      </defs>

      {/* Soft sunlit halo */}
      <circle cx="70" cy="64" r="56" fill={`url(#${glowGrad})`} />

      {/* Ground / planter shadow */}
      <ellipse
        cx="70"
        cy="126"
        rx={stage >= 4 ? '34' : '26'}
        ry="5.5"
        fill="#8a686e"
        opacity="0.18"
      />

      {/* STAGE 1: Seed */}
      {stage === 1 && (
        <g className="tree-float">
          {/* 3D Ceramic planter */}
          <path
            d="M44 96H96L89 124C88.5 126 86.5 127 84 127H56C53.5 127 51.5 126 51 124L44 96Z"
            fill={`url(#${potGrad})`}
            stroke="#c8a8a3"
            strokeWidth="1.2"
          />
          <rect
            x="40"
            y="90"
            width="60"
            height="8"
            rx="4"
            fill="#fdf9f4"
            stroke="#cfb0ab"
            strokeWidth="1.1"
          />
          {/* Rich soil mound */}
          <path
            d="M46 90C54 83 86 83 94 90Z"
            fill="#7b605c"
          />
          {/* Glossy 3D rose-blush seed */}
          <path
            d="M70 72C76 76 78 84 74 88C71 91 69 91 66 88C62 84 64 76 70 72Z"
            fill={`url(#${blossomDeep})`}
            stroke="#9c626a"
            strokeWidth="1"
          />
          <ellipse
            cx="68.5"
            cy="79"
            rx="1.8"
            ry="3.5"
            transform="rotate(-15 68.5 79)"
            fill="#fdf9f4"
            opacity="0.65"
          />
          {/* Gentle morning sparkle */}
          <path
            d="M90 64L91.5 67.5L95 69L91.5 70.5L90 74L88.5 70.5L85 69L88.5 67.5L90 64Z"
            fill="#d4969e"
            opacity="0.75"
          />
        </g>
      )}

      {/* STAGE 2: Sprout */}
      {stage === 2 && (
        <g className="tree-float">
          <path
            d="M46 98H94L88 124C87.5 126 85.5 127 83 127H57C54.5 127 52.5 126 52 124L46 98Z"
            fill={`url(#${potGrad})`}
            stroke="#c8a8a3"
            strokeWidth="1.2"
          />
          <rect
            x="42"
            y="92"
            width="56"
            height="7"
            rx="3.5"
            fill="#fdf9f4"
            stroke="#cfb0ab"
            strokeWidth="1.1"
          />
          <path d="M48 92C56 86 84 86 92 92Z" fill="#7b605c" />
          {/* Curved tender green stem */}
          <path
            d="M70 90C69 78 72 68 70 56"
            stroke="#7f9878"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {/* Left & right 3D leaves */}
          <path
            d="M69 74C57 73 52 64 56 58C63 59 68 65 69 74Z"
            fill={`url(#${leafGrad})`}
          />
          <path
            d="M71 67C83 66 88 57 84 51C77 52 72 58 71 67Z"
            fill={`url(#${leafGrad})`}
          />
          {/* Tiny cherry blossom bud */}
          <circle
            cx="70"
            cy="53"
            r="5.5"
            fill={`url(#${blossomLight})`}
            stroke="#d4969e"
            strokeWidth="0.9"
          />
          <circle cx="68.5" cy="51.5" r="1.5" fill="#fdf9f4" opacity="0.8" />
        </g>
      )}

      {/* STAGE 3: Young Tree */}
      {stage === 3 && (
        <g className="tree-float">
          {/* Mossy mound */}
          <ellipse cx="70" cy="122" rx="22" ry="5" fill="#b4c4ac" opacity="0.7" />
          {/* Sculpted slender trunk */}
          <path
            d="M66 122C67 104 68 92 67 74C66 64 63 58 58 50M68 84C75 74 82 68 88 60"
            stroke={`url(#${trunkGrad})`}
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          {/* Muted green foliage clusters */}
          <circle cx="54" cy="50" r="14" fill={`url(#${leafGrad})`} opacity="0.9" />
          <circle cx="88" cy="58" r="12" fill={`url(#${leafGrad})`} opacity="0.88" />
          <circle cx="71" cy="44" r="15" fill={`url(#${leafGrad})`} />
          {/* First cherry blossoms */}
          <circle cx="50" cy="46" r="7.5" fill={`url(#${blossomLight})`} />
          <circle cx="74" cy="39" r="9" fill={`url(#${blossomDeep})`} />
          <circle cx="89" cy="56" r="7" fill={`url(#${blossomLight})`} />
          <circle cx="64" cy="50" r="6" fill={`url(#${blossomLight})`} />
          <circle cx="74" cy="39" r="2" fill="#fdf9f4" />
        </g>
      )}

      {/* STAGE 4: Growing Tree */}
      {stage === 4 && (
        <g className="tree-float">
          <ellipse cx="70" cy="123" rx="27" ry="5.5" fill="#b4c4ac" opacity="0.72" />
          {/* Layered 3D trunk & branches */}
          <path
            d="M64 123C66 104 66 90 65 72C64 60 54 50 44 44M68 123C71 102 72 86 76 70C80 58 88 50 96 44M68 82C68 68 70 54 70 40"
            stroke={`url(#${trunkGrad})`}
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          {/* Muted green base canopy */}
          <circle cx="46" cy="48" r="16" fill={`url(#${leafGrad})`} />
          <circle cx="94" cy="48" r="16" fill={`url(#${leafGrad})`} />
          <circle cx="70" cy="38" r="20" fill={`url(#${leafGrad})`} />
          {/* Layered 3D blossom clouds */}
          <circle cx="44" cy="45" r="12" fill={`url(#${blossomDeep})`} />
          <circle cx="95" cy="45" r="12" fill={`url(#${blossomDeep})`} />
          <circle cx="58" cy="33" r="14" fill={`url(#${blossomLight})`} />
          <circle cx="82" cy="34" r="13.5" fill={`url(#${blossomLight})`} />
          <circle cx="70" cy="44" r="14" fill={`url(#${blossomLight})`} />
          <circle cx="70" cy="26" r="11" fill={`url(#${blossomDeep})`} opacity="0.9" />
          {/* Blossom centers */}
          <circle cx="58" cy="32" r="2" fill="#fdf9f4" />
          <circle cx="82" cy="33" r="2" fill="#fdf9f4" />
          <circle cx="44" cy="45" r="1.8" fill="#fdf9f4" />
        </g>
      )}

      {/* STAGE 5: Blooming Tree */}
      {stage === 5 && (
        <g className="tree-float">
          <ellipse cx="70" cy="124" rx="30" ry="6" fill="#b4c4ac" opacity="0.75" />
          <path
            d="M62 124C65 104 65 88 63 72C60 58 48 48 36 44M72 124C74 102 75 86 79 70C84 58 94 48 104 44M68 86C68 70 70 54 70 38"
            stroke={`url(#${trunkGrad})`}
            strokeWidth="7.5"
            strokeLinecap="round"
          />
          {/* Subtle greenery peeking beneath blossoms */}
          <circle cx="40" cy="54" r="13" fill={`url(#${leafGrad})`} opacity="0.85" />
          <circle cx="100" cy="54" r="13" fill={`url(#${leafGrad})`} opacity="0.85" />
          {/* Rich 3D cherry blossom canopy */}
          <circle cx="38" cy="45" r="15" fill={`url(#${blossomDeep})`} />
          <circle cx="102" cy="45" r="15" fill={`url(#${blossomDeep})`} />
          <circle cx="54" cy="30" r="17" fill={`url(#${blossomLight})`} />
          <circle cx="86" cy="30" r="17" fill={`url(#${blossomLight})`} />
          <circle cx="70" cy="22" r="15" fill={`url(#${blossomDeep})`} />
          <circle cx="56" cy="47" r="15" fill={`url(#${blossomLight})`} />
          <circle cx="84" cy="47" r="15" fill={`url(#${blossomLight})`} />
          <circle cx="70" cy="39" r="16" fill={`url(#${blossomLight})`} />
          {/* Highlight petals */}
          <circle cx="53" cy="28" r="2.2" fill="#fdf9f4" />
          <circle cx="86" cy="29" r="2.2" fill="#fdf9f4" />
          <circle cx="70" cy="38" r="2.4" fill="#fdf9f4" />
        </g>
      )}

      {/* STAGE 6: Full Bloom */}
      {stage === 6 && (
        <g className="tree-float">
          <ellipse cx="70" cy="124" rx="34" ry="6.5" fill="#b4c4ac" opacity="0.78" />
          {/* Fallen blossom petals on ground */}
          <ellipse cx="48" cy="123" rx="3" ry="1.6" fill="#f8dce2" />
          <ellipse cx="90" cy="124" rx="3.2" ry="1.6" fill="#d4969e" />
          <ellipse cx="62" cy="126" rx="2.5" ry="1.4" fill="#fdf9f4" />

          {/* Expressive sculpted 3D trunk */}
          <path
            d="M61 124C65 104 65 88 61 70C56 56 44 48 30 44M73 124C75 102 76 86 81 70C86 56 98 48 110 44M68 86C68 68 70 50 70 32"
            stroke={`url(#${trunkGrad})`}
            strokeWidth="8"
            strokeLinecap="round"
          />
          {/* Muted greenery accents */}
          <circle cx="34" cy="54" r="13" fill={`url(#${leafGrad})`} opacity="0.82" />
          <circle cx="106" cy="54" r="13" fill={`url(#${leafGrad})`} opacity="0.82" />

          {/* Majestic multi-depth 3D canopy */}
          <circle cx="32" cy="44" r="17" fill={`url(#${blossomDeep})`} />
          <circle cx="108" cy="44" r="17" fill={`url(#${blossomDeep})`} />
          <circle cx="48" cy="27" r="19" fill={`url(#${blossomLight})`} />
          <circle cx="92" cy="27" r="19" fill={`url(#${blossomLight})`} />
          <circle cx="70" cy="18" r="18" fill={`url(#${blossomDeep})`} />
          <circle cx="50" cy="48" r="17" fill={`url(#${blossomLight})`} />
          <circle cx="90" cy="48" r="17" fill={`url(#${blossomLight})`} />
          <circle cx="70" cy="36" r="19" fill={`url(#${blossomLight})`} />
          <circle cx="70" cy="52" r="14" fill={`url(#${blossomDeep})`} opacity="0.85" />

          {/* Radiant sparkles */}
          <path
            d="M24 22L25.4 25.6L29 27L25.4 28.4L24 32L22.6 28.4L19 27L22.6 25.6L24 22Z"
            fill="#d4969e"
          />
          <path
            d="M116 20L117.4 23.6L121 25L117.4 26.4L116 30L114.6 26.4L111 25L114.6 23.6L116 20Z"
            fill="#d4969e"
          />
          <circle cx="70" cy="35" r="2.5" fill="#fdf9f4" />
          <circle cx="48" cy="26" r="2.2" fill="#fdf9f4" />
          <circle cx="92" cy="26" r="2.2" fill="#fdf9f4" />
        </g>
      )}

      {/* Subtle falling cherry blossom petals (Stages 4-6) */}
      {stage >= 4 && (
        <g>
          <ellipse
            cx="46"
            cy="52"
            rx="3.2"
            ry="1.9"
            fill="#f8dce2"
            stroke="#d4969e"
            strokeWidth="0.4"
            className="petal-fall-a"
          />
          <ellipse
            cx="94"
            cy="50"
            rx="2.8"
            ry="1.7"
            fill="#fdf9f4"
            stroke="#d4969e"
            strokeWidth="0.4"
            className="petal-fall-b"
          />
        </g>
      )}
    </svg>
  );
};

interface GrowthTreeCardProps {
  growth: GrowthTreeProgress;
}

export const GrowthTreeCard: React.FC<GrowthTreeCardProps> = ({ growth }) => {
  const [journeyOpen, setJourneyOpen] = useState(false);
  const motivation =
    TREE_MOTIVATIONS[(growth.stage - 1) % TREE_MOTIVATIONS.length];

  return (
    <>
      <button
        type="button"
        onClick={() => setJourneyOpen(true)}
        aria-label={`Growth Tree: Stage ${growth.stage} ${growth.stageName}. Click to open Growth Journey.`}
        className="haven-card p-4 sm:p-5 text-left w-full cursor-pointer group hover:-translate-y-0.5 transition-all"
      >
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-[#7c6367]">Growth Tree</p>
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#f8e4e6] text-[#b5727b] border border-[#d4969e]/40">
            Stage {growth.stage}
          </span>
        </div>

        <div className="mt-1 flex items-center gap-3">
          <div className="shrink-0 -my-2 -ml-1">
            <CherryBlossomIllustration stage={growth.stage} size={74} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-display text-xl sm:text-2xl font-semibold text-[#3d2b2e] leading-tight truncate">
              {growth.stageName}
            </p>
            <p className="text-[11px] text-[#7c6367] mt-0.5 truncate">
              {growth.totalPoints} growth pts
            </p>
            <div
              className="mt-2 h-1.5 w-full rounded-full overflow-hidden"
              style={{ backgroundColor: 'rgba(200, 141, 148, 0.2)' }}
            >
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${growth.progressToNextStage}%`,
                  background: 'linear-gradient(90deg, #8da387, #d4969e)',
                }}
              />
            </div>
            <p className="text-[10px] text-[#7c6367] mt-1 truncate">
              {growth.nextStageName
                ? `${growth.pointsToNextStage} pts to ${growth.nextStageName}`
                : 'Full Bloom achieved ♡'}
            </p>
          </div>
        </div>
      </button>

      {/* Detailed Growth Journey Panel */}
      {journeyOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="growth-journey-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#3d2b2e]/30 backdrop-blur-sm"
          onClick={() => setJourneyOpen(false)}
        >
          <div
            className="haven-glass rounded-[28px] w-full max-w-lg p-6 text-[#3d2b2e] shadow-2xl max-h-[90vh] overflow-y-auto haven-scroll"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-[#b5727b]">
                  Growth Journey • Stage {growth.stage} of 6
                </p>
                <h2
                  id="growth-journey-title"
                  className="font-display text-3xl font-semibold text-[#3d2b2e] mt-0.5"
                >
                  {growth.stageName}
                </h2>
                <p className="text-xs text-[#7c6367]">{growth.stageSubtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setJourneyOpen(false)}
                aria-label="Close Growth Journey"
                className="p-2 rounded-full bg-white/75 hover:bg-white text-[#3d2b2e] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Hero Tree & Motivation */}
            <div className="mt-4 rounded-2xl bg-[#fdf9f4]/80 border border-[#d4969e]/30 p-4 flex flex-col items-center text-center">
              <CherryBlossomIllustration stage={growth.stage} size={136} />
              <p className="text-sm italic text-[#7c6367] mt-1">
                “{motivation}”
              </p>
              {growth.isPausedToday && (
                <p className="text-[11px] text-[#8da387] font-medium mt-1">
                  Your tree is resting gently today—complete a habit to resume blooming.
                </p>
              )}
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-3 gap-2.5 mt-4">
              <div className="haven-card p-3 text-center">
                <p className="text-[11px] text-[#7c6367]">Growth Points</p>
                <p className="font-display text-2xl font-semibold text-[#3d2b2e]">
                  {growth.totalPoints}
                </p>
              </div>
              <div className="haven-card p-3 text-center">
                <p className="text-[11px] text-[#7c6367]">Completed</p>
                <p className="font-display text-2xl font-semibold text-[#3d2b2e]">
                  {growth.totalCompletedHabits}
                </p>
              </div>
              <div className="haven-card p-3 text-center">
                <p className="text-[11px] text-[#7c6367]">Active Days</p>
                <p className="font-display text-2xl font-semibold text-[#3d2b2e]">
                  {growth.activeDays}
                </p>
              </div>
            </div>

            {/* Next Milestone Progress */}
            <div className="mt-4 haven-card p-4">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-semibold text-[#3d2b2e] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#b5727b]" />
                  {growth.nextStageName
                    ? `Next Milestone: ${growth.nextStageName}`
                    : 'Highest Stage Reached'}
                </span>
                <span className="text-[#7c6367] font-medium">
                  {growth.nextStagePoints !== null
                    ? `${growth.totalPoints} / ${growth.nextStagePoints} pts`
                    : `${growth.progressToNextStage}%`}
                </span>
              </div>
              <div
                className="h-2 w-full rounded-full overflow-hidden"
                style={{ backgroundColor: 'rgba(200, 141, 148, 0.2)' }}
              >
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${growth.progressToNextStage}%`,
                    background: 'linear-gradient(90deg, #8da387, #d4969e)',
                  }}
                />
              </div>
            </div>

            {/* 6-Stage Journey List */}
            <div className="mt-4 space-y-1.5">
              <p className="text-xs font-semibold text-[#7c6367] mb-2">
                All Growth Stages
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {GROWTH_STAGES.map((item) => {
                  const unlocked = growth.stage >= item.stage;
                  const current = growth.stage === item.stage;
                  return (
                    <div
                      key={item.stage}
                      className="rounded-xl px-3 py-2 border text-xs transition-colors"
                      style={{
                        backgroundColor: current
                          ? 'rgba(248, 228, 230, 0.85)'
                          : unlocked
                            ? 'rgba(253, 249, 244, 0.85)'
                            : 'rgba(255, 255, 255, 0.45)',
                        borderColor: current
                          ? '#b5727b'
                          : unlocked
                            ? 'rgba(141, 163, 135, 0.45)'
                            : 'rgba(200, 141, 148, 0.22)',
                      }}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-semibold text-[#3d2b2e]">
                          {item.stage}. {item.name}
                        </span>
                        {unlocked && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#8da387] shrink-0" />
                        )}
                      </div>
                      <p className="text-[10px] text-[#7c6367] mt-0.5">
                        {item.minPoints}+ pts
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
