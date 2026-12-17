// Who is in the tavern and what they say. Edit freely: TavernScene reads it.
//
// Each person:
//   name, sprite (a texture key from people.js or tavernart.js), x, y (feet)
//   pose: 'stand', 'sit' (on a stool or bench: legs hidden), 'sitBack' (behind
//         a table, facing you), 'floor' (sitting on a rug), 'lie' (the cat)
//   face: 'left' | 'right' | 'up' (which way they look when nobody is near)
//   path: [[x, y], ...] for people who walk a round (the server, the barkeep)
//   chat: short lines that pop up over their head now and then
//   talks: what they say when you press SPACE next to them, one set per chat
//   prop: a small thing drawn in front of them ('lute', 'book', 'mug')
// The lines are for fun. None of them is a history fact to learn.

export const TAVERN_PEOPLE = [
  { id: 'bram', name: 'Bram the Barkeep', sprite: 'tav_keep', x: 410, y: 90, pose: 'stand', bar: true,
    path: [[372, 90], [410, 90], [450, 90], [410, 90]],
    chat: ['One Rift Fizz, coming up!', 'Mind the floor. The cat swept it.', 'Who ordered the cocoa? It is getting cold.', 'We close an hour ago. We never close.', 'Mugs! I need clean mugs!'],
    talks: [
      ['Welcome to the Lost Hour! The hour you lost? It ended up here. We kept it.'],
      ['Everyone who falls through a rift ends up thirsty. So I opened a tavern. Simple.'],
      ['The clock over the fire runs backwards. Drinks taste fresher that way. Probably.']
    ] },
  { id: 'pip', name: 'Pip', sprite: 'tav_server', x: 256, y: 120, pose: 'stand',
    path: [[256, 120], [256, 176], [296, 180], [296, 226], [256, 232], [216, 226], [216, 180], [256, 176]],
    chat: ['Coming through!', 'Hot cocoa for table two!', 'More bread for the long table!', 'I have walked a thousand miles tonight. All in this room.', 'Careful, the floor is slippery. That was me.'],
    talks: [
      ['Hi! I am Pip. I carry trays. Sometimes I carry them all the way to the right table.'],
      ['Tip: the bard plays faster when people dance. Try it. Press 2.'],
      ['If you want a drink, Bram at the bar has the menu. First one is on the house.']
    ] },
  { id: 'lyra', name: 'Lyra the Bard', sprite: 'tav_bard', x: 412, y: 250, pose: 'stand', face: 'left', prop: 'lute', bard: true,
    chat: ['~ la la laaa ~', 'Requests? I know three songs.', 'This one is about a traveler who fell out of the sky!', 'The drum is the tip jar. Please do not hit it.', '~ hey nonny nonny ~'],
    talks: [
      ['I am Lyra. I write a song about every era I fall into. Mostly about the food.'],
      ['My newest song rhymes "rift" with "gift". It is very moving. People cry. From laughing.'],
      ['Dance if you like the tune! Press 2 to dance. I play better with an audience.']
    ] },
  { id: 'ode', name: 'Archivist Ode', sprite: 'tav_reader', x: 34, y: 263, pose: 'sit', face: 'right', prop: 'book', quiet: true,
    chat: ['Shh.', 'Hmm. Fascinating.', 'Shh. Some of us are reading.', 'Turn the page... softly.'],
    talks: [
      ['Welcome to the quiet corner. That book on the stand is the Historical Codex.',
        'One day every era you finish will write its pages in it. For now most of the pages are blank. The Codex is still being written.'],
      ['Shh. Read, think, then speak. In that order.'],
      ['People ask why the Codex glows. I tell them it is excited to be read.']
    ] },
  { id: 'batu', name: 'Batu', sprite: 'mongol', x: 196, y: 148, pose: 'sit', face: 'right',
    chat: ['Your move.', 'Hah!', 'Do not touch my pieces.', 'Again!'],
    talks: [
      ['We have played this game since three eras ago. I am winning. Ask him. No, do not ask him.'],
      ['I rode a horse across half the world once. Now I sit very still and move tiny wooden pieces. Life.']
    ] },
  { id: 'duarte', name: 'Captain Duarte', sprite: 'portuguese', x: 232, y: 148, pose: 'sit', face: 'left',
    chat: ['I am thinking.', 'Strategy takes time!', 'Best of forty-seven?', 'Was that a legal move?'],
    talks: [
      ['I sailed through a storm, then a rift, then landed in a chair. Not the trip I planned.'],
      ['He says he is winning. He says that every game. He is usually right, which is annoying.']
    ] },
  { id: 'nami', name: 'Nami', sprite: 'fisher', x: 388, y: 123, pose: 'sit', face: 'up',
    chat: ['Bram, the usual.', 'Mint tea, extra mint.', 'I fell here. Well, I sailed here. Same thing.'],
    talks: [
      ['I used to fish in the open sea. The fish here float. Makes it easier. Weirder, but easier.'],
      ['Bram makes the best cocoa in any century. I have checked. Well, two centuries.']
    ] },
  { id: 'taro', name: 'Old Taro', sprite: 'farmer', x: 92, y: 126, pose: 'floor', face: 'up',
    chat: ['Ahh. Warm.', 'A good fire is half a dinner.', 'This fire never needs wood. I add wood anyway.', 'My knees say it will rain. It never rains here.'],
    talks: [
      ['Sit by the fire, young one. Your feet will thank you. Press 4 next to a seat to sit.'],
      ['I planted rice, then barley, then something the rift gave me. It glows. I do not eat it.']
    ] },
  { id: 'parisa', name: 'Parisa', sprite: 'pe_lady', x: 282, y: 148, pose: 'sit', face: 'right',
    chat: ['Did you see the sealed gate?', 'The Keeper lost the key again.', 'Three times now!', 'This tea is perfect.'],
    talks: [
      ['I came here to rest between eras. Everyone says that. Nobody leaves. It is too cozy.'],
      ['Try the Rift Fizz. It fizzes in two directions at once.']
    ] },
  { id: 'veer', name: 'Veer', sprite: 'rajput', x: 318, y: 148, pose: 'sit', face: 'left',
    chat: ['Still locked.', 'Twice, he said.', 'Pass the sugar?', 'This chair wobbles.'],
    talks: [
      ['I keep my sword on, just in case a boss walks in. One never has. Yet.'],
      ['The Knowledge Arena is open at last. Up the violet hall, by the torches. I brought my best fighting snacks.']
    ] },
  { id: 'emre', name: 'Emre', sprite: 'janissary', x: 172, y: 292, pose: 'sitBack',
    chat: ['Pass the bread?', 'So there I was, with a camel...', 'Is that stew? It is stew.'],
    talks: [
      ['Small booth, long stories. Squeeze in, there is room.'],
      ['Everyone here is from a different century. The arguments about soup are amazing.']
    ] },
  { id: 'leyla', name: 'Leyla', sprite: 'weaver', x: 188, y: 292, pose: 'sitBack',
    chat: ['Not the camel story.', 'Only if you stop telling that story.', 'I wove this tablecloth. Do not spill.'],
    talks: [
      ['I wove the rugs in here. The one by the fire took me a whole lost hour.'],
      ['If you spill on my tablecloth, you are learning to weave.']
    ] },
  { id: 'kofi', name: 'Kofi', sprite: 'porter', x: 172, y: 316, pose: 'sit', face: 'up',
    chat: ['Which story?', 'I like the camel story.', 'Is anyone eating that bread?'],
    talks: [
      ['I carried things on the trade roads for years. Now I carry bread from one side of this booth to the other.'],
      ['Ask Emre about the camel. Actually, please do not.']
    ] },
  { id: 'ren', name: 'Brother Ren', sprite: 'monk', x: 150, y: 86, pose: 'stand', face: 'up',
    chat: ['The stars move differently here.', 'A shooting star. Or a rift.', 'Peaceful.'],
    talks: [
      ['I like this window. Every night the sky outside is from a different century.'],
      ['Sit quietly for a while. Press 5 if you just want to stand and be.']
    ] },
  { id: 'dara', name: 'Dara', sprite: 'mason', x: 238, y: 206, pose: 'sit', face: 'right',
    chat: ['Almost done...', 'Do not sneeze.', 'A tower of sugar cubes. Seven floors.'],
    talks: [
      ['I build things. Right now it is a tower of sugar cubes. Please walk softly.'],
      ['If the tower falls, I am blaming the cat.']
    ] },
  { id: 'tock', name: 'Tock the cat', sprite: 'tav_cat_0', x: 110, y: 150, pose: 'lie', cat: true,
    chat: ['purr...', 'z z z'],
    talks: [
      ['Tock is asleep on the warm rug. One ear twitches when the bard hits a high note.'],
      ['Mrrp.', 'Tock opens one eye, decides you are fine, and goes back to sleep.']
    ] }
];

// Little back-and-forth chats. Each line: [person id, words]. One runs now and then.
export const TAVERN_CHATS = [
  [['batu', 'Your move.'], ['duarte', 'I am thinking.'], ['batu', 'You have been thinking since the last era.'], ['duarte', 'Strategy takes time!']],
  [['duarte', 'Ha! Got you.'], ['batu', 'That piece cannot move like that.'], ['duarte', 'It can now. New rules.'], ['batu', 'No.']],
  [['parisa', 'Did you see the sealed gate?'], ['veer', 'Still locked.'], ['parisa', 'The Keeper lost the key again.'], ['veer', 'Three times now.']],
  [['emre', 'So there I was, with a camel...'], ['leyla', 'Not the camel story.'], ['kofi', 'I like the camel story.'], ['leyla', 'Kofi, no.']],
  [['nami', 'Bram, the usual.'], ['bram', 'Mint tea, extra mint?'], ['nami', 'Extra extra mint.']],
  [['pip', 'Bram! Two cocoas!'], ['bram', 'Two cocoas!'], ['pip', 'Wait, three!'], ['bram', 'Three cocoas!']],
  [['taro', 'Brother Ren, come sit by the fire.'], ['ren', 'In a moment. I am watching a star.'], ['taro', 'It will still be there.'], ['ren', 'Here? Not always.']],
  [['lyra', 'Any requests?'], ['kofi', 'The camel song!'], ['leyla', 'There is a camel song?'], ['lyra', 'There is now.']],
  [['dara', 'Seven floors...'], ['pip', 'Coming through!'], ['dara', 'Walk softly!'], ['pip', 'Sorry!']]
];

// The menu at the bar. All of it is free, and none of it is alcohol.
export const TAVERN_DRINKS = [
  { id: 'cocoa', name: 'Hot Cocoa', col: '#8a5a3a', line: 'Extra marshmallows, because you look like you fell through a rift.' },
  { id: 'chai', name: 'Spiced Chai', col: '#c8946a', line: 'Cardamom, ginger and a pinch of cinnamon. Warms you right up.' },
  { id: 'mint', name: 'Mint Tea', col: '#9fcf6a', line: 'Fresh mint. Very fresh. It grew in here somehow.' },
  { id: 'fizz', name: 'Rift Fizz', col: '#c98aff', line: 'It fizzes in two directions at once. Do not ask me how.' },
  { id: 'apple', name: 'Warm Apple Juice', col: '#e8b84a', line: 'Apples, cinnamon, and a little bit of yesterday.' }
];
