/* Plant status feed */
(function() {
  const statusMessages = [
    // ORIGINAL SET
    "clarifier rotating with suspicious enthusiasm ⚙️",
    "polymer pump declaring emotional independence 🧪",
    "operator assures everyone the gauge is lying 👀",
    "flow meter reading described as spiritually accurate 📊",
    "someone tightened a bolt and morale improved 🔧",
    "sludge pump entering its dramatic era 🌀",
    "chemical tote replaced after philosophical debate 🛢",
    "instrument panel blinking with passive aggression 💡",
    "filter backwash initiated with bold confidence 💦",
    "operator inspecting the same valve again 🔍",
    "flow transmitter currently gaslighting SCADA 📈",
    "polymer dose adjusted through interpretive engineering 🧫",
    "clarifier rake arms beginning their daily pilgrimage 🪜",
    "pump vibration categorized as a personality trait 🎧",
    "someone labeled a pipe temporary permanent 🏷",
    "chemical pump humming the song of its people 🎶",
    "operator staring into the basin seeking wisdom 🧠",
    "filter media defending civilization 🛡",
    "equalization basin doing emotional labor 🌊",
    "instrument tech approaching with tools and disappointment 🧰",
    "polymer tote achieving peak sloshing 🫙",
    "SCADA trend line telling an exciting story 📉",
    "someone wrote DO NOT TOUCH on the wrong valve 🚪",
    "clarifier torque reading philosophically concerning ⚠️",
    "operator claims the system prefers chaos 🤷",
    "chemical tank topped off ceremonially 🧴",
    "pressure gauge expressing artistic interpretation 🎭",
    "flow chart printed and ignored 📄",
    "backwash pressure described as adventurous 🔥",
    "operator drinking coffee number four ☕",
    "sludge blanket maintaining mysterious thickness 🪵",
    "pump two insisting nothing is wrong 🔊",
    "polymer tank entering a new phase of ambition 🧪",
    "someone adjusted something critical and left 🫣",
    "filter differential pressure gaining confidence 📏",
    "instrument calibration performed with optimism 🧰",
    "clarifier bridge patrolling its watery kingdom 🚶",
    "flow spike observed and respected 📡",
    "chemical tote secured through hope 🧯",
    "operator muttering about headloss again 🗣",
    "pump discharge behaving dramatically 🎺",
    "polymer line flushed with ceremonial urgency 💧",
    "someone rediscovered the missing wrench 🧲",
    "clarifier skimmer doing heroic work 🧽",
    "flow stabilizing after negotiation 🧭",
    "instrument wire reattached with optimism 🧵",
    "chemical smell described as educational 😵",
    "operator claims the basin feels different today 🧘",
    "backwash timer making bold decisions ⏱",
    "someone tightened something that probably mattered 🔩",
    "pump seal technically alive 🩹",
    "filter run extended through courage 🪖",
    "polymer tank lid rediscovered 📦",
    "operator watching level gauge carefully 👓",
    "SCADA alarm acknowledged with authority 🖥",
    "clarifier drive motor sounding determined ⚙️",
    "flow sensor blinking thoughtfully 👁",
    "chemical feed rate reconsidered spiritually 🧪",
    "operator examining suspicious puddle 🚰",
    "pump three making a reflective humming noise 🎼",
    "polymer drum rotated ceremonially 🛢",
    "instrument tech asking dangerous questions 🤔",
    "flow rate trending toward adventure 📊",
    "clarifier overflow not technically overflowing 🌊",
    "chemical tote level entering philosophical territory 📉",
    "operator reviewing yesterday decisions 📚",
    "filter valves moving theatrically 🎛",
    "pump restart performed dramatically 🔘",
    "polymer spill contained emotionally 🧹",
    "pressure holding steady out of stubbornness 🪨",
    "someone labeled something final_v3_actual 📁",
    "instrument panel blinking reassuring lies 💻",
    "flow transmitter reconsidering life choices 🤖",
    "sludge blanket staging quiet protest 🪵",
    "chemical pump tapping Morse code 🎵",
    "operator declaring system mostly fine 👍",
    "polymer mix ratio entering experimental territory 🧫",
    "flow data becoming increasingly artistic 📊",
    "someone suggested preventative maintenance and vanished 🧯",
    "clarifier bridge advancing with quiet menace 🚶",
    "pump noise categorized as expressive engineering 🎭",
    "chemical tote repositioned heroically 🛢",
    "operator believes the plant respects confidence 😎",
    "filter media refusing to surrender 🛡",
    "sensor cleaned after deep reflection 🧽",
    "polymer feed pump feeling misunderstood 💔",
    "equalization basin achieving emotional balance 🌊",
    "clarifier torque spike blamed on vibes ⚖️",
    "operator checking the same gauge again 👀",
    "chemical drum secured with determination 🧴",
    "pump suction behaving suspiciously normal 🎯",
    "polymer system humming ominously 🎧",
    "flow meter recalibrated with swagger 📐",
    "operator claims the SCADA screen blinked first 🖥",
    "sludge pump doing its best 🌀",
    "chemical feed line cleared heroically 🧰",
    "instrument panel radiating mild concern 💡",
    "filter pressure rising with purpose 📈",
    "pump two reconsidering commitment 😐",
    "operator documenting events for future confusion 📝",
    "polymer tote sloshing with ambition 🫗",
    "clarifier basin reflecting existential questions 🌌",
    "flow system holding together through grit 🪢",
    
    // SET 2 - ELEVATED CHAOS WITH GREG
    "greg swears he closed that valve last shift 🔧",
    "aeration blower making sounds it legally shouldn't 🎺",
    "someone left the MCC door open again 🚪",
    "VFD throwing fault codes like confetti 💻",
    "belt press producing cake of questionable texture 🧱",
    "greg's toolbox found in the digester room 🧰",
    "chemical metering pump staging full rebellion 🧪",
    "level transmitter and PLC no longer speaking 📡",
    "primary clarifier sludge collector chain skipping 🔗",
    "greg insists the ammonia reading is a personal attack 🫠",
    "wet well float switch achieved sentience 🤖",
    "grit classifier sounds like a garbage disposal 🔊",
    "someone parked in front of the chemical delivery bay 🚗",
    "RAS pump cavitating with enthusiasm 🌀",
    "UV bank three flickering morse code for HELP 💡",
    "greg blaming the raccoons for the cable damage 🦝",
    "secondary clarifier weir needs aggressive leveling 📏",
    "polymer day tank refusing gravity 🧫",
    "chlorine analyzer demanding third calibration today 🧪",
    "headworks bar screen jamming on mystery debris 🪵",
    "greg found asleep in the blower room again 😴",
    "SCADA historian logging events from alternate timeline 📊",
    "thickener blanket exceeding recommended drama levels 🌊",
    "someone labeled the bypass valve DO NOT USE in sharpie 🖊",
    "influent pump station smelling extra educational 😵",
    "effluent sampler pulling air instead of water 💨",
    "greg claims the DO probe owes him an apology 🫵",
    "dewatering centrifuge achieving dangerous RPM personality 🎡",
    "odor scrubber losing the battle 🧪",
    "blower intake filter resembles modern art 🎨",
    "lab results confirm the field test was lying 📋",
    "someone cross-threaded the sample tap 🔩",
    "greg requesting hazard pay for basin inspection 💰",
    "scum pump producing sounds from the underworld 👹",
    "membrane bioreactor flux trending toward chaos 📉",
    "chemical containment berm holding but judging 🧱",
    "operator log entry just says never again 📝",
    "flow proportional sampler proportioning incorrectly 🧪",
    "sludge transfer line approaching critical velocity 🚀",
    "greg asking why there are paw prints on the SCADA keyboard 🐾",
    "aeration diffuser grid achieving maximum bubble drama 🫧",
    "return sludge looking more returned than usual 🌀",
    "influent screen raking through someone's hopes and dreams 🪤",
    "clarifier drive gearbox requesting performance review ⚙️",
    "polymer batch tank stirrer arguing with itself 🌪",
    "effluent pipe showing signs of unauthorized wildlife 🦝",
    "plant superintendent asking questions nobody wants 📞",
    "greg's shift notes increasingly philosophical 📚",
    "chemical feed tubing achieving spaghetti configuration 🍝",
    "digester mixing system remixing at wrong tempo 🎵",
    "raccoon spotted near the electrical panel again 🦝",
    
    // SET 3 - MAXIMUM CHAOS WITH MORE RACCOONS
    "blower bearing temperature entering spicy territory 🌡",
    "someone fed the raccoons and now they expect it 🦝",
    "MBR train four offline for reasons 🚂",
    "WAS pump questioning its life choices at 3 AM 🌙",
    "greg's walkie-talkie found in the aeration basin 📻",
    "clarifier scum baffle achieving structural independence 🏗",
    "sample refrigerator now containing someone's lunch 🥪",
    "chemical truck driver asking why we smell like that 🚛",
    "raccoons have established territory in the blower building 🦝",
    "NPDES permit limits feeling more like suggestions 📋",
    "secondary clarifier effluent looking suspiciously chunky 👀",
    "polymer pump stroke length requires interpretive dance 💃",
    "greg locked himself in the control room again 🔐",
    "belt filter press belt tracking toward adventure 🎢",
    "UV transmittance reading hurt SCADA's feelings 💔",
    "sludge hopper level sensor disagreeing with reality 📡",
    "raccoon family relocated from MCC-3 to MCC-4 🦝",
    "someone pressure washed something they shouldn't have 💦",
    "flow meter proving that math is just a suggestion 🔢",
    "RAS chlorination point clogging with regularity 🧱",
    "operator claims the plant makes different sounds at night 👂",
    "EQ basin mixer creating whirlpool of existential doubt 🌀",
    "greg asking if we're sure the raccoons aren't trained 🦝",
    "digester foam reaching escape velocity 🚀",
    "plant HVAC distributing odors democratically 💨",
    "secondary scum pit overflowing into primary concerns 🌊",
    "flow recorder pen running dry mid-violation 🖊",
    "influent BOD testing operator's will to live 🧫",
    "someone connected the wrong chemical to the right pump 🧪",
    "clarifier effluent launder collecting unauthorized birds 🐦",
    "greg proposing raccoon integration into operations 🦝",
    "thickener overflow weir level critical but vague 📏",
    "blower silencer no longer silencing 📢",
    "polymer emulsion breaking before it should 💔",
    "SCADA screen frozen on embarrassing trend line 📊",
    "night shift log reveals concerning timeline gaps ⏰",
    "chemical spill kit last inspected optimistically 🧰",
    "raccoons chewed through another conduit 🦝",
    "centrate pump seal leaking with conviction 💧",
    "greg found talking to the clarifier again 🗣",
    "bar screen rake teeth missing without explanation 🦷",
    "plant dog and raccoons reached uneasy truce 🐕",
    "influent sampler icing over in July somehow ❄️",
    "sludge cake conveyor making choices 🎰",
    "secondary clarifier RAS well level disagreeing with itself 📉",
    "UV system requesting emotional support 💡",
    "someone wrote greg was here on the digester 🖊",
    "flow equalization achieving neither 🌊",
    "chemical room exhaust fan distributing problems 💨",
    "raccoon sighting log now three pages long 🦝",
    "greg suggesting we name the lead raccoon 🏷"
  ];
  
  const chaosAlerts = [
    "🚨 FLOW ALERT: +30 GPM OVER LIMIT",
    "🚨 TURBIDITY SPIKE: 8.4 NTU",
    "🚨 CLARIFIER TORQUE WARNING",
    "🚨 POLYMER FEED +15%",
    "🚨 BACKWASH PRESSURE SURGE",
    "🚨 CHEMICAL TANK LOW",
    "🚨 INFLUENT PH: 5.2 — CHECK SOURCE",
    "🚨 BLOWER 2 TEMP: 185°F",
    "🚨 RAS FLOW DEVIATION +22%",
    "🚨 SLUDGE BLANKET: 4.8 FT",
    "🚨 DO PROBE DRIFT DETECTED",
    "🚨 UV INTENSITY LOW — CLEAN LAMPS",
    "🚨 SCADA COMM DELAY: 12 SEC",
    "🚨 CHLORINE RESIDUAL: 0.1 MG/L",
    "🚨 EFFLUENT TSS: 28 MG/L",
    "🚨 WET WELL LEVEL: 92%",
    "🚨 DIGESTER GAS PRESSURE HIGH",
    "🚨 BELT PRESS CAKE: 14% SOLIDS"
  ];
  
  function shuffle(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
  
  // Rare ticker messages (1 in 30 chance)
  const rareMessages = [
    "night shift stabilized flow at 03:17 ⭐",
    "pump two apologized and resumed operation ⭐",
    "clarifier torque returned to polite levels ⭐",
    "operator claims basin feels calmer tonight ⭐",
    "SCADA and operator reached agreement ⭐",
    "sludge blanket achieved personal best ⭐",
    "pH probe calibrated on first try ⭐",
    "all three clarifiers synchronized perfectly ⭐"
  ];
  
  function initTicker() {
    const track = document.getElementById('tickerTrack');
    if (!track) return;
    
    const shuffledStatus = shuffle(statusMessages);
    const shuffledChaos = shuffle(chaosAlerts);
    
    // 1 in 30 chance to include a rare message
    const includeRare = Math.random() < (1/30);
    if (includeRare) {
      const rareMsg = rareMessages[Math.floor(Math.random() * rareMessages.length)];
      shuffledStatus.unshift(rareMsg);
    }
    
    // Interleave: 2 status messages, then 1 chaos alert
    const combined = [];
    let statusIdx = 0;
    let chaosIdx = 0;
    
    while (statusIdx < shuffledStatus.length) {
      // Add 2 regular messages
      if (statusIdx < shuffledStatus.length) {
        combined.push({ text: shuffledStatus[statusIdx++], chaos: false });
      }
      if (statusIdx < shuffledStatus.length) {
        combined.push({ text: shuffledStatus[statusIdx++], chaos: false });
      }
      // Add 1 chaos alert
      if (chaosIdx < shuffledChaos.length) {
        combined.push({ text: shuffledChaos[chaosIdx++], chaos: true });
      } else {
        chaosIdx = 0; // Loop chaos alerts
        combined.push({ text: shuffledChaos[chaosIdx++], chaos: true });
      }
    }
    
    // Create content twice for seamless loop
    let html = '';
    for (let i = 0; i < 2; i++) {
      combined.forEach(item => {
        const cls = item.chaos ? 'ticker-item chaos' : 'ticker-item';
        html += `<span class="${cls}">${item.text}</span>`;
      });
    }
    
    track.innerHTML = html;
    
    // Calculate animation duration based on content width
    // Wait for DOM to render, then measure
    requestAnimationFrame(() => {
      const trackWidth = track.scrollWidth;
      // Scroll half the width (since content is duplicated)
      // Speed: approximately 80 pixels per second for readable scrolling
      const duration = (trackWidth / 2) / 80;
      track.style.setProperty('--ticker-duration', `${duration}s`);
    });
    
    // Pause animation when tab is not visible
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        track.classList.add('paused');
      } else {
        track.classList.remove('paused');
      }
    });
  }
  
  // Initialize on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTicker);
  } else {
    initTicker();
  }
})();
