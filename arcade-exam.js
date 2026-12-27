/* THE OPERATOR EXAM: the first answer in each row is the right one; they are shuffled before they are shown. */
(function () {
  const Q = [
    ['What does a DAF use to float solids to the surface?', ['Tiny air bubbles', 'Magnets', 'Heat', 'Positive thinking'], 'Dissolved air flotation. Bubbles stick to the solids and carry them up.'],
    ['What is cavitation in a pump?', ['Vapor bubbles forming and collapsing', 'Sand wearing the casing', 'The motor running backward', 'Air leaking from the seal'], 'Low suction pressure boils the water. The collapse chews up the impeller.'],
    ['What does an orifice plate do for you?', ['Makes a pressure drop that tells you flow', 'Stops flow in an emergency', 'Filters out grit', 'Holds the flange together'], 'It is a plate with a hole. The pressure drop across it tracks the flow.'],
    ['How long is the standard BOD test?', ['5 days', '5 hours', '24 hours', '30 days'], 'Five days at 20°C. Plan your apologies accordingly.'],
    ['What does MLSS stand for?', ['Mixed liquor suspended solids', 'Main line safety shutoff', 'Minimum level sludge setpoint', 'Mechanical low speed settler'], 'It is how much is suspended in your aeration basin.'],
    ['Water goes from pH 7 to pH 5. How much more acidic is it?', ['100 times', '2 times', '20 times', '10 times'], 'The pH scale is logarithmic. Each step is ten times.'],
    ['About how much pressure is under 100 feet of water?', ['43 psi', '10 psi', '100 psi', '231 psi'], 'Each foot of water is 0.433 psi.'],
    ['Turbidity is usually reported in what?', ['NTU', 'PSI', 'GPM', 'mV'], 'Nephelometric turbidity units. Nobody says it out loud.'],
    ['A positive displacement pump is running against a closed valve. What happens?', ['Pressure climbs until something gives', 'It idles safely', 'Flow reverses', 'Nothing, that is normal'], 'That is why the relief valve is there. Check that it is there.'],
    ['What is a jar test for?', ['Finding the right chemical dose', 'Checking the lids', 'Measuring flow', 'Testing for leaks'], 'Six jars, six doses, one winner.'],
    ['Why is hydrogen sulfide so dangerous at high levels?', ['You stop being able to smell it', 'It turns blue', 'It freezes pipes', 'It only comes out at night'], 'It knocks out your sense of smell. Trust the monitor, not your nose.'],
    ['What is ferric chloride mostly used for?', ['Coagulation', 'Disinfection', 'Lubrication', 'Softening'], 'It gets fine solids to clump. It also gets your boots.'],
    ['What does the Langelier index help predict?', ['Calcium carbonate scale', 'Rainfall', 'Pump life', 'Chlorine demand'], 'Positive means scale is likely. Negative means the water is hungry.'],
    ['What does ZLD stand for?', ['Zero liquid discharge', 'Zone level detector', 'Zinc lime dosing', 'Zero loss design'], 'No liquid leaves the site. The budget does.'],
    ['How many gallons are in a cubic foot?', ['7.48', '3.79', '10', '8.34'], '8.34 is pounds in a gallon. Everyone mixes them up once.'],
    ['One million gallons a day is about how many gallons a minute?', ['694', '100', '1,440', '7,000'], 'There are 1,440 minutes in a day.'],
    ['You need to dilute acid. What goes in first?', ['Water, then the acid', 'Acid, then the water', 'Both at once', 'Whoever is newest'], 'Always add acid to water. The other way boils and spits.'],
    ['What does a VFD change?', ['Motor speed', 'Water chemistry', 'Pipe size', 'Valve position'], 'Variable frequency drive. It changes the frequency, and the motor follows.'],
    ['Cut a centrifugal pump to half speed. Roughly how much power does it need?', ['One eighth', 'One half', 'One quarter', 'The same'], 'Power goes with the cube of speed.'],
    ['What does a check valve do?', ['Lets flow go one way', 'Measures pressure', 'Checks the chemistry', 'Approves purchase orders'], 'Until it sticks. Then it lets flow go wherever it wants.'],
    ['Nitrification turns ammonia into what?', ['Nitrate', 'Nitrogen gas', 'Methane', 'Chlorine'], 'Turning nitrate into nitrogen gas is the next step, denitrification.'],
    ['What do you regenerate a sodium softener with?', ['Salt brine', 'Bleach', 'Lime', 'Hot water'], 'The sodium pushes the hardness back off the resin.'],
    ['What does ORP stand for?', ['Oxidation reduction potential', 'Operating range pressure', 'Outlet recirculation pump', 'On-call replacement person'], 'Measured in millivolts, argued about in meetings.'],
    ['Why do you blow down a boiler?', ['To get rid of concentrated solids', 'To cool it off', 'To test the horn', 'To raise the pressure'], 'Steam leaves, solids stay. Blowdown takes them out.'],
    ['Which one takes out dissolved salt?', ['Reverse osmosis', 'A sand filter', 'A bar screen', 'Ultrafiltration'], 'The others catch particles. Salt goes right through them.'],
    ['You are testing the air in a confined space. What do you check first?', ['Oxygen', 'Flammable gas', 'Toxic gas', 'The vibe'], 'Oxygen, then flammables, then toxics. Every entry.'],
    ['In a cooling tower, what are cycles of concentration?', ['How much solids build up versus makeup water', 'Fan speed settings', 'Times a day it runs', 'Laps a drop makes'], 'Four cycles means about four times the dissolved solids of your makeup.'],
    ['What does the SDI test warn you about?', ['Fouling on RO membranes', 'Sewer backups', 'Motor heat', 'Low chlorine'], 'Silt density index. High numbers mean a short, sad membrane life.'],
    ['What does a clarifier rake do?', ['Moves settled sludge to the middle', 'Adds air', 'Skims the weir', 'Mixes in polymer'], 'Slowly. If it speeds up, something is wrong.'],
    ['Chlorine works best as a disinfectant at what pH?', ['Lower pH', 'Higher pH', 'pH makes no difference', 'Exactly 9'], 'Lower pH keeps more of it as hypochlorous acid, the strong form.']
  ];
  const GOOD = ['Correct.', 'Fine. You can stay.', 'Somebody read the binder.', 'Right. Don’t let it go to your head.'], BAD = ['No.', 'I’m writing that down.', 'That’s how we lost the last pump.', 'Bold. Wrong, but bold.'];
  const RANK = [[25, 'Superintendent. My condolences.'], [18, 'Lead operator. You get the good flashlight.'], [11, 'Licensed operator. You may touch things.'], [5, 'Operator in training. Touch nothing red.'], [0, 'Visitor. Here is your badge and your escort.']];
  const $ = id => document.getElementById(id), KEY = 'exam-best', pick = a => a[Math.floor(Math.random() * a.length)];
  const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let deck = [], right = 0, wrong = 0, left = 0, timer = 0, open = false;
  const best = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  function status() { $('examScore').textContent = right + ' right'; $('examMiss').textContent = wrong + ' of 3 misses'; }
  function start() { deck = mix(Q); right = wrong = 0; $('examIntro').hidden = true; $('examCard').hidden = false; next(); }
  function next() {
    if (wrong >= 3 || !deck.length) return finish();
    const [q, answers] = deck.pop(), why = Q.find(x => x[0] === q)[2]; status();
    $('examQ').textContent = q; $('examWhy').textContent = ''; $('examNext').hidden = true;
    $('examA').replaceChildren(...mix(answers).map(a => { const b = document.createElement('button'); b.type = 'button'; b.textContent = a; b.onclick = () => answer(b, a === answers[0], answers[0], why); return b; }));
    left = 20; $('examClock').style.transform = 'scaleX(1)'; clearInterval(timer);
    timer = setInterval(() => { if (!open) return; left -= .1; $('examClock').style.transform = `scaleX(${Math.max(0, left / 20)})`; if (left <= 0) answer(null, false, answers[0], why); }, 100);
  }
  function answer(btn, ok, correct, why) {
    clearInterval(timer); ok ? right++ : wrong++;
    [...$('examA').children].forEach(b => { b.disabled = true; if (b.textContent === correct) b.classList.add('ok'); else if (b === btn) b.classList.add('no'); });
    $('examWhy').textContent = (btn ? pick(ok ? GOOD : BAD) : 'Out of time.') + ' ' + why; status();
    $('examNext').textContent = wrong >= 3 || !deck.length ? 'See how you did' : 'Next question'; $('examNext').hidden = false; $('examNext').focus({ preventScroll: true });
  }
  function finish() {
    const b = best(); if (right > b) try { localStorage.setItem(KEY, right); } catch (e) {}
    $('examCard').hidden = true; $('examIntro').hidden = false; $('examTitle').textContent = `${right} right`;
    $('examText').textContent = RANK.find(r => right >= r[0])[1] + (right > b ? ' That’s your best yet.' : b ? ` Your best is ${b}.` : ''); $('examGo').textContent = 'Take it again';
  }
  $('examGo').onclick = start; $('examNext').onclick = next;
  window.exam = { open() { open = true; }, close() { open = false; }, questions: Q };
})();
