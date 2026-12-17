import type { Character } from "@/lib/guides";
const gold = "#ffca54",
  outline = "#20192e",
  paper = "#fff5df";
const fringes = [
  "M-38 52Q-49 29 -27 15L-32 8L-12 12L6 1L4 10L31 8L26 16Q45 23 39 44L46 49L33 48L29 63L22 34L17 45L13 31L-8 52L-2 33L-24 51L-19 35L-31 60Z",
  "M-38 58L-47 35L-37 38L-44 17L-23 21L-21 6L-6 13L15 3L13 15L41 11L32 25L45 33L33 56L28 38L18 42L22 30L-5 44L2 31L-27 46L-25 36Z",
  "M-37 61Q-52 5 0 10Q52 9 36 65L27 52L23 34L22 45L7 43L4 27L-1 43L-22 44L-23 35L-28 50L-29 74Z",
  "M-36 64Q-56 18 -9 10Q-4 0 7 12Q51 10 36 63L25 47L17 31Q-2 48 -24 50L-11 37Q-31 43 -31 65Z",
];
function Limb({
  side,
  skin,
  accent,
  coat,
}: {
  side: number;
  skin: string;
  accent: string;
  coat: string;
}) {
  return (
    <g data-arm={side}>
      <path fill={coat} d="M-9 2Q-10 -10 2 -9Q11 -9 10 5L9 28L-11 28Z" />
      <path fill={accent} d="M-10 9L10 6V13L-10 17Z" />
      <path fill={gold} d="M-10 15L10 11V14L-10 18Z" />
      <g data-elbow={side}>
        <path fill={coat} d="M-10 -4L-2 -8L10 -4L8 21L-8 23Z" />
        <path fill={paper} d="M-9 15L9 13V20L-9 22Z" />
        <g data-hand={side} fill={skin}>
          <path d="M-5 21L-8 27Q-6 31 -4 27L-3 34Q0 37 5 33L6 24L4 20Z" />
          <path data-finger="" d="M1 29L1 41Q4 45 5 41L6 28" />
        </g>
      </g>
    </g>
  );
}
export default function GuideArt({ actor: a }: { actor: Character }) {
  const { ink, hair, accent, skin, index: i } = a,
    coat = [2, 5, 7, 9].includes(i) ? paper : "#302c42",
    long = [2, 3, 5, 7, 8].includes(i),
    glasses = [5, 9].includes(i);
  return (
    <svg
      viewBox="-88 0 176 240"
      width="100%"
      height="100%"
      aria-hidden="true"
      fill={outline}
      stroke={outline}
      strokeWidth="1.9"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <linearGradient id="guideHair" x2=".2" y2=".9">
          <stop stopColor={hair} />
          <stop offset=".75" stopColor={ink} />
        </linearGradient>
        <linearGradient id="guideCoat" x2=".4" y2="1">
          <stop stopColor={coat} />
          <stop offset="1" stopColor={coat === paper ? "#d9bdd0" : "#191729"} />
        </linearGradient>
        <linearGradient id="guideIris" x2="0" y2="1">
          <stop stopColor={outline} />
          <stop offset="1" stopColor={accent} />
        </linearGradient>
      </defs>
      <ellipse cx="0" cy="229" rx="36" ry="4.5" opacity=".22" stroke="none" />
      <g data-body="">
        {long && (
          <path
            fill="url(#guideHair)"
            d="M-35 34Q-31 97 -53 132L-35 124L-34 138L0 108L33 132L30 119L45 128Q36 98 37 38Z"
          />
        )}
        {[0, 3, 6, 10].includes(i) && (
          <g data-scarf="">
            <path
              fill={accent}
              d="M-8 88Q-50 92 -66 142L-52 136L-49 149Q-31 99 7 99Z"
            />
            <path
              fill={gold}
              stroke="none"
              d="M-58 128Q-42 98 -23 98L-50 127Z"
            />
          </g>
        )}
        {[-1, 1].map((s) => (
          <g key={s} data-leg={s}>
            <path d="M-11 -5L11 -5L10 30L6 40H-8L-12 27Z" fill="#39324b" />
            <path
              d="M-9 6L7 20L-3 17L5 32L-9 27Z"
              stroke="none"
              opacity=".55"
            />
            <g data-knee={s}>
              <path fill="#31283e" d="M-9 -2L10 -3L7 34L-7 34Z" />
              <path fill={accent} d="M-9 6L10 4V11L-9 13Z" />
              <g data-boot={s}>
                <path fill={outline} d="M-8 -10L8 -12L9 -3Q21 -1 19 6H-9Z" />
                <path fill={paper} d="M-10 4H20V9H-10Z" />
                <path d="M3 -6L10 -8M5 -2L12 -4" stroke={gold} />
              </g>
            </g>
          </g>
        ))}
        <g data-spine="">
          <Limb side={-1} skin={skin} accent={accent} coat={coat} />
          <path
            fill="url(#guideCoat)"
            d={
              long
                ? "M-12 83L-26 96L-18 129L-40 168L-8 161L0 150L11 162L38 170L18 129L26 96L12 83Z"
                : "M-12 83L-33 93L-27 115L-23 130L-34 163L-7 157L0 149L9 159L31 155L22 129L33 94L12 83Z"
            }
          />
          <path
            fill={accent}
            d={i % 2 ? "M-22 96L-10 88L22 121L20 135Z" : "M-19 88H19L1 121Z"}
          />
          <path d="M-19 100L0 125L16 103M1 124V147" fill="none" stroke={gold} />
          <path d="M-21 129L21 132V140L-22 138Z" />
          <rect x="-5" y="130" width="11" height="10" rx="2" fill={gold} />
          <path d="M-7 89L-9 71H9L8 91L1 99Z" fill={skin} />
          {i % 3 === 0 ? (
            <path fill={accent} d="M-24 76Q-7 93 22 80L19 94L-1 104L-21 95Z" />
          ) : (
            <path
              fill={coat}
              d="M-19 78L-4 93L-12 103L-20 95ZM18 80L4 93L12 104L20 92Z"
            />
          )}
          <path
            d="M-19 141L-24 154M17 143L21 151M-22 107L-11 121M20 108L12 122"
            stroke={gold}
            strokeWidth="1.4"
            fill="none"
          />
          <path d="M9 106L14 100L19 106L14 112Z" fill={gold} />
          {long && (
            <path
              fill={accent}
              d="M-20 139L-37 166L-28 163L-12 140ZM22 139L36 167L28 163L14 140Z"
            />
          )}
          <Limb side={1} skin={skin} accent={accent} coat={coat} />
          <g data-head="">
            <g transform="translate(0 82) scale(.81) translate(0 -82)">
              {[2, 4, 8].includes(i) && (
                <g fill="url(#guideHair)">
                  <circle cx="-32" cy="24" r="16" />
                  <circle cx="32" cy="24" r="16" />
                  <path
                    fill={gold}
                    d="M-43 33L-27 13L-23 17L-37 37ZM43 33L27 13L23 17L37 37Z"
                  />
                </g>
              )}
              <path
                fill={skin}
                d="M-30 50Q-43 43 -38 59Q-35 65 -28 64Q-24 78 0 85Q24 78 29 64Q39 65 39 52Q37 47 31 50Q34 19 0 18Q-35 17 -30 50Z"
              />
              <path
                fill="#b94a4a"
                stroke="none"
                opacity=".26"
                d="M-30 45L-29 62Q-19 75 1 83Q-23 80 -29 65L-32 52L-18 24H26L28 45L14 40L-6 54L-4 44L-26 54Z"
              />
              {[-1, 1].map((s) => (
                <g key={s} transform={"scale(" + s + " 1)"}>
                  <path d="M7 49Q17 42 25 47" fill="none" strokeWidth="2.6" />
                  <g data-eye="">
                    <path
                      d="M6 55Q13 48 26 51L23 61Q14 67 7 60Z"
                      fill="white"
                      stroke="none"
                    />
                    <g data-pupil="">
                      <ellipse
                        cx="15"
                        cy="57"
                        rx="6"
                        ry="7"
                        fill="url(#guideIris)"
                        stroke="none"
                      />
                      <circle cx="15" cy="56" r="3" />
                      <circle
                        cx="13"
                        cy="54"
                        r="2"
                        fill="white"
                        stroke="none"
                      />
                      <path stroke={gold} d="M14 62L17 61" />
                    </g>
                    <path
                      d="M6 56Q12 48 25 50L29 48L24 54Q14 50 6 56"
                      strokeWidth="1.2"
                    />
                  </g>
                  <path
                    stroke="#c64a50"
                    strokeWidth="1"
                    d="M19 65L18 67M23 64L22 66"
                  />
                  {glasses && (
                    <rect
                      x="3"
                      y="49"
                      width="26"
                      height="16"
                      rx="6"
                      fill="none"
                      stroke={ink}
                    />
                  )}
                </g>
              ))}
              <path
                d="M1 62L-1 65L1 66"
                stroke="#b66357"
                fill="none"
                strokeWidth="1.2"
              />
              <path
                d={i % 3 === 0 ? "M-6 71Q1 76 7 70" : "M-4 72Q1 73 5 71"}
                fill="none"
                strokeWidth="1.5"
              />
              <path fill="url(#guideHair)" d={fringes[i % 4]} />
              <path
                d="M-30 30Q-19 16 -2 19L-13 22L-10 24L-22 26L-20 23ZM4 18L21 22L26 29L11 24L15 24Z"
                opacity=".46"
                fill="#ffede1"
                stroke="none"
              />
              {[1, 6, 10].includes(i) && (
                <path
                  fill={accent}
                  d="M-40 29Q-28 -3 13 10Q36 10 39 32L14 26L-14 37L-34 42Z"
                />
              )}
              {[3, 7].includes(i) && (
                <path
                  fill={ink}
                  d="M-38 31L-44 14L-2 5L39 15L36 32L16 38L-14 30Z"
                />
              )}
              <path
                fill={gold}
                d="M-34 31L-29 21L-26 28L-20 30L-29 34L-31 40Z"
              />
              <path stroke={gold} d="M-33 63V73" />
              <path fill={gold} d="M-33 70L-30 76L-34 81L-36 75Z" />
              {long ? (
                <path
                  fill={accent}
                  d="M25 24Q38 6 45 15L40 27L48 40Q33 39 25 24Z"
                />
              ) : (
                <path
                  d="M-17 74Q1 89 19 74L7 83L0 86L-7 83Z"
                  fill={ink}
                  stroke="none"
                  opacity=".58"
                />
              )}
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}
