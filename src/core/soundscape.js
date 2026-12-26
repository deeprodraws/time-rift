// What you hear where. This watches the game from outside: once a frame it
// looks at which scene is on, and picks the place's sound, the footsteps and
// the sounds of a cutscene shot. So scenes need no sound code for any of that.
//
// To change a place, edit its line below. The words are explained in
// ambience.js. After a bar comes what the ground is: grass dirt sand stone wood
// snow water soft metal. Without one, the map tile underfoot decides.

import { sfx } from './sfx.js';
import { ambience } from './ambience.js';
import { music } from './music.js';

// ---------- chapter areas ----------

const AREAS = {
  '1:shelter': 'wind.6 fire.7 crow.5 eagle.7', '1:cave': 'cave drip fire.5 | stone', '1:village': 'leaves songbird goat chop.6', '1:city': 'crowd.7 wind.3 goat.7 hammer.6 river.4',
  '2:zenj': 'sea gull leaves.6 crowd.5 creak.5', '2:hangzhou': 'crowd.8 river.5 windchime gong.4', '2:baghdad': 'crowd.8 river.4 coins.6 hammer.5', '2:sind': 'sea.5 crowd.6 goat.5 coins.5',
  '2:constantinople': 'sea.5 crowd.7 gull churchbell.6', '2:mali': 'wind.6 crowd.6 drum.4 goat.6',
  '3:steppe': 'wind neigh eagle gallop.4', '3:khwarazm': 'wind.6 fire.6 crowd.4 farGuns.4', '3:karakorum': 'wind.6 crowd.6 hammer neigh.7', '3:rus': 'gale.8 crow churchbell.5 | snow', '3:silk': 'wind.7 camel.4 windchime.5 crowd.3',
  '4:dadu': 'crowd.7 windchime gong.6', '4:fields': 'leaves chirp frog.7 cicadas.4', '4:country': 'wind.6 crow dog.6', '4:fort': 'leaves songbird chop.5 windchime.7', '4:river': 'rain river thunder.7 frog',
  '5:mocha': 'sea.6 crickets crowd.4 gull.4', '5:baghdad': 'crowd coins.7 river.4 hammer.5', '5:fields': 'leaves river.6 songbird goat.6', '5:scholars': 'leaves.6 crowd.3 songbird', '5:delhi': 'crowd.8 hammer.6 elephant.4 crow.4', '5:sea': 'sea gull creak.6 parrot.5',
  '6:london': 'crowd.8 churchbell hammer.6 dog.6', '6:england': 'leaves songbird churchbell.5 goat.6', '6:constantinople': 'sea.5 crowd.6 gull churchbell.6', '6:rus': 'leaves wind.5 crow churchbell.6', '6:france': 'leaves.8 songbird rooster.6 churchbell.5',
  '7:timbuktu': 'wind.5 crowd.7 goat.6 coins.5', '7:village': 'leaves songbird goat drum.4 rooster.5', '7:kilwa': 'sea gull crowd.5 creak.6', '7:zimbabwe': 'leaves wind.4 songbird chop.5',
  '8:tenoch': 'crowd.8 river.4 drum.4 parrot.5', '8:gardens': 'river.6 leaves chirp frog.6', '8:marsh': 'river.6 crickets frog', '8:tula': 'wind.7 crowd.4 hammer.5', '8:cuzco': 'wind.6 crowd.5 hammer.4 eagle.6', '8:road': 'wind eagle river.4',
  '9:genoa': 'sea.7 gull crowd.7 creak churchbell.5', '9:fleet': 'sea gull creak sail', '9:plague': 'wind.7 crow churchbell.8 fire.4', '9:florence': 'crowd.6 hammer.6 churchbell.6 songbird.6', '9:portugal': 'sea wind.5 gull sail.7', '9:hawaii': 'sea.8 crickets.8 leaves',
  '10:harbor': 'sea gull creak crowd.5 sail.6', '10:hispaniola': 'sea.6 leaves parrot songbird', '10:potosi': 'wind hammer pick.5 crowd.4', '10:mine': 'cave drip pick | stone', '10:macao': 'sea.7 crowd.7 gull gong.5 coins.6',
  '11:wittenberg': 'crowd.5 churchbell songbird.6 hammer.4', '11:florence': 'crowd.6 hammer.6 songbird churchbell.5', '11:england': 'wind.6 leaves churchbell.6 crow.6', '11:london': 'crowd.7 river.4 churchbell.6 dog.6', '11:france': 'leaves songbird river.5 crowd.3', '11:yorkshire': 'leaves wind.6 goat rooster.6 creak.5',
  '12:cuzco': 'wind.6 churchbell.7 crowd.5 eagle.5', '12:mexico': 'crowd.7 churchbell.6 hammer.6 parrot.4', '12:havana': 'sea.8 gull creak crowd.5', '12:spain': 'crowd.6 churchbell.7 hammer.5 coins.5', '12:brazil': 'leaves cicadas.6 chop.7 parrot.6',
  '13:kongo': 'leaves crowd.5 songbird drum.4', '13:benin': 'crowd.6 hammer leaves.6', '13:kumasi': 'leaves crowd.6 songbird drum.4', '13:elmina': 'sea wind.7 creak.7', '13:palmares': 'crickets leaves.7 owl.6',
  '14:moscow': 'crowd.6 churchbell crow wind.4', '14:steppe': 'wind eagle gallop.6 neigh.6', '14:village': 'wind.6 rooster.7 goat dog.6 chop.6', '14:petersburg': 'rain hammer creak.6 thunder.4', '14:court': 'leaves songbird crowd.3 windchime.4',
  '15:panipat': 'wind farGuns.6 elephant neigh', '15:istanbul': 'sea.4 crowd gull coins.6', '15:isfahan': 'crowd.7 leaves.7 songbird coins.6 river.3', '15:mughal': 'crickets crowd.4 owl.6 elephant.3', '15:constantinople': 'sea.5 crowd.7 gull', '15:chaldiran': 'wind farGuns.6 neigh crow.6',
  '15:agra': 'crowd.7 elephant.5 hammer.6 parrot.4', '15:taj': 'river.4 leaves songbird windchime.5',
  '16:calicut': 'sea.6 crowd gull coins.6 elephant.3', '16:malacca': 'sea.8 gull crowd.5 cicadas.5 creak', '16:beijing': 'leaves crowd.5 gong.6 windchime songbird.6', '16:nagasaki': 'sea.6 gull creak windchime.7 crowd.4',
  '17:paris': 'crowd drum.5 churchbell.6 crowdRoar.5', '17:mill': 'machines.7 river.5 steam', '17:berlin': 'crowd.6 hoof.7 churchbell.5 hammer.5', '17:london': 'crowd.7 hoof bicycle.4 churchbell.6 crowdRoar.3', '17:sydney': 'sea.5 crowd.5 gull parrot.4', '17:station': 'crowd.7 steam trainWhistle machines.3 | stone',
  '18:batavia': 'sea.6 cicadas.6 creak gull crowd.4', '18:plassey': 'wind.6 farGuns.7 elephant.6 thunder.4', '18:calcutta': 'crowd river.4 crow hoof.6', '18:delhi': 'wind.5 farGuns.6 crowd.4 crow', '18:natal': 'wind crickets.4 drum.5 eagle.6', '18:honolulu': 'sea leaves.7 songbird shipHorn.4',
  '19:hidalgo': 'crowd.6 churchbell wind.4 rooster.5', '19:andes': 'gale.6 eagle neigh.6', '19:mexico': 'crowd.5 wind.4 drum.4 churchbell.6', '19:buenosaires': 'sea.5 crowd.7 gull hoof shipHorn.5', '19:rio': 'crowd.6 leaves parrot sea.3', '19:panama': 'cicadas.6 machines.5 steam shipHorn thunder.4',
  '20:istanbul': 'sea.4 crowd.7 gull drum.4', '20:istanbul08': 'sea.4 crowd gull shipHorn.6 crowdRoar.4', '20:cairo': 'crowd.7 wind.4 goat.6 coins.6', '20:sudan': 'wind drum.5 farGuns.5 eagle.6', '20:canton': 'river.6 crowd.7 creak gong.6', '20:beijing': 'crowd.5 gong.6 windchime crow.6',
  '21:crimea': 'sea.5 wind.7 farGuns gull.5', '21:village': 'wind.5 leaves rooster goat chop.6', '21:petersburg': 'crowd.7 hoof churchbell.6 wind.5', '21:edo': 'sea leaves.6 gull shipHorn.5 windchime.6', '21:tokyo': 'crowd.8 steam.5 trainWhistle.6 hammer.5 bicycle.4',
  '22:sarajevo': 'crowd.8 churchbell.6 hoof songbird.4 | stone', '22:front': 'rain farGuns machinegun.6 wind.6 | dirt', '22:home': 'machines.6 crowd.4 hammer steam.6 | stone', '22:paris': 'crowd.7 camera.7 songbird.5 carHorn.4 | stone', '22:bombay': 'rain crowd.7 thunder.6 trainWhistle.4', '22:cairo': 'crowd wind.4 crowdRoar.5 hoof.5',
  '23:jazz': 'traffic crowd.6 carHorn | stone', '23:mexico': 'wind.6 crowd.5 trainWhistle.5 neigh.5', '23:russia': 'gale.5 crowd.6 crowdRoar.5 churchbell.4 | snow', '23:china': 'river.4 crowd.6 crowdRoar.4 windchime.6', '23:crash': 'traffic.6 crowd.6 wind.6 carHorn.4 | stone', '23:posters': 'crowd.7 march.5 drum.5 tuning.4 | stone',
  '24:london': 'fire.6 siren engines.4 farGuns.6 plane.6 | stone', '24:stalingrad': 'gale farGuns machinegun.5 | snow', '24:pacific': 'sea plane.7 gull farGuns.4 | metal', '24:yalta': 'sea.4 leaves songbird camera.4', '24:delhi': 'crowd crow bicycle.5 crowdRoar.4', '24:accra': 'crowd.8 leaves.5 drum.5 crowdRoar.4',
  '25:kerala': 'leaves cicadas.5 river.4 tuning.4 scooter.3', '25:halls': 'hall crowd.6 camera.6 | stone', '25:port': 'sea.6 machines.5 shipHorn gull | stone', '25:seattle': 'rain crowd crowdRoar.7 carHorn.4 siren.2 | stone', '25:rising': 'traffic machines.4 crowd.5 hammer.4 | stone', '25:sky': 'wind.5 leaves songbird plane.3',
  '26:ruins': 'wind hammer.6 crow plane.3 | dirt', '26:berlin': 'plane engines.4 wind.5 crowd.4 | stone', '26:boom': 'traffic.6 crowd.6 songbird.5 carHorn.5 tuning.4 | stone', '26:protest': 'crowd crowdRoar traffic.4 | stone', '26:wall': 'wind.8 dog.7 hammer.6 | stone', '26:moscow': 'wind.6 traffic.4 crowd.5 | stone',
  '27:plaza': 'traffic.5 crowd.7 songbird.5 churchbell.4 | stone', '27:coast': 'sea.4 leaves cicadas.5 parrot', '27:cuba': 'sea.4 crowd.7 cicadas.4 crowdRoar.5', '27:santiago': 'traffic.4 crowd.5 tuning.6 plane.4 | stone', '27:favela': 'crowd.7 dog scooter.4 drum.4 | stone',
  '28:delhi': 'crowd leaves.5 crow bicycle.5', '28:megacity': 'traffic carHorn crowd.7 scooter.4 hammer.5 | stone', '28:accra': 'crowd.7 leaves.6 drum.5 hammer.4', '28:cairo': 'crowd.7 wind.4 river.4 carHorn.5', '28:tehran': 'crowd crowdRoar traffic.4 | stone', '28:southafrica': 'wind.6 crowd.6 songbird crowdRoar.4',
  '29:tokyo': 'hammer.8 crowd.7 traffic.4 bicycle.6 | stone', '29:quemoy': 'sea wind.6 farGuns', '29:shipyard': 'sea.6 machines.5 hammer steam shipHorn.7 | stone', '29:commune': 'wind.6 leaves crowd.5 rooster.5 hammer.4', '29:beijing': 'crowd crowdRoar bicycle.6 drum.4 | stone', '29:vietnam': 'leaves cicadas.8 farGuns.7 frog.5 | dirt',
  '30:summit': 'crowd.7 traffic.4 camera | stone', '30:berlin': 'crowd crowdRoar hammer | stone', '30:moscow': 'crowd.7 wind.6 crowdRoar.5 | stone', '30:guatemala': 'crowd.6 leaves.5 churchbell.5 dog.6', '30:newyork': 'traffic crowd.5 carHorn siren.3 | stone',
};

// Rooms you walk into. World areas that are indoors use these too (`hall`).
const ROOMS = {
  home: 'hall.6 fire.5', shop: 'hall.5 crowd.3 coins.6', hall: 'hall crowd.2', temple: 'hall windchime.5', school: 'hall.6 crowd.2',
  workshop: 'fire.7 hammer.8 creak.5', guard: 'hall.7 fire.5 creak.5', store: 'hall.7 creak.7 drip.3',
};
const HALL = 'hall crowd.25 windchime.4 | soft';

// Rift Island and the unit islands.
const ISLANDS = {
  Hub: 'sea.7 wind.4 space.8 windchime', Unit1: 'sea.6 leaves songbird windchime.6 | grass', Unit2: 'sea gull leaves.6 creak.5 | grass', Unit3: 'sea.6 leaves songbird gong.4 | grass',
  Unit4: 'sea rain.8 gull creak.6 | grass', Unit5: 'sea.6 fire.5 drum.4 wind.5 | grass', Unit6: 'sea.5 machines.4 steam wind.4 | grass', Unit7: 'sea.5 wind.8 farGuns.4 crow.6 | grass',
  Unit8: 'sea.6 rain.8 tuning.5 wind.4 | grass', Unit9: 'sea.6 rain.8 traffic.3 plane.3 | grass', Unit9b: 'sea.6 wind.5 space.6 plane.3 | grass',
};

// ---------- cutscenes: [recipe, [[ms, sound], ...]] ----------

const CLOSE = [[900, 'riftpull']];   // a last shot where the rift shuts
const SHOTS = {
  'ch1/shelter': ['wind.7 leaves eagle'], 'ch1/fire': ['fire crickets.7 owl'], 'ch1/rift': ['rift wind', [[300, 'rift']]],
  'ch2/monsoon': ['sea wind.7 gull creak sail'], 'ch2/song': ['crowd.7 windchime gong.6'], 'ch2/city': ['crowd coins gull.4'], 'ch2/steppe': ['wind neigh gallop', [[700, 'gallop']]], 'ch2/stormrift': ['gale sea thunder rift.8', [[400, 'rift'], [2600, 'thunder']]], 'ch2/breaks': ['wind crow gallop.6', [[500, 'riftpull']]], 'ch2/sailOn': ['sea.8 gull sail'],
  'ch3/kuriltai': ['wind crowd.6 neigh', [[1200, 'crowdRoar']]], 'ch3/khwarazm': ['fire.7 wind.6 crow', [[600, 'gallop']]], 'ch3/riftroad': ['wind rift.8', [[300, 'rift']]],
  'ch4/yuan': ['wind.7 crowd.5 drum.5', [[500, 'gong']]], 'ch4/kamikaze': ['gale sea thunder creak', [[600, 'thunder']]], 'ch4/dadu': ['crowd.6 rift.6 windchime', [[1500, 'rift']]], 'ch4/grief': ['rain.6 wind.6 gong.6'], 'ch4/ming': ['crowd.6 windchime', [[500, 'gong'], [1800, 'crowdRoar']]], 'ch4/farewell': ['wind.6', CLOSE],
  'ch5/baghdad': ['crowd.7 river.4 songbird'], 'ch5/buyid': ['hall crowd.3', [[600, 'march'], [1200, 'march'], [1800, 'march']]], 'ch5/hulegu': ['wind neigh farGuns.4', [[500, 'gallop']]], 'ch5/riftport': ['sea.6 rift.7'], 'ch5/fall': ['fire wind.5 crow', [[700, 'crumble']]], 'ch5/afterward': ['sea.6 wind.4 gull'], 'ch5/closed5': ['sea.5', CLOSE],
  'ch6/sack': ['fire crowd.6 churchbell', [[500, 'crowdRoar']]], 'ch6/tribute': ['gale.6 neigh crow', [[600, 'gallop']]], 'ch6/parliament': ['hall crowd.7 rift.4'], 'ch6/war': ['wind.6 farGuns', [[700, 'cannon'], [2100, 'cannon']]], 'ch6/plague': ['wind.8 crow', [[600, 'churchbell']]], 'ch6/closed6': ['wind.5 songbird', CLOSE],
  'ch7/hajj': ['wind crowd.4 coins camel.5'], 'ch7/timbuktu': ['crowd.7 rift.4'], 'ch7/sundiata': ['wind.7 drum.7', [[500, 'gallop'], [2300, 'neigh']]], 'ch7/songhay': ['wind drum.6', [[1200, 'volley']]], 'ch7/closed7': ['fire.6 crickets', CLOSE],
  'ch8/lake': ['river.6 leaves', [[900, 'eagle']]], 'ch8/city': ['crowd river.4 drum.5', [[500, 'drum']]], 'ch8/quay': ['river.6 crowd.6', [[300, 'splash']]], 'ch8/still': ['wind.7 leaves'], 'ch8/isolation': ['crowd.4 river.4 wind.5', [[900, 'hoof'], [1500, 'hoof']]], 'ch8/closed8': ['wind.6', CLOSE],
  'ch9/compass': ['sea gale.5 creak thunder.5'], 'ch9/steppe': ['wind crow'], 'ch9/genoa': ['sea.6 gull creak rift.6', [[1600, 'rift']]], 'ch9/walls': ['farGuns wind.5 fire.5', [[600, 'cannon'], [2200, 'cannon']]], 'ch9/gama': ['sea wind.6 sail creak'], 'ch9/home': ['sea.6 gull.6', CLOSE],
  'ch10/quay': ['sea.8 gull creak crowd.5'], 'ch10/potosi': ['wind pick hammer rift.4'], 'ch10/galleons': ['sea wind.6 creak sail coins.6'], 'ch10/home': ['sea.6', CLOSE],
  'ch11/cotton': ['sea.7 creak gull'], 'ch11/wittenberg': ['crowd.4 churchbell', [[700, 'chop']]], 'ch11/war': ['fire farGuns drum.7', [[500, 'volley']]], 'ch11/westphalia': ['hall crowd.3 churchbell.7'], 'ch11/reason': ['hall fire.4'], 'ch11/home': ['leaves songbird', CLOSE],
  'ch12/sack': ['fire.8 crowd.5 wind.5', [[900, 'crumble']]], 'ch12/will': ['fire.5 hall wind.4', [[800, 'scroll']]], 'ch12/peoples': ['crowd.6 churchbell.7 leaves.6'], 'ch12/close': ['wind.6', CLOSE],
  'ch13/coast': ['sea wind.7 creak'], 'ch13/kongo': ['wind.5 sea.4 hall'], 'ch13/memory': ['sea.8 wind.6'], 'ch13/close': ['sea.7 wind.5', CLOSE],
  'ch14/city': ['gale.5 churchbell crow'], 'ch14/plain': ['wind gallop.7 neigh', [[500, 'gallop']]], 'ch14/hall': ['hall crowd.4 windchime.4'], 'ch14/rift': ['gale.5', CLOSE],
  'ch15/camp': ['fire.8 crickets.7 neigh crowd.4'], 'ch15/panipat': ['wind.7 elephant farGuns', [[600, 'elephant'], [2200, 'cannon']]], 'ch15/garden': ['river.6 leaves songbird'], 'ch15/rift': ['river.7 wind.5', CLOSE],
  'ch16/voyage': ['sea gale.6 creak sail', [[500, 'sail']]], 'ch16/deck': ['sea wind.5 creak gull sail'], 'ch16/market': ['crowd coins parrot.6'], 'ch16/rift': ['sea.8 rift gull.5', [[500, 'rift']]], 'ch16/harbor': ['sea.7 gull creak windchime.6'], 'ch16/seal': ['sea.8', CLOSE],
  'ch17/oldOrder': ['crowd drum', [[600, 'crowdRoar']]], 'ch17/steam': ['machines steam', [[400, 'steam'], [2600, 'trainWhistle']]], 'ch17/departure': ['crowd.7 steam trainWhistle', [[500, 'trainWhistle']]], 'ch17/lastTrain': ['wind.5 crickets.5', [[500, 'trainWhistle'], [2200, 'riftpull']]],
  'ch18/isandlwana': ['wind drum volley.5', [[600, 'drum'], [1100, 'drum'], [1900, 'volley']]], 'ch18/companies': ['sea.7 creak coins crowd.4'], 'ch18/plassey': ['wind.6 farGuns elephant', [[700, 'cannon']]], 'ch18/batavia': ['sea.8 cicadas.5 rift.6', [[1500, 'rift']]], 'ch18/order': ['sea.6 machines.5 shipHorn'], 'ch18/honolulu': ['sea leaves', [[600, 'shipHorn'], [1800, 'riftpull']]],
  'ch19/hill': ['rain wind.6 drum.6'], 'ch19/winds': ['wind.7 farGuns crowd.4', [[700, 'crowdRoar']]], 'ch19/dolores': ['crowd rift.6', [[400, 'churchbell'], [1700, 'churchbell']]], 'ch19/docks': ['sea.7 gull crowd.6 shipHorn'], 'ch19/canal': ['river.6 cicadas.6', [[500, 'shipHorn'], [1800, 'riftpull']]],
  'ch20/exam': ['hall crickets.4'], 'ch20/window': ['sea.4 wind.5 march.5', [[800, 'march'], [1300, 'march']]], 'ch20/pyramids': ['wind farGuns gallop.6', [[600, 'cannon'], [2000, 'volley']]], 'ch20/gate': ['crowd.5 rift.7 gull.5', [[600, 'rift']]], 'ch20/legacy': ['wind.6 crowd.4 gong.6'], 'ch20/garden': ['river.6 leaves windchime', CLOSE],
  'ch21/crimea': ['sea.5 farGuns wind.6', [[600, 'cannon'], [2300, 'cannon']]], 'ch21/edobay': ['sea steam gull.5', [[700, 'shipHorn']]], 'ch21/crossroads': ['wind.7 rift.8 farGuns.6', [[900, 'rift']]], 'ch21/war': ['sea.8 farGuns', [[700, 'cannon'], [2000, 'boom']]], 'ch21/docks': ['sea.7 gull', [[500, 'shipHorn'], [1800, 'riftpull']]],
  'ch22/sarajevo': ['crowd.6 songbird.4'], 'ch22/mobilize': ['march drum trainWhistle', [[500, 'march'], [1000, 'march'], [1500, 'march']]], 'ch22/trench': ['rain farGuns machinegun rift.4'], 'ch22/shaken': ['wind.8 crow churchbell.6'], 'ch22/nile': ['river.8 leaves.6', CLOSE],
  'ch23/boom': ['traffic.6 crowd.6 carHorn', []], 'ch23/revolution': ['gale.5 crowd', [[500, 'crowdRoar'], [2400, 'volley']]], 'ch23/ticker': ['crowd.7 rift.6', [[2500, 'rift']]], 'ch23/banners': ['crowd.6 march drum.7', [[500, 'crowdRoar']]], 'ch23/seal': ['wind.8 thunder.7', CLOSE],
  'ch24/march': ['march drum.8 crowd.6', [[400, 'march'], [900, 'march'], [1400, 'march']]], 'ch24/blitz': ['engines.8 siren farGuns fire.6', [[300, 'siren']]], 'ch24/tear': ['engines.6 rift siren.6', [[700, 'rift']]], 'ch24/ruins': ['wind crow'], 'ch24/flags': ['wind.5 crowd.6', [[700, 'crowdRoar'], [2600, 'riftpull']]],
  'ch25/orbit': ['space beep', [[600, 'beep']]], 'ch25/kerala': ['leaves cicadas.5 tuning', [[600, 'tuning']]], 'ch25/rift': ['static rift', [[300, 'tuning'], [900, 'rift']]], 'ch25/planet': ['space.8 traffic.4'], 'ch25/close': ['wind.5 crickets.6', CLOSE],
  'ch26/ruins': ['wind crow'], 'ch26/curtain': ['wind.8 dog.5', [[900, 'thunder']]], 'ch26/airlift': ['engines plane rift.5', [[300, 'plane']]], 'ch26/split': ['traffic.5 wind.5 tuning.6'], 'ch26/sputnik': ['space.7 crickets.6', [[500, 'beep'], [2400, 'riftpull']]],
  'ch27/radio': ['hall static', [[400, 'tuning']]], 'ch27/sierra': ['crickets fire.6 leaves owl.6'], 'ch27/mural': ['crowd.5 rift.7 songbird.5', [[600, 'rift']]], 'ch27/plaza': ['crowd.7 songbird traffic.3'], 'ch27/rift': ['crowd.3 leaves', CLOSE],
  'ch28/flags': ['wind.6 crowd', [[600, 'crowdRoar']]], 'ch28/city': ['traffic carHorn crowd.7'], 'ch28/rift': ['wind.5 rift crowd.4', [[600, 'rift']]], 'ch28/vote': ['crowd.6 songbird leaves.6'], 'ch28/seal': ['wind.6', CLOSE],
  'ch29/ruins': ['wind crow'], 'ch29/gate': ['crowd drum.5', [[400, 'crowdRoar'], [3000, 'crowdRoar']]], 'ch29/tear': ['traffic.5 rift hammer.5', [[600, 'rift']]], 'ch29/skyline': ['traffic.8 carHorn.6 shipHorn.5'], 'ch29/terraces': ['river.6 frog cicadas.6', CLOSE],
  'ch30/wall': ['crowd hammer', [[400, 'crowdRoar']]], 'ch30/map': ['space.8 static.6'], 'ch30/summit': ['hall crowd.7 rift.5 camera', [[1200, 'rift']]], 'ch30/signing': ['hall crowd.5 camera', [[700, 'scroll'], [2200, 'crowdRoar']]], 'ch30/rift': ['space wind.4 windchime', CLOSE],
};
// The older cutscenes, by the picture behind them.
const BACKDROPS = {
  court: 'hall crowd.3', estate: 'leaves songbird', battle: 'wind.6 farGuns fire.4', kamakura: 'leaves windchime', sea: 'sea gull creak', storm: 'gale sea thunder', city: 'crowd.8', plain: 'wind', garden: 'leaves river.5 songbird',
  walls: 'wind.6 farGuns', hall: 'hall crowd.3', camp: 'fire.7 crickets.7 neigh', shelter: 'wind.6 fire.6', steppe: 'wind neigh', china: 'crowd.6 gong.6', castle: 'wind.6 crow', harbor: 'sea.7 gull creak', ocean: 'sea wind.5 sail',
  seanight: 'sea wind.5 creak', savanna: 'wind.5 crickets.6', desert: 'wind', lake: 'river.6 leaves', aztec: 'crowd.6 drum.5', andes: 'gale.5 eagle', rift: 'rift space.6',
};

// ---------- which place is on ----------

const chapterOf = cfg => (/^ch(\d+)/.exec((cfg && cfg.chapter && cfg.chapter.id) || '') || [])[1];

// The scene that decides what is heard, and its line: 'recipe | ground'.
function lineFor(s) {
  const key = s.sys.settings.key;
  if (key === 'Interior') return s.room ? (ROOMS[s.room.room] || ROOMS.home) + ' | wood' : '';
  if (ISLANDS[key]) return ISLANDS[key];
  if (s.state && s.state.area && s.cfg && key !== 'Sail') {   // any chapter world
    const line = AREAS[chapterOf(s.cfg) + ':' + s.state.area];
    return line || (s.indoor ? HALL : 'leaves songbird wind.4');
  }
  switch (key) {
    case 'Tavern': return 'fire crowd.7 mug creak.5 | wood';
    case 'Menu': case 'Lobby': return 'sea.5 wind.3 space.6';
    case 'Sail': return 'sea wind.6 gull creak sail';
    case 'C4Field': return 'leaves frog crickets.5';
    case 'Battle': return 'rift.6';
    case 'Arena': return chapterOf(s.cfg) === '16' ? 'sea.8 creak.7 gull.4' : 'machines.6 steam';
    case 'Cutscene': {
      const shot = s.shots && s.shots[s.idx];
      return (shot && (shot.anim ? (SHOTS[shot.anim] || [''])[0] : BACKDROPS[shot.bg])) || '';
    }
    default: return '';
  }
}

// ---------- footsteps ----------

const TILES = { '.': 'grass', ',': 'dirt', ':': 'sand', _: 'stone', v: 'wood', r: 'water', '=': 'wood', z: 'sand', m: 'stone', f: 'stone', s: 'stone', a: 'soft', g: 'grass', d: 'grass' };
const STEP = { grass: 'stepGrass', dirt: 'stepDirt', sand: 'stepSand', stone: 'stepStone', wood: 'stepWood', snow: 'stepSnow', water: 'stepWater', soft: 'stepSoft', metal: 'stepMetal' };
const GAIT = { horse: ['hoof', 150], camel: ['pad', 240], rickshaw: ['wheel', 230], bicycle: ['wheel', 210], scooter: ['putt', 200] };
const STEP_MS = 260;      // two of the four walking frames

// In a snowy place the roads, floors and bridges are cleared.
const CLEARED = ['dirt', 'stone', 'wood', 'water'];

function groundUnder(s, ground) {
  if (ground === 'snow') { const tile = groundUnder(s, ''); return CLEARED.includes(tile) ? tile : 'snow'; }
  if (ground) return ground;
  const row = s.rows && s.rows[Math.floor((s.py - 3) / 16)];
  if (!row) return 'stone';
  // a person or a thing stands on the ground to its left
  for (let tx = Math.floor(s.px / 16); tx >= 0; tx--) if (TILES[row[tx]]) return TILES[row[tx]];
  return 'grass';
}

const feet = { scene: null, n: 0 };
function footsteps(s, ground) {
  const t = s.walkT || 0;
  if (!t || feet.scene !== s) { feet.scene = s; feet.n = -1; if (!t) return; }
  const tr = s.travelling;
  const ride = s.mounted ? GAIT.horse : tr && tr.riding ? GAIT[tr.kind] : null;
  const n = Math.floor(t / (ride ? ride[1] : STEP_MS));
  if (n === feet.n) return;
  feet.n = n;
  sfx.playAt(ride ? ride[0] : STEP[groundUnder(s, ground)] || 'stepDirt', ride ? 0.6 : 0.8);
}

// ---------- every frame ----------

let shot = null, cues = [], nextLook = 0, ground = '';
const HELD = ['siren', 'steam', 'tuning'];   // in a cutscene these last as long as their picture
let holding = [];
const letGo = () => { holding.forEach(h => h.stop()); holding = []; music.duck(1); };

function runCues(s, time) {
  const now = s && s.shots && !s.finished ? s.shots[s.idx] : null;
  if (now !== shot) {
    shot = now;
    letGo();
    const [recipe, all] = (now && now.anim && SHOTS[now.anim]) || [''], list = all || [];
    cues = list.map(([ms, name]) => ({ at: time + ms, name }));
    for (const w of recipe.split(' ')) {
      const name = w.split('.')[0];
      if (HELD.includes(name) && !list.some(c => c[1] === name)) cues.unshift({ at: time + 300, name });
    }
  }
  while (cues.length && time >= cues[0].at) {
    const { name } = cues.shift();
    if (!HELD.includes(name)) sfx.playAt(name, 0.75);
    else if (!holding.some(h => h.name === name)) {
      holding.push({ name, stop: sfx.hold(name, 0.75) });
      if (name === 'siren') music.duck(0.2);   // both wail on notes: together they clash
    }
  }
}

const OLD_GAMES = ['Archive', 'Descent'];   // the Knowledge Arena has its own sounds

export function installSoundscape(game) {
  sfx.inGame = () => !!window.__learn || game.scene.getScenes(true).some(s =>
    OLD_GAMES.includes(s.sys.settings.key) || !!s.mini || !!(s.overlay && s.overlay.isGame));

  game.events.on('step', time => {
    if (sfx.isMuted()) return;
    try {
      const on = game.scene.getScenes(true);
      const top = on[on.length - 1];
      if (!top) return;
      runCues(on.find(s => s.sys.settings.key === 'Cutscene'), time);
      const walker = on.find(s => s.walkT !== undefined && s.px !== undefined);
      if (walker) footsteps(walker, ground);
      if (time < nextLook) return;
      nextLook = time + 200;
      let line = '';
      for (let i = on.length - 1; i >= 0 && !line; i--) line = lineFor(on[i]);
      const [recipe, under] = line.split('|').map(x => x.trim());
      ground = under || '';
      const ac = sfx.audio();
      if (!ac || ac.state !== 'running') return;
      ambience.play(ac, recipe);
      ambience.duck(sfx.inGame() ? 0.35 : on.some(s => s.dialog && s.dialog.active) ? 0.7 : 1);
      ambience.tick((name, vol) => { if (!holding.some(h => h.name === name)) sfx.playAt(name, vol * 0.6); });
    } catch (e) { if (!installSoundscape.told) { installSoundscape.told = true; console.error('Soundscape:', e); } }
  });
  // Nobody is there: the wind and the crowds stop with the game.
  document.addEventListener('visibilitychange', () => { if (document.hidden) { ambience.stop(); letGo(); } });
  sfx.onChange(off => { if (off) letGo(); });
}

// For the checks and the sound board: every line there is.
export const PLACES = { AREAS, ROOMS, ISLANDS, SHOTS, BACKDROPS };
