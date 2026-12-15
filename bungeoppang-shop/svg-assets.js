/**
 * Custom 2D SVG Artwork Generator for 따끈따끈 붕어빵 가게
 * Hand-crafted retro Flash-game style vector graphics (no external images or emojis).
 */
(function (global) {
  const INK = "#47271D";

  const FLAVOR_COLORS = {
    redbean: { name: "팥 앙금", short: "팥", fill: "#9E2A2B", accent: "#D35D5B", crust: "#E8A24A", crustDark: "#C57727" },
    custard: { name: "슈크림", short: "슈", fill: "#FFE066", accent: "#FFF3B0", crust: "#F0B65B", crustDark: "#CE8A2E" },
    matcha: { name: "녹차 크림", short: "녹차", fill: "#69C9A0", accent: "#B8F2D6", crust: "#EAB45D", crustDark: "#C4842E" },
  };

  function uiIcon(type) {
    switch (type) {
      case "play":
        return `<svg viewBox="0 0 24 24"><polygon points="6,4 20,12 6,20" fill="currentColor" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></svg>`;
      case "book":
        return `<svg viewBox="0 0 24 24"><path d="M4 5.5C4 4.1 5.1 3 6.5 3H19v16H6.5C5.1 19 4 17.9 4 16.5V5.5z" fill="#FFF8E8" stroke="${INK}" stroke-width="2"/><path d="M7 19h12v2H6.5A2.5 2.5 0 0 1 4 18.5" fill="#F4D49C" stroke="${INK}" stroke-width="2"/><line x1="8" y1="8" x2="16" y2="8" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><line x1="8" y1="12" x2="14" y2="12" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></svg>`;
      case "star":
        return `<svg viewBox="0 0 24 24"><polygon points="12,2.5 14.9,8.5 21.5,9.4 16.7,14 17.9,20.6 12,17.4 6.1,20.6 7.3,14 2.5,9.4 9.1,8.5" fill="#FFD95A" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></svg>`;
      case "soundOn":
        return `<svg viewBox="0 0 24 24"><polygon points="3,9 8,9 14,4 14,20 8,15 3,15" fill="#FFF8E8" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M17 8.5c1.5 1.8 1.5 5.2 0 7" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/><path d="M19.8 6c2.5 3.3 2.5 8.7 0 12" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/></svg>`;
      case "soundOff":
        return `<svg viewBox="0 0 24 24"><polygon points="3,9 8,9 14,4 14,20 8,15 3,15" fill="#D8D2C8" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><line x1="17" y1="9" x2="22" y2="15" stroke="#9E2A2B" stroke-width="2.4" stroke-linecap="round"/><line x1="22" y1="9" x2="17" y2="15" stroke="#9E2A2B" stroke-width="2.4" stroke-linecap="round"/></svg>`;
      case "pause":
        return `<svg viewBox="0 0 24 24"><rect x="6" y="4" width="4.5" height="16" rx="1.5" fill="#FFF8E8" stroke="${INK}" stroke-width="2"/><rect x="13.5" y="4" width="4.5" height="16" rx="1.5" fill="#FFF8E8" stroke="${INK}" stroke-width="2"/></svg>`;
      case "restart":
        return `<svg viewBox="0 0 24 24"><path d="M4.5 12a7.5 7.5 0 1 1 2.2 5.3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><polygon points="2.5,12 9,12 5.5,7.2" fill="currentColor"/></svg>`;
      case "home":
        return `<svg viewBox="0 0 24 24"><path d="M3 11.5L12 4l9 7.5V20a1 1 0 0 1-1 1h-5.5v-5.5h-5V21H4a1 1 0 0 1-1-1z" fill="#FFD95A" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></svg>`;
      default:
        return "";
    }
  }

  function winterBackdropSvg() {
    return `
    <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" width="100%" height="100%">
      <defs>
        <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1A2C44"/>
          <stop offset="55%" stop-color="#2D4C6E"/>
          <stop offset="100%" stop-color="#6086AB"/>
        </linearGradient>
        <radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#FFE793" stop-opacity="0.75"/>
          <stop offset="100%" stop-color="#FFE793" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#skyGrad)"/>
      <!-- Crescent Moon & Stars -->
      <circle cx="145" cy="95" r="36" fill="#FFF3B8"/>
      <circle cx="160" cy="87" r="31" fill="#1F3450"/>
      <circle cx="290" cy="70" r="3" fill="#FFF8DC"/>
      <circle cx="460" cy="52" r="2.5" fill="#FFF8DC"/>
      <circle cx="830" cy="64" r="3.2" fill="#FFF8DC"/>
      <circle cx="1040" cy="88" r="2.6" fill="#FFF8DC"/>
      <circle cx="1160" cy="54" r="3" fill="#FFF8DC"/>

      <!-- Distant Snowy Hills -->
      <path d="M0 490 Q240 420 520 475 T1020 465 T1280 480 L1280 720 L0 720 Z" fill="#C9E3EE"/>
      <path d="M0 535 Q330 495 690 535 T1280 518 L1280 720 L0 720 Z" fill="#EAF6FA"/>

      <!-- Cozy Winter Houses Left -->
      <g stroke="${INK}" stroke-width="3" stroke-linejoin="round">
        <rect x="42" y="340" width="135" height="175" rx="6" fill="#7D9BBE"/>
        <polygon points="28,348 110,275 192,348" fill="#B84B4B"/>
        <path d="M28 348 Q75 330 110 275 Q145 330 192 348 Q165 362 140 350 Q110 364 80 350 Q50 362 28 348 Z" fill="#FFFDF8"/>
        <rect x="68" y="382" width="34" height="38" rx="4" fill="#FFE282"/>
        <rect x="118" y="382" width="34" height="38" rx="4" fill="#FFE282"/>
        <rect x="92" y="445" width="38" height="70" rx="4" fill="#8C5843"/>
      </g>

      <!-- Cozy Winter House Right -->
      <g stroke="${INK}" stroke-width="3" stroke-linejoin="round">
        <rect x="1102" y="352" width="142" height="165" rx="6" fill="#8AB2A9"/>
        <polygon points="1088,360 1173,286 1258,360" fill="#D57359"/>
        <path d="M1088 360 Q1132 338 1173 286 Q1214 338 1258 360 Q1222 372 1196 360 Q1172 374 1146 360 Q1116 372 1088 360 Z" fill="#FFFDF8"/>
        <rect x="1126" y="394" width="38" height="40" rx="4" fill="#FFE282"/>
        <rect x="1182" y="394" width="38" height="40" rx="4" fill="#FFE282"/>
      </g>

      <!-- Pine Trees with Snow -->
      <g stroke="${INK}" stroke-width="3" stroke-linejoin="round">
        <rect x="218" y="470" width="18" height="48" fill="#6F4536"/>
        <polygon points="227,360 185,430 269,430" fill="#4E8D7C"/>
        <polygon points="227,402 175,478 279,478" fill="#3D7868"/>
        <path d="M227 360 L205 395 Q227 404 249 395 Z" fill="#FFFDF8"/>

        <rect x="1032" y="472" width="18" height="48" fill="#6F4536"/>
        <polygon points="1041,368 998,434 1084,434" fill="#4E8D7C"/>
        <polygon points="1041,408 989,480 1093,480" fill="#3D7868"/>
        <path d="M1041 368 L1019 401 Q1041 410 1063 401 Z" fill="#FFFDF8"/>
      </g>

      <!-- Warm Street Lamps -->
      <g>
        <circle cx="290" cy="340" r="68" fill="url(#lampGlow)"/>
        <rect x="285" y="346" width="10" height="174" fill="#3D2B27" stroke="${INK}" stroke-width="2.5"/>
        <polygon points="274,346 306,346 298,320 282,320" fill="#FFE996" stroke="${INK}" stroke-width="2.5"/>

        <circle cx="990" cy="340" r="68" fill="url(#lampGlow)"/>
        <rect x="985" y="346" width="10" height="174" fill="#3D2B27" stroke="${INK}" stroke-width="2.5"/>
        <polygon points="974,346 1006,346 998,320 982,320" fill="#FFE996" stroke="${INK}" stroke-width="2.5"/>
      </g>

      <!-- Snowy Road -->
      <rect x="0" y="545" width="1280" height="175" fill="#DCECF3"/>
      <line x1="0" y1="545" x2="1280" y2="545" stroke="${INK}" stroke-width="3"/>
    </svg>`;
  }

  function bigShowcaseBungeoppangSvg() {
    return `
    <svg viewBox="0 0 240 180" width="100%" height="100%">
      <!-- Soft Plate & Sparkles -->
      <ellipse cx="122" cy="148" rx="92" ry="20" fill="#FFF8E8" stroke="${INK}" stroke-width="4"/>
      <ellipse cx="122" cy="146" rx="70" ry="12" fill="#FCE8C4" stroke="${INK}" stroke-width="2.5"/>

      <!-- Tail Fin -->
      <path d="M174 88 C198 62, 218 68, 212 90 C222 106, 206 124, 174 106 Z" fill="#E89B3C" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
      <!-- Dorsal & Belly Fins -->
      <path d="M98 46 C114 26, 138 28, 146 48 Z" fill="#E28F32" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M104 128 C116 144, 136 142, 140 126 Z" fill="#E28F32" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>

      <!-- Main Golden Body -->
      <path d="M36 96 C38 56, 86 42, 138 48 C164 52, 180 74, 182 96 C180 118, 162 134, 132 135 C82 138, 38 122, 36 96 Z"
            fill="#F4B24E" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
      <!-- Toasted Inner Highlight -->
      <path d="M52 90 C56 64, 92 54, 132 58 C154 61, 166 74, 168 90 C150 74, 92 68, 52 90 Z" fill="#FFD97D" opacity="0.8"/>

      <!-- Red Bean Peek Window (Cute Bite/Waffle Pattern) -->
      <path d="M96 72 C108 66, 118 76, 112 88 C122 92, 118 106, 104 104 C92 102, 86 80, 96 72 Z" fill="#9E2A2B" stroke="${INK}" stroke-width="2.5"/>
      <circle cx="103" cy="84" r="3" fill="#D96B68"/>
      <circle cx="109" cy="94" r="2.5" fill="#D96B68"/>

      <!-- Scale Marks -->
      <path d="M128 74 Q138 86 128 98" fill="none" stroke="#B66A1D" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M144 74 Q154 86 144 98" fill="none" stroke="#B66A1D" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M158 80 Q165 89 158 98" fill="none" stroke="#B66A1D" stroke-width="3" stroke-linecap="round"/>

      <!-- Cute Face -->
      <circle cx="66" cy="86" r="5" fill="${INK}"/>
      <circle cx="64.5" cy="84.5" r="1.8" fill="#FFFFFF"/>
      <ellipse cx="74" cy="99" rx="7" ry="4" fill="#F28A86" opacity="0.85"/>
      <path d="M52 98 Q58 104 65 98" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>

      <!-- Warm Steam & Sparkles -->
      <path d="M74 34 Q68 22 76 12" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity="0.85"/>
      <path d="M118 26 Q112 14 120 6" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity="0.85"/>
      <polygon points="34,54 37,61 44,64 37,67 34,74 31,67 24,64 31,61" fill="#FFD95A" stroke="${INK}" stroke-width="2"/>
      <polygon points="196,46 199,52 205,55 199,58 196,64 193,58 187,55 193,52" fill="#FFF3B8" stroke="${INK}" stroke-width="2"/>
    </svg>`;
  }

  function grillBungeoppangSvg(slot) {
    if (slot.state === "empty") {
      return `
      <svg viewBox="0 0 120 82">
        <path d="M18 42 C20 20, 52 14, 78 20 C90 23, 98 32, 102 42 L114 28 L112 42 L115 54 L102 44 C98 56, 86 64, 72 65 C46 67, 20 60, 18 42 Z"
              fill="#2E2724" stroke="#1E1816" stroke-width="3" stroke-linejoin="round"/>
        <path d="M32 42 Q44 33 56 42 Q44 51 32 42 Z" fill="none" stroke="#4D423D" stroke-width="2"/>
      </svg>`;
    }

    let bodyColor = "#FDF2D2";
    let finColor = "#F4E1B1";
    let lineColor = "#D4B882";

    if (slot.state === "baking") {
      const p = slot.progress;
      if (p < 35) {
        bodyColor = "#FCEEC7";
        finColor = "#EEDB9E";
        lineColor = "#C9AF76";
      } else if (p < 65) {
        bodyColor = "#F6CC77";
        finColor = "#E6B254";
        lineColor = "#BD8330";
      } else if (p <= 82) {
        bodyColor = "#F2AC42";
        finColor = "#DF8D26";
        lineColor = "#9D5514";
      } else {
        bodyColor = "#C87328";
        finColor = "#A85618";
        lineColor = "#6F320D";
      }
    } else if (slot.state === "burnt") {
      bodyColor = "#3B2F2D";
      finColor = "#29201E";
      lineColor = "#1B1413";
    }

    const flavorInfo = FLAVOR_COLORS[slot.flavor || "redbean"];
    const showFilling = slot.state === "batter_filled" || slot.state === "baking" || slot.state === "burnt";

    return `
    <svg viewBox="0 0 120 82">
      <path d="M96 36 C106 24, 116 28, 112 40 C118 48, 110 58, 96 48 Z" fill="${finColor}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M52 18 C60 8, 72 10, 76 19 Z" fill="${finColor}" stroke="${INK}" stroke-width="2.6"/>
      <path d="M16 42 C18 20, 50 14, 78 19 C92 22, 99 32, 100 42 C99 54, 88 63, 72 64 C44 66, 18 58, 16 42 Z"
            fill="${bodyColor}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      ${
        slot.state === "batter"
          ? `<ellipse cx="58" cy="42" rx="22" ry="11" fill="#FFF9E6" opacity="0.7"/>`
          : ""
      }
      ${
        showFilling && slot.state !== "burnt"
          ? `<ellipse cx="56" cy="42" rx="15" ry="9" fill="${flavorInfo.fill}" stroke="${INK}" stroke-width="2" opacity="${slot.state === "batter_filled" ? "0.95" : "0.45"}"/>`
          : ""
      }
      <path d="M68 31 Q74 42 68 53" fill="none" stroke="${lineColor}" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M78 32 Q84 42 78 52" fill="none" stroke="${lineColor}" stroke-width="2.5" stroke-linecap="round"/>
      ${
        slot.state === "burnt"
          ? `<path d="M30 36 L38 44 M38 36 L30 44" stroke="#E8C2B8" stroke-width="2.4" stroke-linecap="round"/>`
          : `<circle cx="34" cy="39" r="2.6" fill="${INK}"/>`
      }
    </svg>`;
  }

  function finishedBungeoppangSvg(flavor = "redbean", isPerfect = false) {
    const f = FLAVOR_COLORS[flavor] || FLAVOR_COLORS.redbean;
    return `
    <svg viewBox="0 0 110 76">
      <path d="M88 33 C98 22, 108 26, 104 37 C109 45, 102 54, 88 45 Z" fill="${f.crustDark}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M48 16 C56 7, 68 9, 71 18 Z" fill="${f.crustDark}" stroke="${INK}" stroke-width="2.5"/>
      <path d="M12 39 C14 19, 46 13, 72 18 C85 21, 91 30, 92 39 C91 50, 81 58, 66 59 C40 61, 14 54, 12 39 Z"
            fill="${f.crust}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M22 35 C25 22, 48 19, 68 21" fill="none" stroke="#FFE394" stroke-width="3" stroke-linecap="round"/>
      <!-- Flavor Swirl Badge -->
      <ellipse cx="52" cy="40" rx="13" ry="8" fill="${f.fill}" stroke="${INK}" stroke-width="2"/>
      <circle cx="49" cy="38" r="2.5" fill="${f.accent}"/>
      <path d="M70 30 Q76 39 70 48" fill="none" stroke="${f.crustDark}" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="29" cy="36" r="2.6" fill="${INK}"/>
      <ellipse cx="33" cy="43" rx="3.5" ry="2" fill="#F28A86"/>
      ${
        isPerfect
          ? `<polygon points="18,14 20,19 25,21 20,23 18,28 16,23 11,21 16,19" fill="#FFD95A" stroke="${INK}" stroke-width="1.5"/>`
          : ""
      }
    </svg>`;
  }

  function lifeFishSvg() {
    return `
    <svg viewBox="0 0 44 32">
      <path d="M33 13 L41 8 L39 16 L41 24 L33 19 Z" fill="#DF8D26" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <ellipse cx="20" cy="16" rx="15" ry="11" fill="#F4B24E" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="13" cy="14" r="2" fill="${INK}"/>
      <ellipse cx="16" cy="19" rx="2.5" ry="1.4" fill="#F28A86"/>
    </svg>`;
  }

  function ingredientSvg(flavor) {
    if (flavor === "redbean") {
      return `
      <svg viewBox="0 0 64 58">
        <ellipse cx="32" cy="42" rx="22" ry="11" fill="#FFF8E8" stroke="${INK}" stroke-width="2.8"/>
        <path d="M12 28 C12 46, 52 46, 52 28 Z" fill="#8CCDC0" stroke="${INK}" stroke-width="2.8"/>
        <ellipse cx="32" cy="28" rx="20" ry="9" fill="#9E2A2B" stroke="${INK}" stroke-width="2.5"/>
        <circle cx="25" cy="27" r="3.5" fill="#C95958"/>
        <circle cx="35" cy="29" r="3" fill="#6F1D1B"/>
        <circle cx="39" cy="25" r="2.5" fill="#C95958"/>
        <path d="M38 26 L53 10" stroke="#D9A066" stroke-width="5" stroke-linecap="round"/>
        <path d="M38 26 L53 10" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
      </svg>`;
    }
    if (flavor === "custard") {
      return `
      <svg viewBox="0 0 64 58">
        <path d="M12 28 C12 48, 52 48, 52 28 Z" fill="#F8A89E" stroke="${INK}" stroke-width="2.8"/>
        <ellipse cx="32" cy="28" rx="20" ry="8.5" fill="#FFE066" stroke="${INK}" stroke-width="2.5"/>
        <path d="M22 27 C24 16, 40 16, 42 27 C36 22, 28 22, 22 27 Z" fill="#FFF3B0" stroke="${INK}" stroke-width="2"/>
        <circle cx="32" cy="17" r="3.5" fill="#FFF8DC" stroke="${INK}" stroke-width="1.8"/>
      </svg>`;
    }
    return `
    <svg viewBox="0 0 64 58">
      <path d="M12 28 C12 48, 52 48, 52 28 Z" fill="#FCE8C4" stroke="${INK}" stroke-width="2.8"/>
      <ellipse cx="32" cy="28" rx="20" ry="8.5" fill="#64C49B" stroke="${INK}" stroke-width="2.5"/>
      <path d="M22 27 C25 17, 39 17, 42 27" fill="#A9EBD0" stroke="${INK}" stroke-width="2"/>
      <ellipse cx="37" cy="19" rx="5" ry="2.6" transform="rotate(-25 37 19)" fill="#379A82" stroke="${INK}" stroke-width="1.6"/>
    </svg>`;
  }

  /**
   * Original Protagonist Character: 보리 (Bori)
   * mood: 'idle' | 'cooking' | 'happy' | 'flustered'
   */
  function protagonistSvg(mood = "idle", showFishProp = false) {
    let eyeLeft = `<circle cx="67" cy="69" r="4" fill="${INK}"/><circle cx="65.8" cy="67.5" r="1.4" fill="#FFF"/>`;
    let eyeRight = `<circle cx="93" cy="69" r="4" fill="${INK}"/><circle cx="91.8" cy="67.5" r="1.4" fill="#FFF"/>`;
    let mouth = `<path d="M74 80 Q80 86 86 80" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`;
    let extra = "";

    if (mood === "happy") {
      eyeLeft = `<path d="M62 70 Q67 63 72 70" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
      eyeRight = `<path d="M88 70 Q93 63 98 70" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
      mouth = `<path d="M73 79 Q80 89 87 79 Z" fill="#E86A66" stroke="${INK}" stroke-width="2.4"/>`;
      extra = `<polygon points="122,40 124,45 129,47 124,49 122,54 120,49 115,47 120,45" fill="#FFD95A" stroke="${INK}" stroke-width="1.6"/>`;
    } else if (mood === "flustered") {
      eyeLeft = `<path d="M63 65 L71 70 L63 73" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`;
      eyeRight = `<path d="M97 65 L89 70 L97 73" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`;
      mouth = `<ellipse cx="80" cy="82" rx="5" ry="4" fill="#E86A66" stroke="${INK}" stroke-width="2.3"/>`;
      extra = `<path d="M111 54 Q116 62 111 66 Q106 62 111 54 Z" fill="#8EE3F5" stroke="${INK}" stroke-width="1.8"/>`;
    } else if (mood === "cooking") {
      mouth = `<path d="M75 80 Q80 84 85 80" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`;
    }

    return `
    <svg viewBox="0 0 160 160" width="100%" height="100%">
      <!-- Back Hair -->
      <ellipse cx="80" cy="70" rx="44" ry="40" fill="#6F412E" stroke="${INK}" stroke-width="3.5"/>
      <!-- Winter Knit Beanie -->
      <path d="M40 52 C42 22, 118 22, 120 52 Z" fill="#9E2A2B" stroke="${INK}" stroke-width="3.5"/>
      <circle cx="80" cy="22" r="10" fill="#FFF8E8" stroke="${INK}" stroke-width="3"/>
      <rect x="36" y="45" width="88" height="14" rx="7" fill="#FFF8E8" stroke="${INK}" stroke-width="3.2"/>
      <!-- Body & Mint Apron -->
      <path d="M45 148 C45 110, 115 110, 115 148 Z" fill="#FFD95A" stroke="${INK}" stroke-width="3.5"/>
      <path d="M56 116 L104 116 L108 148 L52 148 Z" fill="#86DCC6" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
      <rect x="68" y="126" width="24" height="16" rx="4" fill="#FFF8E8" stroke="${INK}" stroke-width="2.4"/>
      <!-- Neck & Face -->
      <rect x="73" y="96" width="14" height="14" rx="5" fill="#FFE0C8" stroke="${INK}" stroke-width="2.8"/>
      <ellipse cx="80" cy="72" rx="34" ry="29" fill="#FFE4CE" stroke="${INK}" stroke-width="3.5"/>
      <!-- Bangs -->
      <path d="M46 66 C52 46, 108 46, 114 66 C100 56, 88 64, 80 54 C72 64, 60 56, 46 66 Z" fill="#6F412E" stroke="${INK}" stroke-width="3"/>
      <!-- Cheeks -->
      <ellipse cx="58" cy="78" rx="6" ry="3.5" fill="#F89B96" opacity="0.8"/>
      <ellipse cx="102" cy="78" rx="6" ry="3.5" fill="#F89B96" opacity="0.8"/>
      <!-- Eyes (Blinking when idle/cooking) -->
      <g class="${mood === "idle" || mood === "cooking" ? "anim-eye-blink" : ""}">
        ${eyeLeft}
        ${eyeRight}
      </g>
      ${mouth}
      <!-- Animated Arms -->
      <g class="anim-arm-wave">
        <path d="M110 118 C126 112, 134 98, 124 90 C116 86, 108 98, 104 110 Z" fill="#FFE0C8" stroke="${INK}" stroke-width="3"/>
        ${
          showFishProp
            ? `<g transform="translate(106,66) scale(0.45)">${finishedBungeoppangSvg("redbean", true)}</g>`
            : ""
        }
      </g>
      <path d="M50 118 C36 114, 34 128, 46 132 Z" fill="#FFE0C8" stroke="${INK}" stroke-width="3"/>
      ${extra}
    </svg>`;
  }

  const CUSTOMER_CATALOG = [
    { id: "student", name: "목도리 학생", desc: "따끈한 간식을 찾는 발랄한 학생 손님", vip: false, hair: "#3D2B27", coat: "#6DA9D2", scarf: "#FFD95A", hat: "none" },
    { id: "bunnygirl", name: "토끼모자 소녀", desc: "슈크림을 특히 좋아하는 단골 꼬마 손님", vip: false, hair: "#7A4834", coat: "#F49EA0", scarf: "#FFF8E8", hat: "bunny" },
    { id: "office", name: "퇴근길 직장인", desc: "퇴근길에 붕어빵 봉투를 챙겨가는 단골", vip: false, hair: "#2E3548", coat: "#7C8A99", scarf: "#9E2A2B", hat: "none" },
    { id: "grandma", name: "따뜻한 할머니", desc: "손주 줄 붕어빵을 고르는 인자한 할머니", vip: false, hair: "#DCD8D2", coat: "#9980B8", scarf: "#86DCC6", hat: "beret" },
    { id: "santa", name: "특별 손님 산타", desc: "레벨 5 등장! 주문은 많지만 큰 보너스를 줘요", vip: true, hair: "#FFFFFF", coat: "#B83B3A", scarf: "#FFF8E8", hat: "santa" },
    { id: "snowcat", name: "눈송이 고양이", desc: "레벨 5 등장! 까다롭지만 고득점의 마스코트 손님", vip: true, hair: "#FFF8E8", coat: "#55BFA4", scarf: "#FFD95A", hat: "cat" },
  ];

  function customerSvg(typeId, mood = "normal") {
    const c = CUSTOMER_CATALOG.find((x) => x.id === typeId) || CUSTOMER_CATALOG[0];
    let eyes = `<circle cx="49" cy="60" r="3.4" fill="${INK}"/><circle cx="71" cy="60" r="3.4" fill="${INK}"/>`;
    let mouth = `<path d="M55 70 Q60 74 65 70" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>`;
    let badge = "";

    if (mood === "happy") {
      eyes = `<path d="M44 61 Q49 55 54 61" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/><path d="M66 61 Q71 55 76 61" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`;
      mouth = `<path d="M54 69 Q60 77 66 69 Z" fill="#E86A66" stroke="${INK}" stroke-width="2"/>`;
      badge = `<path d="M92 36 C92 31, 98 31, 98 36 C98 31, 104 31, 104 36 C104 42, 98 46, 98 46 C98 46, 92 42, 92 36 Z" fill="#E85A66" stroke="${INK}" stroke-width="1.8"/>`;
    } else if (mood === "angry") {
      eyes = `<line x1="44" y1="55" x2="53" y2="59" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/><line x1="76" y1="55" x2="67" y2="59" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/><circle cx="49" cy="61" r="3" fill="${INK}"/><circle cx="71" cy="61" r="3" fill="${INK}"/>`;
      mouth = `<path d="M54 73 Q60 67 66 73" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
      badge = `<path d="M90 32 L95 37 L90 42 M102 32 L97 37 L102 42" fill="none" stroke="#D9383A" stroke-width="2.6" stroke-linecap="round"/>`;
    } else if (mood === "impatient") {
      eyes = `<circle cx="49" cy="60" r="3.4" fill="${INK}"/><circle cx="71" cy="60" r="3.4" fill="${INK}"/><line x1="45" y1="53" x2="53" y2="55" stroke="${INK}" stroke-width="2.2"/><line x1="75" y1="53" x2="67" y2="55" stroke="${INK}" stroke-width="2.2"/>`;
      mouth = `<line x1="55" y1="71" x2="65" y2="71" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>`;
    }

    let hatMarkup = "";
    if (c.hat === "bunny") {
      hatMarkup = `<ellipse cx="44" cy="24" rx="7" ry="18" fill="#FFF8E8" stroke="${INK}" stroke-width="3"/><ellipse cx="76" cy="24" rx="7" ry="18" fill="#FFF8E8" stroke="${INK}" stroke-width="3"/>`;
    } else if (c.hat === "santa") {
      hatMarkup = `<path d="M32 45 C36 18, 84 18, 88 45 Z" fill="#B83B3A" stroke="${INK}" stroke-width="3"/><rect x="29" y="40" width="62" height="10" rx="5" fill="#FFF8E8" stroke="${INK}" stroke-width="2.8"/><circle cx="88" cy="26" r="7" fill="#FFF8E8" stroke="${INK}" stroke-width="2.5"/>`;
    } else if (c.hat === "cat") {
      hatMarkup = `<polygon points="35,44 42,20 55,36" fill="#FFF8E8" stroke="${INK}" stroke-width="3"/><polygon points="85,44 78,20 65,36" fill="#FFF8E8" stroke="${INK}" stroke-width="3"/>`;
    } else if (c.hat === "beret") {
      hatMarkup = `<ellipse cx="60" cy="36" rx="28" ry="12" fill="#9E2A2B" stroke="${INK}" stroke-width="3"/>`;
    }

    const skinColor = c.id === "snowcat" ? "#FFFDF7" : mood === "angry" ? "#FFC5BA" : "#FFE2CC";
    const beardMarkup =
      c.id === "santa"
        ? `<path d="M36 68 C36 90, 84 90, 84 68 C74 74, 46 74, 36 68 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="2.5"/>`
        : "";

    return `
    <svg viewBox="0 0 120 120" width="100%" height="100%">
      ${hatMarkup}
      <!-- Winter Coat -->
      <path d="M26 116 C28 84, 92 84, 94 116 Z" fill="${c.coat}" stroke="${INK}" stroke-width="3.2"/>
      <!-- Scarf -->
      <rect x="38" y="80" width="44" height="14" rx="7" fill="${c.scarf}" stroke="${INK}" stroke-width="2.8"/>
      <rect x="65" y="88" width="12" height="20" rx="4" fill="${c.scarf}" stroke="${INK}" stroke-width="2.5"/>
      <!-- Head -->
      <ellipse cx="60" cy="59" rx="26" ry="24" fill="${skinColor}" stroke="${INK}" stroke-width="3.2"/>
      <!-- Hair -->
      ${
        c.id !== "snowcat"
          ? `<path d="M34 55 C36 33, 84 33, 86 55 C76 44, 65 48, 60 41 C54 48, 43 44, 34 55 Z" fill="${c.hair}" stroke="${INK}" stroke-width="2.6"/>`
          : ""
      }
      <ellipse cx="43" cy="65" rx="4.5" ry="2.6" fill="#F49A95" opacity="0.75"/>
      <ellipse cx="77" cy="65" rx="4.5" ry="2.6" fill="#F49A95" opacity="0.75"/>
      ${eyes}
      ${beardMarkup}
      ${mouth}
      ${badge}
    </svg>`;
  }

  function gradeBadgeSvg(tier) {
    const palette = {
      beginner: { bg: "#FCE8C4", ring: "#C59B6D", star: "#E8A24A" },
      artisan: { bg: "#B4EFE0", ring: "#379A82", star: "#FFD95A" },
      master: { bg: "#FFF3B8", ring: "#E89D0C", star: "#FF9F1C" },
      legend: { bg: "#FFD95A", ring: "#9E2A2B", star: "#FFF8E8" },
    }[tier] || { bg: "#FCE8C4", ring: "#C59B6D", star: "#E8A24A" };

    return `
    <svg viewBox="0 0 100 100" width="100%" height="100%">
      <circle cx="50" cy="50" r="44" fill="${palette.ring}" stroke="${INK}" stroke-width="4"/>
      <circle cx="50" cy="50" r="35" fill="${palette.bg}" stroke="${INK}" stroke-width="3"/>
      <polygon points="50,22 57,38 75,40 62,52 65,70 50,61 35,70 38,52 25,40 43,38"
               fill="${palette.star}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    </svg>`;
  }

  global.BungeoppangArt = {
    FLAVOR_COLORS,
    CUSTOMER_CATALOG,
    uiIcon,
    winterBackdropSvg,
    bigShowcaseBungeoppangSvg,
    grillBungeoppangSvg,
    finishedBungeoppangSvg,
    lifeFishSvg,
    ingredientSvg,
    protagonistSvg,
    customerSvg,
    gradeBadgeSvg,
  };
})(window);
