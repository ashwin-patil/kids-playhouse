// The stories. All characters are our own.
// Page: [background, sprites, text, optional {id, go, pick:[[label, id], ...]}]
//   sprites: "name:outfit:mood@x,size" separated by spaces. x is 0-100 across the picture, size 1 is normal, a minus size faces left.
// ask: checks at the end. {q, o:[right, wrong, wrong]}  {find, p, s}: tap the sentence on page p that contains s.  {order:[...]}  {word, o}
window.WORLDS = [
  { id: 'ninja', t: 'Shadow Paws', d: 'Quiet ninjas, clever plans', c: '#4B3F8F' },
  { id: 'case', t: 'The Case Club', d: 'Clues, crumbs and mysteries', c: '#2C7A6B' },
  { id: 'cape', t: 'Rocket Street', d: 'Heroes in capes', c: '#D9432F' },
  { id: 'brick', t: 'Brick Town', d: 'Build it, break it, build it better', c: '#D98A12' },
  { id: 'pond', t: 'Quiet Places', d: 'Calm stories to think about', c: '#3B7EA6' }
];
window.STORIES = [
  { id: 'lantern', w: 'ninja', lv: 1, t: 'The Lantern on Owl Hill', cover: ['night', 'fox:ninja@30,1.3 lantern@72,1.3'], st: 'fox:ninja', pages: [
    ['night', 'fox:ninja@30 hill@75', 'Every night, the lantern on Owl Hill glowed gold. It helped travelers find their way home. But tonight the hill was dark. "Something is wrong," whispered Kiko. She tied on her black scarf.'],
    ['dojo', 'fox:ninja@22 rabbit:ninja@48 bear:ninja@76,1.15', 'Kiko was the fastest ninja in the Shadow Paws. Tam was the most careful. Odo was the strongest, and also the hungriest. The three friends slipped out of the gate without a sound. Well, almost. Odo\'s tummy rumbled.'],
    ['night', 'rabbit:ninja@24,.8 fox:ninja@42,.8 sign@66 bear:ninja@86,.9', 'At the foot of the hill, the path split in two. One way went over a wobbly bridge. The other went through a narrow cave. "We must choose together," said Tam.', { pick: [['Take the wobbly bridge', 'bridge'], ['Go through the narrow cave', 'cave']] }],
    ['river', 'bridge@50,1.5 rabbit:ninja@42,.7 fox:ninja@20,.7', 'The bridge creaked and swayed. Kiko wanted to dash across. "Wait," said Tam. He tapped each board with his stick before he stepped on it. One board cracked and fell into the dark river. Nobody was standing on it, thanks to Tam.', { id: 'bridge', go: 'top' }],
    ['cave', 'rabbit:ninja@52,.9 fox:ninja@26,.9 hole@76', 'It was pitch black inside the cave. Kiko wanted to run ahead. "Wait," said Tam. He held out a paw and felt along the wall. "There is a deep hole here," he said. They edged around it, one small step at a time.', { id: 'cave', go: 'top' }],
    ['night', 'fox:ninja@28 lantern:off@66,1.4 feather@48 feather@56', 'At the top, the lantern hung cold and still. The glass was not broken. There was plenty of oil. Then Kiko saw a tiny feather on the ground, and then another. The feathers led behind the lantern.', { id: 'top' }],
    ['night', 'owl::sad@50,.9 nest@74 lantern:off@24', 'A baby owl sat there, shivering. Her nest had blown down in the storm. "I put the light out," she said in a small voice. "It was so bright that I couldn\'t sleep. I\'m sorry."'],
    ['night', 'fox@24 owl:scarf@44,.8 bear:ninja@74,1.1 tree@90', 'Kiko had been ready for a battle. Now she untied her black scarf and wrapped it around the little owl. Odo lifted the nest back into the tree with one paw. Tam turned the lantern so it shone on the path and not on the nest.'],
    ['dawn', 'bear:ninja@70,1.1 fox:ninja@28 rabbit:ninja@48 lantern@88', 'The light glowed gold again. Far below, a traveler waved. "We didn\'t fight anybody," said Odo on the way home. "No," said Kiko. "But I think that was our best mission yet." Odo\'s tummy rumbled. "Second best," he said. "The best is breakfast."']
  ], words: { narrow: 'not wide, a tight squeeze', swayed: 'moved slowly from side to side', shivering: 'shaking because you are cold or scared', mission: 'an important job you set out to do' }, ask: [
    { q: 'Why was the lantern dark?', o: ['The baby owl put it out so she could sleep', 'The storm broke the glass', 'It ran out of oil'], p: 6 },
    { find: 'Tap the sentence that shows Kiko was kind.', p: 7, s: 'wrapped it around' },
    { order: ['The hill was dark', 'Kiko followed the feathers', 'Odo put the nest back'] },
    { q: 'How did the friends solve the problem?', o: ['They helped somebody', 'They won a fight', 'They bought a new lantern'], p: 8 }] },

  { id: 'bell', w: 'ninja', lv: 3, t: 'The Bell Test', cover: ['dojo', 'mouse:ninja@36,1.2 bell@70,1.4'], st: 'mouse:ninja', pages: [
    ['dojo', 'bell@50,1.3 fox:ninja@82', 'Once a year, the Shadow Paws held the Bell Test. A silver bell sat on a cushion in the middle of the hall. Anyone who could carry it outside without making it ring could join the team.'],
    ['forest', 'mouse@46 leaf@24 leaf@70 leaf@60', 'Nim the mouse had practiced for weeks. She could walk on dry leaves without a crunch. There was just one problem. When Nim was nervous, she sneezed.'],
    ['dojo', 'cat@28 bell@48,.7 frog@78', 'First went a cat. He was as smooth as water, but the bell went ting on the very last step. Next went a frog. She was so slow that the bell never rang. But she was only halfway when the sun went down, and she had to give up.'],
    ['room', 'mouse@34 window@70,1.3', '"Nim," called Kiko. "Your turn tomorrow." That night Nim couldn\'t sleep. She sat by the window and watched the snow come down. It covered the roofs and the road. How quiet the whole town was! Nim sat up very straight. She had an idea.'],
    ['dojo', 'mouse@40 bowl@60 bell@76', 'In the morning, Nim walked into the hall with a wooden bowl. She did not tiptoe. She did not hold her breath. She turned the bell upside down and packed it full of snow.'],
    ['dojo', 'mouse::sing@46,1.2 bell@66', 'Then her nose began to tickle. "Oh no," said Nim. "Ah... ah... CHOO!" The bell shook in her paws. Everybody froze. Not one sound came out of it.'],
    ['snow', 'bell@34 mouse@52 cat::sad@80', 'Nim carried the bell outside and set it on the wall. Some of the others grumbled. "That isn\'t fair," said the cat. "She didn\'t walk quietly at all."'],
    ['snow', 'fox:ninja@28 mouse:ninja@50 bell@74,1.2', 'Kiko smiled. "The test was to keep the bell quiet," she said. "I never told you how." In the warm sun, the snow began to melt. Drip, drip, drip. And then, very softly, the bell rang all by itself, as if it were saying welcome.']
  ], words: { nervous: 'worried about something that is coming', cushion: 'a soft pillow to sit on or put things on', tiptoe: 'to walk quietly on the front of your feet', grumbled: 'complained in a low, grumpy voice' }, ask: [
    { q: 'Why did Nim pack the bell with snow?', o: ['So it could not ring', 'To wash it', 'To make it heavier'], p: 4 },
    { find: 'What gave Nim her idea? Tap the sentence.', p: 3, s: 'How quiet the whole town' },
    { q: '"Everybody froze." What does froze mean here?', o: ['They stopped moving', 'They turned into ice', 'They felt chilly'], p: 5 },
    { order: ['Nim watched the snow', 'Nim sneezed', 'The snow melted'] }] },

  { id: 'sandwich', w: 'case', lv: 1, t: 'The Missing Sandwich', cover: ['library', 'frog:detective@36,1.3 plate@72,1.3'], st: 'frog:detective', pages: [
    ['library', 'frog:detective@32 otter:notes@62', 'Pickle the frog was a detective. He had a hat, a magnifying glass and a very good nose. Dot the otter wrote everything in her notebook. Their office was under the library stairs. On Monday morning, the door flew open.'],
    ['library', 'bear:glasses:sad@40,1.1 plate@74', '"My cheese sandwich is gone!" cried Mr. Bell, the librarian. "I left it on my desk by the window. I went to find a book about volcanoes. When I came back, there was nothing but a plate."'],
    ['library', 'frog:detective@28 otter:notes@50 crumbs@68 crumbs@80', 'Pickle looked at the plate. Dot looked at the floor. There were crumbs, and they made a line. "Write this down," said Pickle. "The thief is messy." The crumbs went two ways.', { pick: [['Follow the crumbs to the window', 'window'], ['Follow the crumbs to the reading corner', 'corner']] }],
    ['library', 'window@66,1.3 otter:notes@30 track@60 track@72', 'The window was open just a crack. It was far too narrow for a person. On the sill there were small muddy marks, each shaped like a little fork. Dot drew one in her notebook. "Not a cat," she said. "Cats have round paws."', { id: 'window', go: 'think' }],
    ['library', 'mouse@68 book@80 frog:detective@30', 'In the reading corner, somebody was giggling behind a book. "Was it you?" asked Pickle. The little mouse shook her head. "I was reading," she said. "But something flapped over me. It dropped a crumb on my head!"', { id: 'corner', go: 'think' }],
    ['library', 'frog:detective@50,1.3', 'Pickle shut his eyes and thought. A messy thief. A small thief. A thief who didn\'t need the door. "Dot," he said, "we have been looking down all this time. We should be looking up."', { id: 'think' }],
    ['shelf', 'pigeon@46,1.1 chick@64 chick@72 chick@80', 'High on the top shelf, between two fat dictionaries, sat a pigeon. She had made a nest out of old bookmarks. Three fluffy chicks were finishing the last of the cheese.'],
    ['library', 'bear:glasses@44,1.1 pigeon@78,.8', 'Mr. Bell opened his mouth to shout. Then he looked at the chicks. He closed it again. "Well," he said quietly, "I suppose this is a library. Everyone is welcome here."'],
    ['library', 'plate@36 plate@56 otter:notes@80', 'From then on, Mr. Bell made two sandwiches every day. One was for him. The other was for the top shelf. In her notebook, Dot wrote, "Case closed." Then she added, "Remember to look up."']
  ], words: { librarian: 'a person who looks after a library', crumbs: 'tiny bits of bread or cake', dictionaries: 'big books that tell you what words mean', suppose: 'to think something is probably true' }, ask: [
    { q: 'Who took the sandwich?', o: ['A pigeon, to feed her chicks', 'The little mouse', 'Mr. Bell forgot he ate it'], p: 6 },
    { find: 'Tap the sentence that shows Mr. Bell changed his mind.', p: 7, s: 'closed it again' },
    { q: 'Why did Pickle say they should look up?', o: ['The thief could fly', 'The lights were broken', 'The desk was on a high shelf'], p: 5 },
    { order: ['The sandwich was gone', 'The friends followed the crumbs', 'Mr. Bell made two sandwiches'] }] },

  { id: 'painter', w: 'case', lv: 2, t: 'The Secret Painter', cover: ['park', 'otter:notes@28,1.1 bench@66,1.4'], st: 'otter:notes', pages: [
    ['park', 'bench@38,1.2 gate@76', 'On Tuesday, the old bench in the park was green. On Wednesday, it was bright yellow. On Thursday, the rusty gate turned blue. Nobody had seen who did it. "A mystery painter!" said Dot. "Finally, a good one," said Pickle.'],
    ['park', 'cat:hat@66 broom@80 frog:detective@28', 'Everybody had a different idea. The baker blamed the school children. The children blamed the baker. Mrs. Crane, the park keeper, just swept her path. "Such nonsense," she said, and she hid her paws behind her back.'],
    ['night', 'bush@36,1.4 frog:detective@30,.8 otter:notes@46,.8', 'That evening, Pickle and Dot waited in a bush. It was cold and prickly. The clock struck nine, then ten. Dot yawned. Then they heard a soft squeak, squeak, squeak coming down the path.', { pick: [['Creep after the squeak', 'follow'], ['Stay hidden and watch', 'stay']] }],
    ['night', 'frog:detective@26 otter:notes@44 brush@72', 'They crept after the sound. It stopped. They stopped. Then Pickle stepped on a twig. Snap! Somebody gasped and hurried away into the dark. On the path lay a paintbrush, still wet, and one wheel had left a thin line in the mud.', { id: 'follow', go: 'shed' }],
    ['night', 'barrow@60,1.2 cat:hat@78 bush@20', 'They kept as still as two stones. An old wheelbarrow rolled past with one squeaky wheel. Whoever was pushing it wore a hat pulled down low. Red paint dripped from a brush and left spots along the path.', { id: 'stay', go: 'shed' }],
    ['park', 'fountain@24,1.1 frog:detective@52 barrow@78,1.1', 'In the morning, the fountain was red. Pickle didn\'t look at the fountain. He looked at the shed where Mrs. Crane kept her tools. Her wheelbarrow stood by the door. He gave it a little push. Squeak.', { id: 'shed' }],
    ['park', 'cat:hat:sad@60 otter:notes@30', '"It was you," said Dot. Mrs. Crane sighed. "When I was small, this park was full of color," she said. "Now people hurry through with their heads down. I wanted them to stop and look. But I felt silly, so I did it in secret."'],
    ['park', 'bench@34,1.2 mouse@28,.8 bear@44,1 gate@78', 'Pickle looked around. A girl was showing her grandpa the yellow bench. Two boys were racing to touch the blue gate. Nobody was hurrying. "They did stop," said Pickle. "They\'ve been stopping all week."'],
    ['park', 'cat:hat@46,1.1 brush@62 rabbit@22 bear@82', 'On Saturday, the whole town came with brushes. Mrs. Crane told everyone where to paint. Her paws were covered in purple, and this time she didn\'t hide them.']
  ], words: { rusty: 'covered in the orange crust that grows on old metal', nonsense: 'something silly that makes no sense', prickly: 'covered in sharp little points', gasped: 'took a quick breath because of a surprise', crept: 'moved slowly and quietly' }, ask: [
    { find: 'There was a clue near the start. Tap the sentence that hints who the painter is.', p: 1, s: 'hid her paws' },
    { q: 'Why did she hide her paws behind her back?', o: ['There was paint on them', 'They were cold', 'She was holding a present'], p: 1 },
    { q: 'Why did Mrs. Crane paint the park?', o: ['She wanted people to stop and look', 'The mayor told her to', 'She wanted to win a prize'], p: 6 },
    { order: ['The bench turned yellow', 'The friends waited in a bush', 'The whole town painted'] }] },

  { id: 'power', w: 'cape', lv: 1, t: 'The Hero With No Power', cover: ['street', 'cat:cape@44,1.4 bolt@78,1.2'], st: 'cat:cape', pages: [
    ['street', 'rabbit:cape@20 bear:cape@42,1.1 frog:cape@64 cat:cape@84', 'Everyone on Rocket Street had a superpower. Bolt could run faster than a bus. Mia could lift a piano. Gus could talk to pigeons. Juno the cat had a cape, but she had no power at all.'],
    ['room', 'cat:cape:sad@44,1.1 spoon@70', '"Maybe mine is hiding," said Juno. She tried to fly off the sofa. She tried to see through a door. She stared at a spoon until her eyes watered. The spoon did not bend.'],
    ['storm', 'rabbit:cape@30 bear:cape@62,1.1', 'On Friday, the big storm came. The wind howled, and every light on Rocket Street went out. The heroes rushed outside. "I\'ll save everybody!" shouted Bolt. "No, I will!" shouted Mia. They bumped into each other in the dark.'],
    ['storm', 'cat:cape@50,1.2', 'Juno stood still and listened. Under all the shouting, she heard a tiny sound. It was somebody crying. "Stop!" she said. "Please, everyone, stop and listen." It was so surprising that they did.'],
    ['storm', 'cat:cape@26 elevator@74,1.3 bear:cape@50,1.1', '"It\'s coming from the old elevator," said Juno. Little Pia was stuck inside. "Mia, can you pull the doors open? Bolt, can you fetch a flashlight? Gus, ask the pigeons to find her dad." They all looked at Juno. Then they all moved.'],
    ['street', 'mouse@46,.8 cat:cape@58,1.1', 'The doors groaned open. Pia ran straight into Juno\'s arms. "I was scared that nobody would hear me," she said. "I heard you," said Juno.'],
    ['street', 'rabbit:cape@22 bear:cape@44,1.1 cat:cape@66 frog:cape@86', 'When the lights came back, the heroes sat on the steps and ate soup. "I still don\'t have a power," said Juno. The others laughed. "Juno," said Mia, "none of us heard her. We were too busy being super."'],
    ['room', 'cat@36 window@70,1.2', 'That night, Juno wrote a list by her bed. Things I can do: Listen. Stay calm. Ask for help. She thought for a moment. Then she wrote the word POWERS at the top.']
  ], words: { howled: 'made a long, loud, sad sound', fetch: 'to go and get something', groaned: 'made a long, low, creaky sound', calm: 'quiet inside, not upset' }, ask: [
    { q: 'What was Juno really good at?', o: ['Listening and staying calm', 'Bending spoons', 'Running fast'], p: 7 },
    { find: 'Tap the sentence that tells you why the heroes didn\'t hear Pia.', p: 6, s: 'too busy being super' },
    { order: ['Juno stared at a spoon', 'The lights went out', 'Pia got out of the elevator'] },
    { q: 'Why did Juno write POWERS at the top of her list?', o: ['She saw that those things were powers too', 'She wanted to learn to fly', 'She was making a shopping list'], p: 7 }] },

  { id: 'drizzle', w: 'cape', lv: 3, t: 'Doctor Drizzle\'s Bad Day', cover: ['street', 'mouse:villain@42,1.4 cloud@72,1.3'], st: 'mouse:villain', pages: [
    ['street', 'mouse:villain@70 cloud@50 rabbit:cape@24', 'Doctor Drizzle had a cloud machine, and every Monday he made it rain on the parade. Every Monday, Bolt and Juno stopped him. It was a very neat arrangement. But this Monday, the sky was blue, and nobody came.'],
    ['street', 'rabbit:cape@30 cat:cape@54 flag@80', '"That\'s odd," said Bolt. "It\'s wonderful!" said the mayor. The parade went by with its drums and flags. Juno didn\'t clap. "He has never missed a Monday," she said. "Not even when he had a cold."'],
    ['tower', 'cat:cape@32 rabbit:cape@54 machine@80', 'They climbed the steep stairs to the doctor\'s tower. The door wasn\'t locked. Inside, the cloud machine was switched off. The whole tower was silent, except for a small sniffing sound.', { pick: [['Look at the pictures on the wall', 'wall'], ['Follow the sniffing sound', 'sniff']] }],
    ['tower', 'picture@30,1.2 picture@54,1.2 picture@78,1.2', 'The wall was covered with pictures. There were parades, lots of them, all drawn by hand. In every picture there was one small gray figure, standing far away behind the crowd.', { id: 'wall', go: 'floor' }],
    ['tower', 'cake:tilt@50,1.3 chair@22 chair@78', 'The sniffing came from the kitchen. A table was set for a party, with paper hats and a lopsided cake. There were six chairs. Every chair was empty.', { id: 'sniff', go: 'floor' }],
    ['tower', 'mouse:villain:sad@50,1.2', 'Doctor Drizzle sat on the floor with his umbrella. "Go away," he said. "I don\'t feel like being wicked today." His nose was red. "It\'s my birthday. I sent out invitations. Nobody came."', { id: 'floor' }],
    ['tower', 'mouse:villain:sad@28 cat:cape@54 rabbit:cape@78', '"We never got one," said Bolt. "How did you send them?" The doctor pointed out of the window. "I put them in a cloud," he said. "Clouds are very reliable." Juno looked at Bolt. Bolt looked at his boots. "I\'ll be right back," he said.'],
    ['tower', 'cake@50,1.4 bear@22 frog@78 rabbit:cape@66', 'Bolt could run faster than a bus. In four minutes, he had knocked on every door in town. In ten minutes, the stairs were full of people. The mayor brought a tuba. Somebody brought a much better cake.'],
    ['street', 'mouse:villain@40,1.1 cloud@66 letter@58 letter@74 flag@86', 'Just as the doctor blew out his candles, it began to rain. It rained soggy invitations all over town. "Please come," they said. "I don\'t really like being alone." The next Monday, Doctor Drizzle didn\'t rain on the parade. He was in it.']
  ], words: { arrangement: 'a plan that everybody is used to', steep: 'going up very sharply, like a hard hill', wicked: 'very bad or mean', reliable: 'always doing what it is supposed to do', soggy: 'very wet and soft' }, ask: [
    { q: 'Why did nobody come to the party?', o: ['The invitations were stuck in a cloud', 'Everyone was angry with him', 'They were all at school'], p: 6 },
    { find: 'Tap the sentence that tells you how the doctor truly felt.', p: 8, s: 'being alone' },
    { q: 'Were the clouds reliable?', o: ['No, the invitations came late and wet', 'Yes, they came on time', 'The story doesn\'t say'], p: 8 },
    { order: ['Nobody rained on the parade', 'Bolt knocked on every door', 'The doctor joined the parade'] }] },

  { id: 'bridge', w: 'brick', lv: 2, t: 'The Seventh Bridge', cover: ['brick', 'robot@34,1.3 blocks@72,1.4'], st: 'robot', pages: [
    ['brick', 'robot@44,1.2 blocks@76', 'In Brick Town, everything was made of blocks. The houses were blocks. The trees were blocks. Even Tock was made of blocks, and he was the best builder in town. At least, that\'s what he told everyone.'],
    ['brickriver', 'bridge:fancy@54,1.5 robot@18 bird@84,.8', 'One day, the mayor needed a bridge across the river. "Easy," said Tock. He built it tall and shiny, with towers and a golden flag. "Should we test it?" asked Wren, his helper. "No need," said Tock.'],
    ['brickriver', 'splash@54,1.4 duck@70 robot::sad@20', 'The first cart rolled onto the bridge. It wobbled. It tipped. Then the whole thing went CRASH into the river. The cart floated away with a very cross duck inside. Nobody said anything, which was worse.'],
    ['brick', 'door@34,1.3 bird@66', 'Tock went home and shut his door. "I\'m not a builder anymore," he said. Wren sat down outside. She didn\'t say "I told you so." She pushed a single block under the door. On it she had written, "What did we learn?"'],
    ['room', 'robot@44,1.2 pencil@72', 'Tock looked at the block for a long time. He thought about the towers. They were too heavy. He thought about the legs. They were too thin. He picked up a pencil.'],
    ['brickriver', 'bridge:half@56,1.4 bird@20 robot@36,.8', 'The second bridge fell down too, but only half of it. The third one leaned to the left. After each crash, Wren drew a picture and Tock made a list. The list grew longer. The crashes grew smaller.'],
    ['brickriver', 'bridge@54,1.5 duck@40 duck@54 duck@68', 'The seventh bridge was short and plain. It had thick legs and no flag. They tested it with one duck, then ten ducks, then a cart full of pumpkins. It didn\'t even creak.'],
    ['brick', 'robot@36,1.1 bird@62 flag@74', '"It isn\'t very fancy," said the mayor. "No," said Tock proudly. "It\'s much better than fancy." Then he gave the golden flag to Wren, because every good builder needs someone who asks, "Should we test it?"']
  ], words: { wobbled: 'moved from side to side, about to fall', cross: 'a little bit angry', plain: 'simple, with no decorations', creak: 'a squeaky sound that old wood makes', proudly: 'feeling very pleased with what you did' }, ask: [
    { q: 'Why did the first bridge fall?', o: ['It was too heavy on top and its legs were thin', 'A duck pushed it', 'It was made of ice'], p: 4 },
    { q: 'The duck was "very cross." What does cross mean here?', o: ['A bit angry', 'Shaped like an X', 'Going over a road'], p: 2 },
    { find: 'Tap the sentence that shows they were getting better at building.', p: 5, s: 'crashes grew smaller' },
    { q: 'Why did Tock give Wren the flag?', o: ['Her good question helped him', 'She asked for it', 'It was her birthday'], p: 7 }] },

  { id: 'piece', w: 'brick', lv: 2, t: 'The Piece That Didn\'t Fit', cover: ['brick', 'bird@36,1.3 odd@70,1.5'], st: 'bird', pages: [
    ['brick', 'bird@34 odd@56,1.2 robot@80', 'Wren found the block at the bottom of the box. It was orange, with a strange bend in the middle. "What is it for?" she asked. Tock turned it over. "Nothing," he said. "It doesn\'t fit anywhere."'],
    ['brick', 'bird@30 car@66,1.2', 'Wren kept the block in her pocket. She tried it on a house, but it stuck out like an elbow. She tried it on a car, and the car drove in circles. "Poor thing," said Wren. "There must be a place for you."'],
    ['bricknight', 'clock:off@60,1.5 bird@26', 'That night, the town clock stopped. Without the clock, the baker didn\'t wake up, the bus didn\'t come, and the school bell didn\'t ring. "Somebody go up and look!" called the mayor.', { pick: [['Climb the ladder outside', 'ladder'], ['Take the winding stairs inside', 'stairs']] }],
    ['bricknight', 'ladder@54,1.5 bird@54,.8', 'The ladder was slippery with rain. Wren held on tight and didn\'t look down. Through a little window, she saw the big wheels of the clock. They were as still as sleeping cows.', { id: 'ladder', go: 'gears' }],
    ['tower', 'bird@36 gears@72,1.3', 'The stairs went round and round until Wren was dizzy. There were one hundred and twelve of them. At the top, the big wheels of the clock were silent. A spider had already started a web between them.', { id: 'stairs', go: 'gears' }],
    ['tower', 'robot@30 gears@70,1.3', 'Tock shone his light inside. "I see the trouble," he said. "One piece has snapped." He held up the broken bits. "I have never seen a shape like it. It would take weeks to make another."', { id: 'gears' }],
    ['tower', 'bird@50,1.4', 'Wren looked at the broken bits. They were bent in the middle, like an elbow. Very slowly, she reached into her pocket.'],
    ['tower', 'gears:orange@60,1.5 bird@24', 'Click. The orange block slid into place as if it had been waiting. The wheels began to turn. Tick. Tock. Down in the street the bell rang out, and the baker ran past in his pajamas.'],
    ['brick', 'clock@66,1.5 bird@28 robot@44', '"I said it was for nothing," said Tock. "I was wrong." "You just hadn\'t met the right clock," said Wren to the little block. From the street you can still see it, one small orange piece, shining among the gray.']
  ], words: { strange: 'odd, not like the others', bend: 'a place where something is not straight', dizzy: 'feeling like the world is spinning', snapped: 'broke with a quick crack', silent: 'with no sound at all' }, ask: [
    { q: 'Why did Wren reach into her pocket?', o: ['She saw that the odd block was the same shape', 'Her wings were cold', 'She wanted a snack'], p: 6 },
    { find: 'Tap the sentence that tells you the shape of the broken piece.', p: 6, s: 'like an elbow' },
    { order: ['The block did not fit a house', 'The clock stopped', 'The baker ran in his pajamas'] },
    { q: 'What is this story telling us?', o: ['Everyone has a place where they fit', 'Clocks are easy to fix', 'Never keep things in your pocket'], p: 8 }] },

  { id: 'pond', w: 'pond', lv: 1, t: 'The Muddy Pond', cover: ['pond', 'tortoise@36,1.3 fish@72,1.2'], st: 'tortoise', pages: [
    ['pond', 'rabbit::sad@28 tortoise@68,1.1', 'Poppy came stamping down the path to the pond. Moss was there. Moss was a very old tortoise, and he was doing what he did most mornings, which was nothing much. "I\'m so mad," said Poppy, "that my ears are hot."'],
    ['pondmud', 'rabbit@40 stick@54 tortoise@80', '"Would you help me?" asked Moss. "I want to see the little silver fish." Poppy grabbed a stick and stirred the pond to find them. Round and round she went. The water turned as brown as gravy.'],
    ['pondmud', 'rabbit::sad@44 tortoise@78', '"Where did they go?" said Poppy. "They\'re still there," said Moss. "Can you make the water clear again?" Poppy pushed the mud down with her paws. That made it worse. She scooped at it. That was worse still.'],
    ['pond', 'rabbit@34 tortoise@60 leaf@80', '"What should I do?" asked Poppy. "I usually sit," said Moss. So Poppy sat. A leaf came down. A cloud went over. Somewhere a bird tried out three notes, and then a fourth.'],
    ['pond', 'rabbit@30 fish@56 fish@68 fish@80', 'After a while, Poppy looked down. The mud had sunk to the bottom, all on its own. The water was as clear as glass. Three silver fish slid past her toes.'],
    ['pond', 'rabbit@36,1.1 tortoise@66,1.1', '"I didn\'t do anything," said Poppy. "No," said Moss. "It\'s harder than it looks."'],
    ['pond', 'rabbit@40 kite:torn@74', 'Poppy watched the fish. "My brother broke my kite," she said at last. "I shouted at him. I think he was trying to fix it." She touched her ears. They weren\'t hot anymore.'],
    ['pond', 'rabbit@24 tortoise@70,1.1', '"Are you going?" asked Moss. "I need to see my brother," said Poppy. "But can I come and do nothing with you tomorrow?" "I\'ll save you a place," said Moss.']
  ], words: { stamping: 'walking with hard, heavy steps', stirred: 'mixed round and round', gravy: 'thick brown sauce for dinner', scooped: 'picked up with a spoon or a cupped paw' }, ask: [
    { q: 'How did the water get clear again?', o: ['They sat still and waited', 'Poppy scooped out the mud', 'The rain washed it'], p: 4 },
    { find: 'Tap the sentence that shows Poppy wasn\'t angry anymore.', p: 6, s: 'weren\'t hot anymore' },
    { q: 'What was the muddy water like?', o: ['Poppy\'s angry feelings', 'A bowl of soup', 'Moss\'s old shell'], p: 4 },
    { q: 'What will Poppy do next?', o: ['Make up with her brother', 'Buy a fishing net', 'Stir the pond again'], p: 7 }] },

  { id: 'plow', w: 'pond', lv: 2, t: 'Pip and the Big Snow', cover: ['snownight', 'plow@44,1.5 bear:mittens@80,.8'], st: 'plow', pages: [
    ['snow', 'plow@28,.9 bigplow@66,1.4', 'Pip was the smallest snowplow in the garage. The others had wide blades and deep voices. When the big snow came, they roared off to clear the highways. "You stay here, Pip," they said. "This is a job for big plows."'],
    ['snownight', 'plow@28 house@74,1.3', 'Pip looked out at the white world. The flakes fell without a sound. At the edge of town, one window was still lit. A little bear named Sam stood there in his coat, looking at the road.'],
    ['snownight', 'plow@32,1.1 bear:mittens@66,.8', 'Pip rolled over to him. "Can\'t you sleep?" he asked. "My mom is a nurse," said Sam. "She\'s walking home from the hospital, but Maple Lane is full of snow." Maple Lane was too narrow for the big plows. Nobody had thought of it.'],
    ['snownight', 'plow@44,1.1 bear:mittens@22,.8 light@62', '"I\'m not very strong," said Pip. "I\'m not very tall," said Sam. "But I have a flashlight." So they set off together. Pip pushed a little snow, backed up, and pushed a little more.'],
    ['snownight', 'plow@52,1.1 bear:mittens@30,.8', 'It was slow work. Sometimes Pip got stuck, and Sam dug him out with his mittens. Sometimes Sam got tired, and Pip let him ride. They didn\'t talk much. The snow did all the talking, and it only said hush.'],
    ['stars', 'plow@38 bear:mittens@60,.8', 'Halfway down the lane, they stopped to rest. The clouds had opened. "Look," said Sam. There were more stars than either of them could count. "I would have missed that," said Pip, "if I had been fast."'],
    ['snownight', 'bear:nurse@66,1.1 bear:mittens@48,.8 plow@22', 'Then a small light came bobbing toward them. "Sam?" called a voice. "Is that you?" Mom ran down the clean, narrow path between the walls of snow, and she didn\'t stop until she had hold of him.'],
    ['snow', 'plow@34,1.1 bigplow@74,1.3', 'In the morning, the big plows came home, tired and proud. "We cleared forty miles," they said. "What did you do, Pip?" Pip thought about the lane and the stars. "One street," he said happily.']
  ], words: { highways: 'big, wide roads between towns', flakes: 'small, light pieces of snow', mittens: 'warm gloves with no fingers', bobbing: 'moving gently up and down' }, ask: [
    { q: 'Why couldn\'t the big plows clear Maple Lane?', o: ['It was too narrow for them', 'They were scared of the dark', 'It had no snow'], p: 2 },
    { q: 'What was good about being slow?', o: ['They stopped and saw the stars', 'They stayed warm', 'They got more snow'], p: 5 },
    { find: 'Tap the sentence that shows Pip was happy with what he did.', p: 7, s: 'One street' },
    { order: ['The big plows drove off', 'Sam dug Pip out', 'Mom came down the path'] }] }
];

// Word builder: [start, ending or beginning, answer, meaning, two wrong pieces]
window.BUILDS = [
  ['kind', 'un-', 'unkind', 'not kind', ['re-', '-ful']], ['build', 're-', 'rebuild', 'to build again', ['un-', '-less']], ['fear', '-less', 'fearless', 'not scared at all', ['un-', '-er']], ['help', '-ful', 'helpful', 'full of help', ['re-', '-less']],
  ['lock', 'un-', 'unlock', 'to open a lock', ['-ful', '-less']], ['paint', '-er', 'painter', 'a person who paints', ['un-', '-less']], ['care', '-less', 'careless', 'without care', ['un-', 're-']], ['play', '-ful', 'playful', 'loving to play', ['un-', '-less']],
  ['read', 're-', 'reread', 'to read again', ['un-', '-ful']], ['quiet', '-ly', 'quietly', 'in a quiet way', ['un-', '-er']], ['brave', '-ly', 'bravely', 'in a brave way', ['re-', '-less']], ['happy', 'un-', 'unhappy', 'not happy', ['re-', '-less']],
  ['build', '-er', 'builder', 'a person who builds', ['un-', '-ful']], ['tie', 'un-', 'untie', 'to undo a knot', ['-ful', '-ly']], ['hope', '-ful', 'hopeful', 'full of hope', ['un-', 're-']], ['fill', 're-', 'refill', 'to fill again', ['un-', '-less']],
  ['slow', '-ly', 'slowly', 'in a slow way', ['un-', '-less']], ['fair', 'un-', 'unfair', 'not fair', ['re-', '-less']], ['sleep', '-less', 'sleepless', 'without sleep', ['un-', 're-']], ['thank', '-ful', 'thankful', 'full of thanks', ['re-', '-er']]
];

// One riddle a day: [question, answer]. Nobody sees the same one again until they have all been used.
window.RIDDLES = [
  ['What has hands but cannot clap?', 'A clock'], ['What gets wetter the more it dries?', 'A towel'], ['What has a neck but no head?', 'A bottle'], ['What has teeth but never bites?', 'A comb'],
  ['What goes up when the rain comes down?', 'An umbrella'], ['What has one eye but cannot see?', 'A needle'], ['What can you catch but never throw?', 'A cold'], ['What has lots of keys but opens no doors?', 'A piano'],
  ['What is full of holes but still holds water?', 'A sponge'], ['What has to be broken before you can use it?', 'An egg'], ['What gets bigger the more you take away?', 'A hole'], ['What belongs to you, but your friends use it more than you do?', 'Your name'],
  ['What has legs but does not walk?', 'A table'], ['What follows you all day and leaves when the light goes out?', 'Your shadow'], ['What runs all day but never gets tired?', 'A river'], ['What has pages and a spine but is not alive?', 'A book'],
  ['What goes up and down the hill but never moves?', 'The road'], ['What can fill a whole room but takes up no space?', 'Light'], ['What has a face, a bell and no mouth, and wakes you up?', 'An alarm clock'], ['What kind of coat is always put on wet?', 'A coat of paint'],
  ['What has four wheels and flies?', 'A garbage truck'], ['What starts with T, ends with T and has T in it?', 'A teapot'], ['What building has the most stories?', 'A library'], ['What comes down but never goes up?', 'Rain']
];
