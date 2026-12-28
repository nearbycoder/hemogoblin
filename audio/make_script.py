#!/usr/bin/env python3
"""The sound of Hemogoblin: every line, squelch and tune, with the prompts that made them.
Run it to (re)write audio/script.json."""
import json, pathlib
GOB = ("Raspy, gravelly little goblin salesman. Gleeful, sleazy, mischievous cartoon villain energy, "
       "cackling, fast and greedy, chewing on every word. ")
GARY = ("Nasal, whiny, anxious cartoon character, high pitched and wobbly, long-suffering and dramatic, "
        "comedic timing. ")
G = {
 "welcome": ("Welcome to the family business! That's Gary. Poke Gary. Gary is how we make money.", "Proud, introducing a terrible business."),
 "buy": ("Ooh, a purchase! Look at you, job creator!", "Delighted."),
 "broke": ("With what money? Bleed more, buy later.", "Scoffing."),
 "fever": ("Arterial spray! Get the bucket! Get ALL the buckets!", "Shouting, ecstatic, manic."),
 "clot": ("Golden clot! Grab it before it dries!", "Urgent, excited."),
 "clotget": ("Ooh, chunky. That's the good stuff.", "Savouring, disgusting."),
 "leech": ("Leeches! Don't pop them yet. Let them get fat.", "Conspiratorial whisper turning into a giggle."),
 "leechpop": ("Pop! Right in my mouth. Delicious.", "Smug, lip-smacking."),
 "zit": ("Boss. Boss! Gary's got a ripe one. Squeeze it!", "Giddy, whispering then shouting."),
 "zitpop": ("Ha ha ha! It got in my eye! Do it again!", "Laughing hysterically."),
 "ready": ("Psst. He's full. Let's pull the plug and see what happens.", "Sinister whisper."),
 "drain": ("Drain him! Drain him like a bathtub!", "Triumphant yell."),
 "reborn": ("New Gary! Same great screaming.", "Cheerful TV advert."),
 "trophy": ("An achievement! I'd clap, but I sold my hands.", "Cheerful."),
 "idle": ("Are you still there? Gary stopped crying. It's unsettling.", "Nervous."),
 "back": ("You're back! We kept squeezing. He asked about you.", "Warm, creepy."),
 "pool": ("That's a whole swimming pool! No running. Very slippery.", "Lifeguard voice."),
 "ocean": ("We ran out of buckets. We're using the ocean.", "Matter of fact."),
 "moon": ("We filled the moon. The astronauts are furious.", "Gossipy."),
 "galaxy": ("That's a galaxy of blood. I'm so proud I could puke. I did puke.", "Emotional, then flat."),
 "bank": ("The blood bank! No withdrawals. Ever.", "Slick banker."),
 "clown": ("A clown hospital. The surgery is bad, but the balloons are excellent.", "Sales pitch."),
 "nostril": ("An elder god's nostril. Do not, I repeat, do NOT tickle it.", "Deadly serious."),
 "combo": ("Faster! Squish him like he owes us rent!", "Egging on, frantic."),
 "ending": ("That's it. That's all the blood. The universe is full. So, do you want to do jam next?", "Awed and quiet, then casual."),
 "ketchup": ("It was ketchup the whole time. Don't tell the health inspector.", "Hushed, guilty."),
 "site": ("Step right up! Fresh blood! Barely used!", "Carnival barker."),
 "pocket": ("Put me in your pocket! It's warm in there. And wet.", "Creepy, delighted."),
}
R = {
 "welcome": ("Hi. I'm Gary. Please don't click me.", "Timid, already defeated."),
 "ow1": ("Ow!", "Sharp, offended yelp."), "ow2": ("Ow! Hey!", "Indignant yelp."),
 "ow3": ("My ventricle!", "Pained yelp."), "ow4": ("That's attached!", "Panicked."),
 "ow5": ("Why are you like this?", "Exasperated."), "ow6": ("I felt that in my aorta.", "Groaning."),
 "ow7": ("Not the squishy bit!", "Pleading."), "ow8": ("Ooh. Do that again. Wait, no.", "Confused pleasure, then alarm."),
 "ow9": ("I have a family! They're kidneys!", "Begging, sobbing."), "ow10": ("I'm telling my lungs.", "Petulant."),
 "ow11": ("Is this even legal?", "Suspicious, worried."), "ow12": ("I just had that put back in!", "Outraged."),
 "crit1": ("Oh no, it's going everywhere!", "Horrified shout."), "crit2": ("That was my good artery!", "Wailing."),
 "fever": ("I'm gonna blow! I'm gonna blow!", "Rising panic, screaming."),
 "zit": ("Don't look at it! It's hormonal!", "Mortified teenager."),
 "zitpop": ("Aaah! Oh. That's actually way better.", "Scream, then calm relief."),
 "leech": ("Something's hugging me. Why is it hugging me with teeth?", "Slowly dawning fear."),
 "idle1": ("Finally. Peace. Quiet. Internal bleeding.", "Relaxed sigh."),
 "idle2": ("Hello? I'm just going to clot for a bit.", "Sleepy."),
 "drain": ("Tell my spleen, I loved her.", "Overacted dying whisper."),
 "reborn": ("Wait. I'm alive? Oh no. I'm alive.", "Wonder turning into dread."),
 "back": ("You left me with him. For hours.", "Hollow, traumatised."),
 "eye": ("That's my eye! That's my actual eye!", "Shrieking."),
 "combo": ("Two hundred beats a minute! I can taste colours!", "Manic, breathless."),
 "ending": ("So. Do I get a day off?", "Small, hopeful."),
}
S = {
 "squish1": ("single short wet cartoon squish, squeezing a slimy organ, close up, dry, no music", 1),
 "squish2": ("one quick juicy squelch, stepping on a wet sponge full of jelly, close up", 1),
 "squish3": ("one short slimy squeeze and pop, gooey flesh, cartoon", 1),
 "squish4": ("one short rubbery wet squeak and squelch, cartoon organ poke", 1),
 "splat1": ("heavy wet splat, a bucket of thick slime hitting a tiled wall", 1.5),
 "splat2": ("ripe tomato thrown hard against a wall, wet splat with drips", 1.5),
 "gush": ("high pressure liquid spraying and gushing from a burst pipe, thick and wet, short burst", 2.5),
 "drip": ("one thick drop of liquid falling into a puddle, echo in a cave", 1),
 "buy": ("old cash register ka-ching followed by a wet squelch, cartoon", 1.5),
 "upgrade": ("bone cracking and stretching then a magical slimy power up shimmer, cartoon", 2),
 "tap": ("tiny soft wet pop, bubble bursting in slime", 0.5),
 "deny": ("short rude cartoon raspberry fart noise, wet", 1),
 "clot": ("gooey magical shimmer, sparkling slime bubble appearing, cartoon", 2),
 "clotget": ("slurping up a thick chunky jelly quickly, then a bright coin chime", 1.5),
 "leechon": ("suction cup attaching with a wet slurping suck, slimy worm", 1.5),
 "leechpop": ("water balloon full of slime bursting, loud wet pop with splatter", 1.5),
 "zitgrow": ("skin stretching and creaking like a balloon being inflated slowly, gooey", 2),
 "zitpop": ("huge disgusting pimple popping, pressurised squirt of thick goo, splatter, cartoon", 2),
 "fever": ("cartoon alarm siren with a rising bubbling pressure and a big wet burst", 3),
 "burp": ("long disgusting wet monster burp, cartoon", 2),
 "explode": ("massive wet explosion of guts, meat and slime raining down, splatter, cartoon", 4),
 "drain": ("giant bathtub draining, thick gurgling liquid going down a plughole, loud slurp at the end", 5),
 "trophy": ("short triumphant toy trumpet fanfare with a wet fart at the end", 2.5),
 "milestone": ("big church bell hit with a thick liquid wave crashing after it", 3.5),
}
M = {
 "main": ("Goofy spooky cartoon horror instrumental, bouncy tuba and pizzicato strings, theremin melody, bone xylophone, honky-tonk organ, sneaky bassline, comedic haunted house, 112 bpm, playful, loopable", 64),
 "fever": ("Frantic cartoon horror polka instrumental, distorted surf guitar, pounding drums, screaming organ, slap bass, manic chase scene, 170 bpm, high energy, loopable", 32),
 "marrow": ("Slow eerie comedic waltz instrumental, music box, bone marimba, choir oohs, creaky cello, dripping cave ambience, 84 bpm, mysterious, loopable", 48),
 "ending": ("Grand absurd gospel organ finale instrumental, triumphant brass, theremin solo, choir, timpani, comedic epic celebration, 96 bpm", 48),
}
out = [dict(id=f"music_{k}", kind="music", provider="ace-step", prompt=p, duration=d, loop=k != "ending", seed=13) for k,(p,d) in M.items()]
out += [dict(id=f"sfx_{k}", kind="sfx", provider="moss", prompt=p, duration=d, seed=11) for k,(p,d) in S.items()]
out += [dict(id=f"g_{k}", kind="voice", provider="qwen-tts", voice="ryan", language="en", prompt=t, direction=GOB+d, seed=7) for k,(t,d) in G.items()]
out += [dict(id=f"r_{k}", kind="voice", provider="qwen-tts", voice="aiden", language="en", prompt=t, direction=GARY+d, seed=5) for k,(t,d) in R.items()]
pathlib.Path(__file__).with_name("script.json").write_text(json.dumps(out, indent=1, ensure_ascii=False)+"\n")
print(len(out), "cues")
