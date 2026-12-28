// Every joke in the game. Prices and effects live in core/content.blood; ids line up by position.

/** [name, plural, blurb] */
export const BUILDINGS = [
  ['Leaky Syringe', 'Leaky Syringes', 'Pokes Gary so you don’t have to. You still can, though.'],
  ['Mosquito Intern', 'Mosquito Interns', 'Unpaid. Drinks on the job. Technically that is the job.'],
  ['Papercut Clerk', 'Papercut Clerks', 'Files things. Mostly fingers.'],
  ['Nosebleed Kid', 'Nosebleed Kids', 'Every class had one. We have all of them.'],
  ['Leech Daycare', 'Leech Daycares', 'They bite, they nap, they bite during naps.'],
  ['Blood Bank', 'Blood Banks', 'Now offering a free toaster with every pint. It’s wet.'],
  ['Vampire Dentist', 'Vampire Dentists', '“This won’t hurt me a bit.”'],
  ['Organ Juicer', 'Organ Juicers', 'Pulp or no pulp? Trick question. It’s all pulp.'],
  ['Scab Mine', 'Scab Mines', 'The canary quit. Then the canary clotted.'],
  ['Clown Hospital', 'Clown Hospitals', 'Forty surgeons, one tiny ambulance.'],
  ['Meat Volcano', 'Meat Volcanoes', 'Medium rare with a chance of ash.'],
  ['Haunted Elevator', 'Haunted Elevators', 'Going down? It is. Everything is. Mind the wave.'],
  ['Kidney Vendor', 'Kidney Vendors', 'Exact change only. B4 is stuck again.'],
  ['Werewolf Wax Salon', 'Werewolf Wax Salons', 'One strip. One scream. One very smooth lawsuit.'],
  ['Blood Moon', 'Blood Moons', 'It’s not red because of an eclipse. It’s red because it’s full.'],
  ['Gary Cloning Vat', 'Gary Cloning Vats', 'More Garys. None of them are pleased about it.'],
  ['Interstate Vein', 'Interstate Veins', 'Six lanes, no exits, one clot backed up to Ohio.'],
  ['The Bloodchain', 'Bloodchains', 'Every drop recorded forever by people who won’t stop talking about it.'],
  ['Elder God’s Nostril', 'Elder God’s Nostrils', 'It breathes in. It breathes out. Bring a towel.'],
  ['The Big Bleed', 'Big Bleeds', 'In the beginning there was nothing. Then something popped.'],
];

/** Eight upgrades per building: name | flavour. Every one doubles that building. */
const TIERS = `
Rusty Needle|Adds flavour.;Bigger Hole|Science calls this “throughput”.;Tetanus Turbo|Lockjaw on, brakes off.;Double-Ended Needle|You also bleed. Teamwork.;Gatling Syringe|Flu season just got tactical.;Garden Hose|We gave up on needles.;Fire Hydrant|Dogs are confused and thrilled.;Needle the Size of Belgium|Belgium has complained.
Exposure|They get paid in it.;Bendy Straws|For hard-to-reach uncles.;Swarm Management Course|Three days. All bites.;Standing Water|The office perk nobody asked for.;Mosquito Union|They demanded necks. We gave necks.;Bug Spray (Flavour)|They put it on salads.;Mosquitos with Hands|Now they can knock first.;Employee of the Month: Greg|Greg drank a horse.
Recycled Paper|Cuts twice.;Envelope Licking|Tongues are just wet fingers.;Lemon Juice Desk|For morale. Not theirs.;Cardboard Incident|We don’t talk about the cardboard.;Reply-All|Everyone bleeds now.;Origami Swords|HR folded.;Form 27B/Stab|In triplicate.;Paperless Office|It’s just knives.
Dry Air|Crunchy, then not.;Dodgeball|Aim for the face. That’s the sport.;Curious Finger|Knuckle deep and still going.;Spicy Noodles|Two exits, one nose.;Growth Spurt|Emphasis on spurt.;Altitude Training|School trip to Everest.;Sneeze Loop|Achoo. Achoo. Achoo. Achoo.;Nose the Size of a Bus|He gets a window seat.
Snack Time|It’s always you.;Nap Mats (Skin)|Ethically sourced from Dave.;Finger Painting|With fingers. Just the fingers.;Show and Suck|Timmy brought an artery.;Potty Training|We regret this one.;Leech Prom|Slow dancing. Very slow. Attached.;Gifted Programme|Can count to blood.;Leech With a Law Degree|Still sucks. Now bills hourly.
Pens on Chains|So are the donors.;Overdraft|You owe us a leg.;Compound Interest|And compound fractures.;Drive-Through|Slow down for the needle.;Negative Interest|Type O Negative interest.;Offshore Accounts|In a shark.;Too Big To Bleed|The government bleeds for you.;Blood Money|Literally. It drips. Please stop handing us these.
Flossing|He uses barbed wire.;No Anaesthetic|It’s “organic”.;Bite Wing X-Ray|He just bites you.;Root Canal Cruise|Gondolas. Screaming. Romance.;Drill, Baby|Down to the knees.;Extra Teeth|He puts them in. You didn’t ask.;Garlic Mouthwash|He quit. Then he exploded. Then he came back.;Fang Implants|Everyone’s a dentist now.
Pulp Setting|Chunky.;Celery|For balance. It didn’t help.;Cold Press|The organs are mad and chilly.;Lid Optional|Redecorating!;Spleen Smoothie|Contains real spleen. Contains only spleen.;Family Size|Contains a family.;Industrial Funnel|You go in feet first.;The Forever Blender|It has no off. It never had an off.
Fingernail Pickaxe|Yours.;Itchy Dynamite|Don’t. Don’t scratch it. Oh, you scratched it.;Knee District|Rich seams. Skateboard country.;Elbow Shaft|Deeper than elbows usually go.;Scab Rush of ’49|Forty-nine scabs. Good year.;Crust Refinery|Two grades: flaky and chewy.;Mother Lode|Her name is Barbara. It’s her knee.;Peel the Planet|Slowly. Corner first. Mmm.
Red Noses|They weren’t red before.;Squirting Flower|Direct from the aorta.;Balloon Intestines|It’s a poodle! It was Kevin!;Tiny Scalpels|More cuts per clown.;Pie to the Face Transplant|Banana cream. Rejected by the host.;Whoopee Defibrillator|Clear! Pffffrt.;Endless Handkerchief|That’s not a handkerchief. Stop pulling.;Honk Therapy|Terminal.
Gristle Vents|Chewy smoke.;Lava Gravy|Thick. Hot. Concerned.;Virgin Sacrifice Loyalty Card|Tenth one’s free.;Rib Eruption|Baby back. Very far back.;Tectonic Brisket|Low and slow. Forty million years.;Meatier Shower|Say it out loud.;Mince Tsunami|Surf and turf.;Supermeatvolcano|The dinosaurs died of flavour.
Mirror on the Ceiling|So you can watch it reach you.;Smooth Jazz|Screams in B flat.;Extra Floor|It’s teeth.;Button for Hell|Someone pressed them all.;Twins Discount|Come play with us. Bring a mop.;Emergency Phone|It’s for you. It’s also from you.;Maximum Occupancy: Blood|No people. They displace it.;Express to the Basement|There’s no basement. There’s never been a basement.
Two for One|You had two anyway.;Shake the Machine|It shakes back.;Slightly Used|One careful owner. One careless surgeon.;Diet Kidney|It’s a bean.;Contactless|Just lean on it. Lower. There.;Mystery Slot C7|It blinked.;Subscription Kidneys|Cancel any time. You won’t.;The Whole Machine Is Kidneys|Coins too.
Hot Wax|Hotter.;Full Moon Special|Appointments booked solid. So are the drains.;The Brazilian|He is from Brazil. He also got a Brazilian.;Ear Hair Harpoon|Thar she grows.;Belt Sander|Exfoliates to bone.;Silver Tweezers|Every pluck a felony.;Tail Included|Loyal customers wag.;Bald Wolf|He’s cold. He’s furious. He’s gorgeous.
Crater Pores|We squeezed the moon.;Tide Goes Out|Tide comes back. Tide is red. Beach day cancelled.;Astronaut Garnish|One small sip for man.;Dark Side Drain Plug|Do not pull. (We pulled.);Lunar Cheese Clot|Blue and red. Purple cheese.;Second Moon|From behind the first moon. It was shy.;Howling Subsidy|Werewolves get a rebate.;Moon Juice|Not that kind. No, not that kind either.
Gary 2|Same Gary, newer regrets.;Copy of Copy of Gary|A little blurry round the ventricles.;Gary Support Group|They cry in harmony.;Evil Gary|Has a moustache. Also clots on purpose.;Baby Gary|Weeps. Leaks. Adorable. Leaks.;Gary With Legs|He got so far. We’re so proud. We got him back.;Garys All the Way Down|He’s inside himself. It’s cramped.;Original Gary|Wait. Which one have you been clicking?
Toll Booth|Two pints, exact change.;Cholesterol Roadworks|Expect delays until 2094.;Carpool Lane|Conjoined twins only.;Rush Hour|A hundred and eighty beats per minute, bumper to bumper.;Roadkill Buffet|Everyone’s a contributor.;Bypass Surgery|Finally, a bypass.;Platelet Pile-Up|Fourteen thousand vehicles. One scab.;The On-Ramp to Your Heart|Sorry. That one was romantic. By accident.
Proof of Stake|Through the heart.;Mining Rig|It’s a pickaxe and a guy called Todd.;Smart Contract|Signed in it. Obviously.;Diamond Hands|Kidney-stone hands.;Non-Fungible Toe|One of a kind. Ten of a kind.;To the Moon|The moon’s already full. We checked.;Rug Pull|The rug was a man.;Decentralised Artery|Nobody controls it! Nobody can stop it! Help!
Tissue the Size of France|France is upset. So is Belgium.;Eldritch Snot|It whispers your PIN.;Forbidden Pepper|Ah. Ahh. AHHH.;Nose Hair Forest|Lost two villages in there.;Second Nostril|We’d only been using the one.;Cult of the Drip|Robes. Chanting. Buckets.;Sinus Dimension|Pressure from beyond time. Try steam.;Bless You|A billion voices at once. It was moved. It sneezed again.
Let There Be Red|And it was sticky.;Cosmic Hangnail|Pull it. See what happens to Andromeda.;Dark Platelets|Eighty-five per cent of the scab is invisible.;Bleed Speed|Nothing goes faster. Except your uncle after chilli.;Heat Death (Lukewarm)|Body temperature, in fact.;Multiverse Haemorrhage|In every one, Gary is screaming.;Before the Bleed|Dry. Horrible. Never again.;Exist, But Wetter|The final patch notes.`.trim().split('\n').map(l => l.split(';').map(x => x.split('|')));

const CLICK = [['Pointier Finger', 'File it. File it more.'], ['Long Nails', 'Get right in there.'], ['Knuckle Sandwich', 'He asked what was for lunch.'], ['Elbow', 'Bigger finger.'], ['Meat Tenderiser', 'He’s very tender now. Emotionally.'], ['Both Hands', 'You had two this whole time?'], ['Forehead', 'Commit.'], ['Rusty Spoon', 'Gary knows about the spoon.'], ['Cactus Glove', 'Hugs hurt everybody.'], ['Chainsaw Handshake', 'Firm. Memorable.'], ['Orbital Finger', 'It takes nine minutes to land.'], ['The Final Poke', 'You touch his soul. It’s squishy too.']];
const CRIT = [['Know Where It Hurts', 'It’s everywhere. Everywhere hurts.'], ['Anatomy Textbook', 'You looked at the pictures.'], ['Loose Artery', 'It was like that when we got here.'], ['X Marks the Aorta', 'Permanent marker.']];
const CLOT = [['Vitamin K', 'K is for klot.'], ['Sit Still For Twelve Hours', 'Economy class.'], ['Cheese Only Diet', 'The arteries have a rind.'], ['Slow Clots', 'They take the scenic route.'], ['Clot Whisperer', '“Stay,” you say. It stays.'], ['Clot Museum', 'Please touch the exhibits.']];
const LEECH = [['Salt-Free Kitchen', 'They feel safe here.'], ['Leech Foie Gras', 'With a funnel and a kind word.'], ['Wine Pairing', 'Notes of iron, oak and Gary.']];
const ZIT = [['Greasy Pizza', 'Applied directly.'], ['Puberty', 'He’s forty-six.'], ['Never Wash Again', 'It’s a lifestyle. It’s a biome.']];
const PULSE = [['Espresso IV', 'He can hear shapes.'], ['Jump Scares', 'Boo. That’s it. That’s the upgrade.'], ['Unpaid Taxes', 'Pulse: audible from the street.'], ['Defibrillator Tickles', 'Clear! Hee hee. Clear!']];
const TYPES = [['Type O', 'The classic. Pairs with everything, including carpets.'], ['Type O No', 'Said by everyone who’s seen it.'], ['Type A', 'Colour-codes its own clots.'], ['Type B', 'Will clot later. Probably. Chill.'], ['Type AB', 'Couldn’t decide.'], ['Type A Minus', 'Its parents expected better.'], ['Type Ketchup', 'Legally a vegetable.'], ['Rare', 'As in the steak.'], ['Decaf', 'Won’t keep you up. Nothing will.'], ['Sparkling', 'Bubbles in the blood. Divers hate it.'],
  ['Extra Virgin', 'First cold press.'], ['Blue (Horseshoe Crab)', 'Posh.'], ['Green (Vulcan-ish)', 'Our lawyers added the “ish”.'], ['Type C', 'It fits both ways up.'], ['Barbecue', 'Smoky. Why is it smoky.'], ['Gluten-Free', 'So was all the other blood, but this one says it.'], ['Haunted', 'It drips upwards.'], ['Pumpkin Spice', 'October only. Always October here.'], ['Beet Juice (Counterfeit)', 'Tastes like dirt and lies.'], ['Diet Blood', 'All of the red, none of the point.'],
  ['Dragon', 'Caution: contents extremely hot, extremely dragon.'], ['Unicorn', 'Glitter in the clots. You monster.'], ['Dinosaur', 'From a mosquito. Greg’s great-great-grandad.'], ['Liquid Nightmare', 'Best served screaming.'], ['Time Traveller’s', 'You’ll have spilled it yesterday.'], ['Antiblood', 'Do not mix. DO NOT M'], ['Quantum', 'Both inside and outside Gary until you look.'], ['God’s Own', 'He’s O positive. He’s quite upbeat.'], ['Primordial Soup of the Day', 'Comes with a roll.'], ['Type Everything', 'There is no more alphabet.']];

const bonus = i => i < 10 ? 10 : i < 20 ? 15 : 25;
/** What each effect code in core/upgrades.blood means, in the order it is defined there. */
const EFFECT = [
  (b, f, t) => `${b} bleed ${t < 4 ? 'twice' : 'three times'} as much.`,
  b => `${b} bleed 1% more for every one you own.`,
  (b, f) => `${b} bleed 1% more for each of your ${f}.`,
  b => `Every poke also squeezes ${b} for a tenth of a second’s blood.`,
  b => `Hitting an artery pays two seconds of ${b}.`,
  b => `The faster Gary’s pulse, the more ${b} bleed. Up to four times as much.`,
  b => `${b} bleed 2.5 times as much while Gary’s pulse is at rest.`,
  b => `${b} bleed eight times as much during Arterial Spray.`,
  b => `${b} bleed 30% more for every leech on Gary.`,
  b => `${b} erupt about once a minute, for a minute’s worth of blood.`,
  b => `Popping a ripe zit also pays three minutes of ${b}.`,
  b => `Grabbing a golden clot also pays three minutes of ${b}.`,
  b => `${b} bleed 1% more for every trophy.`,
  b => `${b} bleed 1% more for every upgrade you own.`,
  b => `${b} bleed 15% more for every marrow graft.`,
  b => `${b} bleed twice as much while the game is closed.`,
  b => `${b} are half price.`,
  b => `${b} cheer everyone up. All bleeding +10%.`,
];
const CLICK_FX = ['Pokes draw twice as much.', 'Pokes also draw 1% of your blood per second.', 'Pokes draw three times as much.', 'Pokes also draw 2% of your blood per second.', 'Pokes draw four times as much.', 'Every 5th poke counts as five.', 'Every 20th poke is a headbutt, worth twenty.', 'Arteries pay five more pokes each.', 'Pokes also draw 3% of your blood per second.', 'Pokes are worth twice as much during Arterial Spray.', 'Every 100th poke comes from orbit and pays a minute of all your blood.', 'Pokes also draw 5% of your blood per second.'];
const CRIT_FX = ['+3% chance to hit an artery.', 'Arteries pay five more pokes each.', '+5% chance to hit an artery.', 'Arteries pay ten more pokes each.'];
const CLOT_FX = ['Golden clots turn up 25% sooner.', 'Golden clots wait twice as long to be grabbed.', 'Golden clots turn up another 30% sooner.', 'Golden clot effects last 50% longer.', 'Chunky Lumps are twice as chunky.', 'One golden clot in five has a twin right behind it.'];
const LEECH_FX = ['Leeches turn up twice as often.', 'Popped leeches give back 40% more.', 'Popping a leech fills 15% of the Arterial Spray bar.'], ZIT_FX = ['Zits pay double.', 'Zits ripen twice as fast.', 'Zits pay double again.'];
const PULSE_FX = ['A racing pulse makes pokes seven times as strong, not five.', 'Arterial Spray lasts 5 seconds longer.', 'Gary’s pulse calms down half as fast.', 'The Arterial Spray bar fills 50% faster.'];
/** {name, flavour, effect} by upgrade id, given the effect codes from `core.kinds`. */
export const upgrades = K => [
  ...TIERS.flatMap((row, b) => row.map(([name, flavour], t) => ({ name, flavour, b, k: K[b * 8 + t], effect: EFFECT[K[b * 8 + t]](BUILDINGS[b][1], BUILDINGS[K[160 + b]][1], t) }))),
  ...[[CLICK, CLICK_FX], [CRIT, CRIT_FX], [CLOT, CLOT_FX], [LEECH, LEECH_FX], [ZIT, ZIT_FX], [PULSE, PULSE_FX]].flatMap(([l, fx]) => l.map(([name, flavour], i) => ({ name, flavour, effect: fx[i] }))),
  ...TYPES.map(([name, flavour], i) => { const p = bonus(i), f = K[210 + i], n = j => BUILDINGS[f + j][1]; return { name, flavour, effect: [`All bleeding +${p}%.`, `All bleeding up to +${p * 3}% as Gary’s pulse climbs.`, `All bleeding +${p * 2}% while Gary’s pulse is at rest.`, `All bleeding +${p / 2}% for every leech on Gary.`, `${n(0)}, ${n(1)}, ${n(2)} and ${n(3)} bleed ${p * 6}% more.`][K[180 + i]] }; }),
];

/** What you have filled so far. */
export const FILLS = [
  ['a thimble', 'It’s a start. It’s a tiny, warm start.'], ['a shot glass', 'Bottoms up. Please don’t.'], ['a whole person', 'We put it in a different person.'],
  ['a bathtub', 'Rubber duck included. Duck traumatised.'], ['a hot tub', 'The jets are clogged. With what? Yes.'], ['a tanker truck', 'The sign on the back says MILK.'],
  ['an Olympic pool', 'No running. Very slippery.'], ['Loch Ness', 'The monster has asked to be moved.'], ['the Great Lakes', 'Now the Quite Alarming Lakes.'],
  ['the Mediterranean', 'Cruise ships report “a vibe”.'], ['every ocean on Earth', 'Sharks have never been happier.'], ['the Moon', 'The astronauts are furious.'],
  ['the Earth', 'All basements are now flooded. All of them.'], ['Jupiter', 'The Great Red Spot spread.'], ['the Sun', 'It went “tssss”.'], ['Betelgeuse', 'We said it three times.'],
  ['the Solar System', 'Pluto finally feels included.'], ['the Oort cloud', 'Nobody knew what it was for. Now we do.'], ['the Milky Way', 'It’s strawberry now.'], ['the observable universe', 'That’s all of it. Look away.'],
];

/** [name, description] by trophy id. */
const OWN = [b => `Baby’s First ${BUILDINGS[b][0]}`, b => `Fifty Shades of ${BUILDINGS[b][0]}`, b => `${BUILDINGS[b][1]}: An Infestation`, b => `Please Stop Buying ${BUILDINGS[b][1]}`, b => `Three Hundred ${BUILDINGS[b][1]} and a Restraining Order`];
export const TROPHIES = [
  ...BUILDINGS.flatMap((x, b) => OWN.map((f, i) => [f(b), `Own ${[1, 50, 100, 200, 300][i]} ${i ? x[1] : x[0]}.`])),
  ...FILLS.map(([w], i) => [['Drip', 'Shots! Shots! Shots!', 'Identity Theft', 'Rub-a-Dub-Blood', 'Jet Setting', 'Not Milk', 'Marco. Polo. Marco? MARCO?', 'Nessie Files a Complaint', 'Great-er Lakes', 'Med Alert', 'Shark Week, Forever', 'One Giant Leak for Mankind', 'Wet Planet', 'Great Red Everything', 'Sunburn Relief', 'Beetle Juice, Beetle Juice', 'Pluto’s Revenge', 'What’s an Oort', 'Strawberry Milky Way', 'All of It'][i], `Fill ${w}.`]),
  ...[['Poke', 1], ['Poke Poke', 100], ['Repetitive Strain', 1000], ['He Has Asked You to Stop', 5000], ['Finger Callus', 20000], ['Bone Showing', 50000], ['Stub', 100000], ['Now Using the Other Hand', 250000]].map(([n, k]) => [n, `Poke Gary ${k.toLocaleString('en')} time${k > 1 ? 's' : ''}.`]),
  ...['Dribble', 'Gusher', 'Municipal Water Hazard', 'Weather', 'Climate', 'Geology', 'Theology', 'Physics Has Left the Group Chat'].map((n, i) => [n, `Bleed ${['10', '10 thousand', '100 million', '100 trillion', '10 sextillion', '10 decillion', '100 quindecillion', '10 duovigintillion'][i]} drops per second.`]),
  ...[['Right in the Artery', 1], ['Bullseye. Also, Eye.', 100], ['Surgeon General', 1000], ['Specific Surgeon', 10000]].map(([n, k]) => [n, `Hit ${k.toLocaleString('en')} arter${k > 1 ? 'ies' : 'y'}.`]),
  ...[['Finders Bleeders', 1], ['Lucky Lumps', 7], ['Deep Vein Trombone', 77], ['Clot Collector', 300], ['Thick Boy', 777]].map(([n, k]) => [n, `Grab ${k} golden clot${k > 1 ? 's' : ''}.`]),
  ...[['Pop', 1], ['Burst Friendships', 10], ['Leech Peace Talks Collapse', 50], ['Bag of Bags', 200], ['Mother of Leeches (Widow)', 1000]].map(([n, k]) => [n, `Pop ${k.toLocaleString('en')} leech${k > 1 ? 'es' : ''}.`]),
  ...[['Squeeze Me', 1], ['Mirror Needs Cleaning', 10], ['Dermatologist Hates You', 50], ['Pus in Boots', 200], ['The Popening', 500]].map(([n, k]) => [n, `Pop ${k} zit${k > 1 ? 's' : ''}.`]),
  ...[['Spray and Pray', 1], ['Splash Zone', 25], ['Ruined Every Shirt', 100], ['Human Sprinkler', 500]].map(([n, k]) => [n, `Set off ${k} Arterial Spray${k > 1 ? 's' : ''}.`]),
  ...[['Pull the Plug', 1], ['Rinse. Repeat.', 3], ['Seven Garys', 7], ['Unlucky For Gary', 13], ['A Gary a Day', 31], ['Number of the Beat', 66]].map(([n, k]) => [n, `Exsanguinate ${k} time${k > 1 ? 's' : ''}.`]),
  ...[['Upgrade Your Problems', 1], ['Feature Creep', 25], ['Creep Feature', 75], ['Over-Engineered', 150], ['Bought the Whole Shop', 222]].map(([n, k]) => [n, `Own ${k} upgrade${k > 1 ? 's' : ''} at once.`]),
  ['Vitreous Humour', 'Poke Gary in the eye ten times. He was using that.'], ['Fake News', 'Click the news. It clicks back.'], ['Witching Hour', 'Play between 3 and 4 in the morning. Go to bed.'],
  ['Condiment Crimes', 'Turn on Ketchup Mode.'], ['Name Your Meat', 'Rename Gary. He’ll never answer to it.'], ['Sound of Silence', 'Mute everything. He’s still screaming. You just can’t hear it.'],
  ['Hands Off', 'Leave Gary alone for ten whole minutes with the game open.'], ['Pocket Goblin', 'Install the game. It’s warm in there.'], ['Credits Where Due', 'Read the credits. All of them. Nobody does.'],
  ['Organ Donor Card', 'Export your save.'], ['Cannonball', 'Slap the blood pool 50 times.'],
  ['MAXIMUM BLOOD', 'There is no more room for blood.'],
];
export const SECRET_ID = { eye: 0, news: 1, night: 2, ketchup: 3, name: 4, mute: 5, idle: 6, install: 7, credits: 8, export: 9, pool: 10 };

/** Permanent grafts, three branches deep. [name, effect, flavour] */
export const MARROW = [
  ['Starter Gore Kit', 'Every new Gary starts with 10 of the first three buildings.', 'Batteries not included. Bladders included.'],
  ['Night Shift', 'Earn 50% while away, for up to 12 hours.', 'Gary doesn’t sleep. Gary isn’t allowed.'],
  ['Meaty Fingers', 'Pokes draw twice as much, forever.', 'They were delivered in a cooler.'],
  ['Bulk Organ Discount', 'Buildings cost 5% less.', 'Buy five spleens, get it over with.'],
  ['Night Nurse', 'She pokes Gary twice a second. She never blinks.', 'Her chart just says “more”.'],
  ['Golden Diet', 'Golden clots turn up 15% sooner.', 'Eat the butter. Eat the whole butter.'],
  ['Second Heart', 'All bleeding ×2.', 'Gary has a roommate now.'],
  ['Igor', 'Buys things for you. Switch him on and off in the shop.', '“Yeth, bothth.”'],
  ['Leech Loft', 'Room for three more leeches.', 'Exposed brick. Exposed everything.'],
  ['Scab Picking', 'Trophies are worth 50% more.', 'You know you’re not supposed to. Mmm.'],
  ['Graveyard Shift', 'Earn 75% while away, for up to 24 hours.', 'Same work. Better view.'],
  ['Longer Artery', 'Arterial Spray lasts 6 seconds longer.', 'We found more of it behind the liver.'],
  ['Third Heart', 'All bleeding ×3.', 'It’s getting loud in there.'],
  ['Head Nurse', 'Six pokes a second.', 'She’s just a head. It’s impressive, really.'],
  ['Preservatives', 'Golden clot effects last 50% longer.', 'Best before: no.'],
  ['Family Gore Kit', 'Every new Gary starts with 25 of the first eight buildings.', 'Feeds four. Is four.'],
  ['Eternal Shift', 'Earn 100% while away, for up to 72 hours.', 'Time is a wet circle.'],
  ['Adult Acne', 'Zits pay three times as much.', 'It never ends. Nobody told you. We’re telling you.'],
  ['Wholesale Butchery', 'Buildings cost another 10% less.', 'We know a guy. We are the guy.'],
  ['Clot Retriever', 'Grabs golden clots for you after a few seconds.', 'Good boy. Drop it. Drop it. Good boy.'],
  ['Surgical Precision', 'Arteries pay double.', 'Finally opened the textbook.'],
  ['Heavy Metal', 'Iron is worth twice as much.', 'Plays its own guitar solo.'],
  ['Nursezilla', 'Fifteen pokes a second.', 'Tokyo is asking questions.'],
  ['The Bone Crown', 'All bleeding ×10.', 'Heavy is the head. The head is in the crown.'],
];

export const PRIZES = [
  ['BLOOD FRENZY', 'All bleeding ×7'], ['CHUNKY LUMP', 'Straight into the bucket'], ['POKE-A-PALOOZA', 'Pokes ×33'], ['A DUD', 'It was a raisin.'],
];

export const TIPS = {
  start: 'Poke Gary.', leech: 'Leeches drink your blood, but give back more when popped. Fat ones are best.',
};

/** News. Entries with a test only run when it passes. */
export const NEWS = [
  [s => s.life < 500, ['Local heart “fine actually”, says heart.', 'Goblin opens blood business. Neighbours describe smell as “ambitious”.', 'Area finger discovers purpose.']],
  [s => s.life >= 500, ['Mop prices at record high.', 'Study: nine in ten vampires “stuffed”. Tenth has exploded.', 'Weather: red. Tomorrow: redder.', 'White carpet industry announces it is “done”.', 'Man donates blood. Was not asked. Was not his.', 'Doctors recommend keeping blood inside. Doctors being paid by Big Skin.', 'Tomato declares: “I’m being blamed for everything.”',
    'Gary’s lawyer has also been squeezed.', 'New diet trend: bones only.', 'Lost: one spleen. Sentimental value. Reward: other spleen.', 'Horoscope: Cancer. Sorry. Aries: you will slip on something.', 'Goblin wins Small Business Award. Eats it.', 'Ask Gary: “Dear Gary, my boyfriend won’t open up.” Gary: “AAAAAAAH.”', 'Correction: yesterday’s soup was not soup.', 'Tooth fairy arrested with 400 kg of jaw.', 'Opinion: is it still a heart if it has a jaw? Yes. Look at it.', 'Plumber quits. “Pipes shouldn’t have a pulse.”', 'Local mirror now mostly pus.', 'Survey: 100% of Garys would rather not.', 'Leech marries man. Couple “inseparable”.', 'Cardiologist watches gameplay footage. Now a florist.']],
  [s => s.leeches > 0, ['Popped leech survived by nine hundred children.', 'Leech rights group glues itself to politician. Permanently. With mouth.']],
  [s => s.zits > 0, ['Pus declared “a sauce” in landmark ruling.', 'Zit visible from space. Space looks away.']],
  [s => s.drains > 0, ['Another Gary born today. Midwife: “Oh, not again.”', 'Gary insists he remembers previous Garys. Goblin: “No you don’t.”']],
  [s => s.life > 1e17, ['Fish: “We’re not talking about it.”', 'Surfers report waves “warm” and “asking for help”.']],
  [s => s.life > 1e26, ['Moon now drips. Tides confused.', 'NASA issues statement. The statement is just “ew”.']],
  [s => s.life > 1e43, ['Aliens make contact. Slip. Leave.', 'Galaxy to be reclassified as an organ.']],
  [s => s.life > 1e68, ['There is no more news. There is only blood.', 'God spotted buying a bucket.']],
  [s => s.won, ['Universe full. Residents advised to swim.', 'Jam?']],
];

export const TITLES = ['Mopless Amateur', 'Drip Apprentice', 'Shot Glass Sommelier', 'Person Refiller', 'Bath Time Menace', 'Hot Tub Biohazard', 'Tanker Baron', 'Lifeguard From Hell', 'Loch Smith', 'Great Lake Goblin', 'Med School Dropout', 'Lord of the Red Sea', 'Moonshiner', 'World Wetter', 'Gas Giant Gusher', 'Sun Dunker', 'Star Drowner', 'System Flooder', 'Oort Lord', 'Galactic Leak', 'Maximum Blood'];
export const EMPTY = { ups: 'Nothing on the shelf. Bleed more, and things will grow here.' };
