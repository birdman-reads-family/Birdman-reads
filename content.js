/* Reading Missions — content. Pictures live in img/<key>.jpg (key = the word unless given).
   Word entry: [word, imageKey?]. Sentence: [text, answerWord]. {N} = his call sign.
   Fact: {t: fact text, q: question, a: [right, wrong, wrong], img}. */
window.TOPICS = [
 {id:'birds',name:'Birds',color:'#2f7d6d',cover:'kookaburra',
  words:[['bird','owl','duck','emu','egg','nest'],['kookaburra','magpie','galah','cockatoo','pelican','eagle']],
  sent:[['The owl is in the tree.','owl'],['The duck can swim.','duck'],['The emu can run fast.','emu'],['The kookaburra laughs.','kookaburra'],
        ['The galah is pink and grey.','galah'],['{N} sees a magpie.','magpie'],['The pelican has a big bill.','pelican'],['The eagle flies up high.','eagle']],
  facts:[
   {t:'The kookaburra laughs very loudly. It laughs to tell other birds: this is my home!',q:'Why does the kookaburra laugh?',a:['To say this is my home','Because it is cold','Because it is sad'],img:'kookaburra'},
   {t:'The emu cannot fly. But it can run as fast as a car in town.',q:'Can an emu fly?',a:['No, but it runs fast','Yes, very high','Only at night'],img:'emu'},
   {t:'The wedge-tailed eagle is the biggest eagle in Australia. Its wings are wider than a man is tall.',q:'Which is the biggest eagle in Australia?',a:['The wedge-tailed eagle','The magpie','The duck'],img:'eagle'},
   {t:'Magpies swoop in spring. They do it to keep their babies safe.',q:'Why do magpies swoop?',a:['To keep their babies safe','To find fish','To play a game'],img:'magpie'},
   {t:'A pelican has a big pouch under its bill. It scoops up fish and water with it.',q:'What does a pelican scoop up?',a:['Fish and water','Rocks','Leaves'],img:'pelican'},
   {t:'Cockatoos can live for a very long time. Some live as long as people do!',q:'How long can cockatoos live?',a:['As long as people','One week','One day'],img:'cockatoo'}]},
 {id:'fishing',name:'Fishing',color:'#1d5f8f',cover:'barramundi',
  words:[['fish','rod','boat','crab','worm','hook'],['shark','prawn','reel','snapper','flathead','barramundi']],
  sent:[['{N} has a rod.','rod'],['The fish is big.','fish'],['Put a worm on the hook.','worm'],['The boat is on the river.','boat'],
        ['The crab has big claws.','crab'],['I can see a shark!','shark'],['We caught a barramundi.','barramundi'],['Wind in the reel.','reel']],
  facts:[
   {t:'A barramundi starts life as a boy fish. When it gets big, it turns into a girl fish!',q:'What does a big barramundi turn into?',a:['A girl fish','A bird','A crab'],img:'barramundi'},
   {t:'Sharks have no bones. Their body is held up by stuff like the soft part of your ears.',q:'Do sharks have bones?',a:['No','Yes, lots','Only in the tail'],img:'shark'},
   {t:'A prawn has its heart in its head.',q:'Where is a prawn’s heart?',a:['In its head','In its tail','In its legs'],img:'prawn'},
   {t:'A flathead lies flat on the sand. It hides and waits for food to swim past.',q:'Where does a flathead hide?',a:['Flat on the sand','Up a tree','In a nest'],img:'flathead'},
   {t:'Old snapper grow a big bump on their head.',q:'What do old snapper grow?',a:['A bump on their head','Wings','Long legs'],img:'snapper'},
   {t:'Mud crabs have big strong claws. A big one can crack a finger, so hold them from the back!',q:'How should you hold a mud crab?',a:['From the back','By the claws','With your teeth'],img:'crab'}]},
 {id:'air',name:'Planes & Choppers',color:'#3a6fb0',cover:'helicopter',
  words:[['jet','plane','pilot','wing','cloud','sky'],['helicopter','rocket','parachute','runway','spitfire','cockpit']],
  sent:[['The jet is fast.','jet'],['The pilot can fly.','pilot'],['The helicopter can hover.','helicopter'],['The rocket goes up.','rocket'],
        ['The plane is in the sky.','plane'],['{N} sits in the cockpit.','cockpit'],['The Spitfire is old but fast.','spitfire'],['Jump with a parachute.','parachute']],
  facts:[
   {t:'A Black Hawk helicopter can carry about eleven soldiers.',q:'How many soldiers can a Black Hawk carry?',a:['About eleven','One','A hundred'],img:'helicopter'},
   {t:'The Chinook helicopter has two big rotors. One is at the front and one is at the back.',q:'How many big rotors does a Chinook have?',a:['Two','One','Ten'],img:'x_chinook'},
   {t:'The Spitfire was a fighter plane in World War Two. Pilots loved how fast it could turn.',q:'When did the Spitfire fly in battle?',a:['World War Two','Last week','In the year 1800'],img:'spitfire'},
   {t:'Some jets fly faster than sound. When they do, you hear a big boom.',q:'What do you hear when a jet goes faster than sound?',a:['A big boom','A song','Nothing at all'],img:'jet'},
   {t:'Pilots say Alpha, Bravo, Charlie on the radio. It makes letters easy to hear.',q:'What do pilots say for the letter A?',a:['Alpha','Apple','Ant'],img:'pilot'},
   {t:'The RAAF is the Royal Australian Air Force. It began in 1921.',q:'What is the RAAF?',a:['The Royal Australian Air Force','A type of bird','A boat'],img:'x_f35'}]},
 {id:'army',name:'Army & Navy',color:'#5a6b2c',cover:'tank',
  words:[['tank','ship','tent','map','flag','boots'],['soldier','helmet','medal','submarine','compass','sailor']],
  sent:[['The tank is big.','tank'],['The ship is on the sea.','ship'],['{N} has a map.','map'],['Put on the helmet.','helmet'],
        ['The soldier gets a medal.','medal'],['The submarine goes under the water.','submarine'],['The flag is up.','flag'],['The sailor is on the ship.','sailor']],
  facts:[
   {t:'ANZAC stands for Australian and New Zealand Army Corps.',q:'What does the A in ANZAC stand for?',a:['Australian','Apple','Army cat'],img:'s_anzac'},
   {t:'Anzac Day is on the 25th of April. On that day we remember people who served.',q:'When is Anzac Day?',a:['25 April','Christmas Day','Every Monday'],img:'s_anzac'},
   {t:'Australian soldiers are called diggers. The name comes from digging trenches in World War One.',q:'What are Australian soldiers called?',a:['Diggers','Diggles','Dancers'],img:'soldier'},
   {t:'The Abrams tank weighs more than 60 tonnes. That is as heavy as about 40 cars!',q:'How heavy is an Abrams tank?',a:['As heavy as about 40 cars','As heavy as a cat','As light as a feather'],img:'tank'},
   {t:'A submarine can stay under the water for weeks at a time.',q:'Where does a submarine go?',a:['Under the water','Up in the sky','Under the ground'],img:'submarine'},
   {t:'HMAS is on the name of navy ships. It means His Majesty’s Australian Ship.',q:'What does the S in HMAS stand for?',a:['Ship','Shark','Sock'],img:'x_warship'}]},
 {id:'city',name:'Cars & City',color:'#3b3f4a',cover:'police',
  words:[['car','bus','van','taxi','road','bike'],['police','motorbike','ambulance','truck','traffic','engine']],
  sent:[['The car is fast.','car'],['{N} gets on the bus.','bus'],['The taxi is yellow.','taxi'],['The police car has a siren.','police'],
        ['I ride my bike.','bike'],['The truck is on the road.','truck'],['The motorbike is loud.','motorbike'],['Stop at the traffic lights.','traffic']],
  facts:[
   {t:'The ute was invented in Australia in 1934. A farmer’s wife asked for a car she could drive to church that could also carry pigs to market!',q:'Where was the ute invented?',a:['Australia','The moon','A farm in Spain'],img:'x_ute'},
   {t:'The word AMBULANCE is written backwards on the front. Drivers in front can read it the right way in their mirror.',q:'Why is ambulance written backwards?',a:['So you can read it in a mirror','It was a mistake','To look cool'],img:'ambulance'},
   {t:'Red means stop. Green means go. Yellow means get ready to stop.',q:'What does red mean?',a:['Stop','Go','Speed up'],img:'traffic'},
   {t:'A V8 engine has eight cylinders. That is why it is called a V8.',q:'How many cylinders does a V8 have?',a:['Eight','Two','A hundred'],img:'engine'},
   {t:'The very first cars were slower than a running horse.',q:'What was faster than the first cars?',a:['A running horse','A snail','A tree'],img:'car'},
   {t:'Many police cars in Australia have blue and white checks on the side.',q:'What colours are the checks on many police cars?',a:['Blue and white','Pink and green','Gold and red'],img:'police'}]},
 {id:'farm',name:'Farm',color:'#8a6a1f',cover:'tractor',
  words:[['cow','pig','goat','hen','sheep','hay'],['tractor','horse','wheat','harvester','farmer','kelpie']],
  sent:[['The cow eats grass.','cow'],['The pig is in the mud.','pig'],['{N} drives the tractor.','tractor'],['The sheep has wool.','sheep'],
        ['The hen has an egg.','hen'],['The horse can run fast.','horse'],['The kelpie rounds up the sheep.','kelpie'],['The farmer cuts the wheat.','farmer']],
  facts:[
   {t:'A kelpie is an Australian dog that rounds up sheep. Kelpies can even run across the backs of the sheep!',q:'What can kelpies run across?',a:['The backs of sheep','The sky','A river'],img:'kelpie'},
   {t:'Australia has more sheep than people.',q:'What does Australia have more of than people?',a:['Sheep','Tractors','Mountains'],img:'sheep'},
   {t:'A cow has four parts to its stomach.',q:'How many parts are in a cow’s stomach?',a:['Four','One','Ten'],img:'cow'},
   {t:'Pigs roll in mud to stay cool on hot days.',q:'Why do pigs roll in mud?',a:['To stay cool','To get clean','To sleep'],img:'pig'},
   {t:'A combine harvester cuts the wheat and cleans it, all in one go.',q:'What does a harvester cut?',a:['Wheat','Hair','Fish'],img:'harvester'},
   {t:'Goats have long flat shapes in the middle of their eyes. It helps them see danger all around.',q:'What helps goats see all around?',a:['The shape of their eyes','Their horns','Their tail'],img:'goat'}]},
 {id:'survive',name:'Survival',color:'#6b3a2e',cover:'toolbox',
  words:[['dog','can','axe','rope','fire','torch'],['battery','toolbox','robot','radio','shelter','bunker']],
  sent:[['The dog is a good friend.','dog'],['Light the fire.','fire'],['Turn on the torch.','torch'],['The robot can help.','robot'],
        ['Put the can in the bag.','can'],['Tie it up with the rope.','rope'],['Get the toolbox.','toolbox'],['Hide in the bunker.','bunker']],
  facts:[
   {t:'A fire needs three things: heat, fuel and air. Take one away and the fire goes out.',q:'What does a fire need?',a:['Heat, fuel and air','Ice and water','Sand'],img:'fire'},
   {t:'A dog can smell thousands of times better than a person.',q:'Who can smell better?',a:['A dog','A person','A rock'],img:'dog'},
   {t:'Before you go into the bush, always tell someone where you are going.',q:'What should you do before going into the bush?',a:['Tell someone where you are going','Hide your shoes','Sing loudly'],img:'shelter'},
   {t:'Robots have been sent to Mars. They drive around and take photos for us.',q:'Where have robots been sent?',a:['Mars','The beach','The shop'],img:'robot'},
   {t:'A compass needle always points north.',q:'Which way does a compass point?',a:['North','Up','At your feet'],img:'compass'},
   {t:'An old radio can still work without the internet. It picks up signals sent through the air.',q:'How does a radio get signals?',a:['Through the air','Through a hose','By mail'],img:'radio'}]}
];

/* Funny and amazing true stories. Each page is one or two short sentences. */
window.STORIES = [
 {id:'emuwar',title:'The Great Emu War',img:'s_emuwar',pages:[
  'In 1932, farmers in Western Australia had a big problem.','About 20,000 emus came and ate all their wheat.',
  'So the army was sent in to help, with big machine guns.','But the emus were too fast. They ran off and split up.',
  'After about a month, the army gave up and went home.','People still say the emus won the Emu War!'],
  qs:[['What did the emus eat?','wheat','fish','boots'],['Who won the Emu War?','the emus','the army','the farmers']]},
 {id:'wojtek',title:'Wojtek the Soldier Bear',img:'s_wojtek',pages:[
  'In World War Two, some Polish soldiers found a baby bear.','They called him Wojtek.',
  'Wojtek grew very big and very strong.','He loved to wrestle with the soldiers.',
  'He even helped carry heavy boxes for the army.','The army made Wojtek a real soldier, with his own rank!'],
  qs:[['What was Wojtek?','a bear','a dog','a bird'],['What did Wojtek help carry?','heavy boxes','fish','a tent']]},
 {id:'galah',title:'Don’t Be a Galah!',img:'galah',pages:[
  'Galahs are pink and grey birds.','They love to play.','They hang upside down and swing on power lines.',
  'They roll around in the rain just for fun.','In Australia, if you call someone a galah, it means they are being a bit silly!'],
  qs:[['What colour are galahs?','pink and grey','blue and red','black'],['What does it mean to call someone a galah?','they are being silly','they are fast','they are tall']]},
 {id:'lyrebird',title:'The Copycat Bird',img:'s_lyrebird',pages:[
  'The lyrebird is a bird from Australia.','It can copy almost any sound it hears.','It copies other birds, like the kookaburra.',
  'Some lyrebirds copy camera clicks and car alarms.','Some even copy a chainsaw!','So if you hear a chainsaw in the bush, it might just be a bird!'],
  qs:[['What can a lyrebird do?','copy sounds','swim fast','dig holes'],['What loud sound can some lyrebirds copy?','a chainsaw','a lion','a train horn']]},
 {id:'simpson',title:'Simpson and His Donkey',img:'s_simpson',pages:[
  'In 1915, Australian soldiers landed at Gallipoli.','A soldier named John Simpson found a donkey.',
  'He used the donkey to carry hurt soldiers down to the beach.','He did this again and again, every day, for weeks.',
  'Today, Simpson and his donkey are an Anzac legend.'],
  qs:[['What animal did Simpson use?','a donkey','a horse','a camel'],['Where did the soldiers land in 1915?','Gallipoli','Sydney','the moon']]},
 {id:'sam',title:'Unsinkable Sam',img:'s_sam',pages:[
  'The story goes that a ship’s cat named Sam was very lucky.','In World War Two, his ship sank.',
  'Sam was found floating on a plank of wood.','Then the next ship he lived on sank too!','Then a third ship! Sam got out every time.',
  'The sailors called him Unsinkable Sam.'],
  qs:[['What was Sam?','a cat','a dog','a fish'],['How many ships sank with Sam on them?','three','one','ten']]},
 {id:'cherami',title:'The Pigeon Who Saved 200 Soldiers',img:'s_cherami',pages:[
  'In World War One, soldiers used pigeons to send messages.','A pigeon named Cher Ami flew a message right through the battle.',
  'The message said: stop, you are hitting your own men!','She was hurt, but she made it.',
  'Her message saved about 200 soldiers.','Army doctors even made her a little wooden leg.'],
  qs:[['How did soldiers send messages?','with pigeons','with phones','with kites'],['How many soldiers were saved?','about 200','two','none']]},
 {id:'stubby',title:'Sergeant Stubby the Dog',img:'s_stubby',pages:[
  'Stubby was a dog in World War One.','He sneaked onto a ship with American soldiers.',
  'He could smell gas and warn the men.','He could hear shells coming before people could.',
  'The story goes that he even caught a spy by the seat of his pants!','He was given medals and met three Presidents.'],
  qs:[['What was Stubby?','a dog','a horse','a pigeon'],['How did Stubby catch the spy?','by the pants','with a net','with a rope']]}
];

/* The base shop: [name, imageKey, price]. */
window.SHOP = [
 {z:'Garage',c:'#3b3f4a',items:[['ute','x_ute',100],['sports car','x_sportscar',250],['race car','x_racecar',400],['monster truck','x_monster',600],['fire engine','x_fire',900]]},
 {z:'Farm',c:'#8a6a1f',items:[['hen','hen',100],['pig','pig',150],['kelpie','kelpie',250],['horse','horse',400],['tractor','tractor',900],['harvester','harvester',1500]]},
 {z:'Harbour',c:'#1d5f8f',items:[['tinnie','boat',100],['jet ski','x_jetski',250],['speedboat','x_speedboat',400],['fishing trawler','x_trawler',900],['submarine','submarine',1500],['warship','x_warship',2500]]},
 {z:'Hangar',c:'#3a6fb0',items:[['small plane','x_cessna',150],['Spitfire','spitfire',400],['Black Hawk','helicopter',600],['Chinook','x_chinook',900],['fighter jet','x_f35',1500],['rocket','rocket',2500]]},
 {z:'Army base',c:'#5a6b2c',items:[['guard dog','x_shepherd',150],['radio','radio',250],['Bushmaster','x_bushmaster',600],['tank','tank',1200],['robot','robot',1500]]}
];

/* Pilot wings — his progress levels (he is already Captain Birdman). */
window.WINGS = [[0,'Cadet'],[10,'Trainee Pilot'],[40,'Pilot'],[80,'Bronze Wings'],[130,'Silver Wings'],[200,'Gold Wings'],[290,'Ace'],
 [400,'Double Ace'],[530,'Squadron Leader'],[700,'Wing Commander'],[900,'Group Captain'],[1200,'Air Marshal'],[1600,'Legend of the Skies']];

window.IDEAS = ['Sharks','Submarines','Snakes','Space','Motorbikes','Spiders','Volcanoes','Dinosaurs','Fishing knots','Crocodiles','Trains','The Navy'];

/* Backup pictures, used only when a photo is missing. */
window.EMOJI = {bird:'🐦',owl:'🦉',duck:'🦆',emu:'🐦',egg:'🥚',nest:'🪺',kookaburra:'🐦',magpie:'🐦‍⬛',galah:'🦜',cockatoo:'🦜',pelican:'🐦',eagle:'🦅',
 fish:'🐟',rod:'🎣',boat:'🚤',crab:'🦀',worm:'🪱',hook:'🪝',shark:'🦈',prawn:'🦐',reel:'🎣',snapper:'🐠',flathead:'🐟',barramundi:'🐟',
 jet:'🛩️',plane:'✈️',pilot:'🧑‍✈️',wing:'🪽',cloud:'☁️',sky:'🌤️',helicopter:'🚁',rocket:'🚀',parachute:'🪂',runway:'🛬',spitfire:'🛩️',cockpit:'🧑‍✈️',
 tank:'🪖',ship:'🚢',tent:'⛺',map:'🗺️',flag:'🇦🇺',boots:'🥾',soldier:'🪖',helmet:'🪖',medal:'🎖️',submarine:'⚓',compass:'🧭',sailor:'⚓',
 car:'🚗',bus:'🚌',van:'🚐',taxi:'🚕',road:'🛣️',bike:'🚲',police:'🚓',motorbike:'🏍️',ambulance:'🚑',truck:'🚚',traffic:'🚦',engine:'⚙️',
 cow:'🐄',pig:'🐖',goat:'🐐',hen:'🐔',sheep:'🐑',hay:'🌾',tractor:'🚜',horse:'🐎',wheat:'🌾',harvester:'🚜',farmer:'🧑‍🌾',kelpie:'🐕',
 dog:'🐕',can:'🥫',axe:'🪓',rope:'🪢',fire:'🔥',torch:'🔦',battery:'🔋',toolbox:'🧰',robot:'🤖',radio:'📻',shelter:'🏕️',bunker:'🏚️',
 x_ute:'🛻',x_sportscar:'🏎️',x_monster:'🚙',x_racecar:'🏎️',x_fire:'🚒',x_jetski:'🌊',x_speedboat:'🚤',x_trawler:'🛥️',x_warship:'🚢',
 x_cessna:'🛩️',x_chinook:'🚁',x_f35:'✈️',x_bushmaster:'🚙',x_shepherd:'🐕‍🦺',
 s_emuwar:'🐦',s_wojtek:'🐻',s_simpson:'🫏',s_sam:'🐈',s_lyrebird:'🐦',s_cherami:'🕊️',s_stubby:'🐕',s_anzac:'🌺'};
