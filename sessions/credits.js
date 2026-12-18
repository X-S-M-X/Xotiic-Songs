// Search credits for catalog entries without tags. Only the player's eligible
// tracks become results. A new release's explicit character list takes precedence.
(() => {
 'use strict';
 const credits = {
  'beyond-the-last-tomorrow':['Chloe Aubert','Tensura'],
  'beyond-the-last-tomorrow-remake':['Chloe Aubert','Tensura'],
  'silent-storm':['Rudeus Greyrat','Mushoku Tensei'],
  'tempest-garage':['Rimuru Tempest, Diablo, Testarossa, Carrera, Ultima','Tensura'],
  'misfit-crown':['Anos Voldigoad','The Misfit of Demon King Academy'],
  'earthquake':['Dagruel','Tensura','earthquake throne'],
  'sleeping-ruler':['Dino','Tensura'],
  'twilight-valentine':['Luminous Valentine','Tensura'],
  'platinum-fallen':['Leon Cromwell','Tensura'],
  'starborn-catastrophe':['Milim Nava','Tensura','starborne'],
  'red-fang-promise':['Eris Boreas Greyrat','Mushoku Tensei'],
  'crimson-axis':['Guy Crimson','Tensura'],
  'born-again':['Rudeus Greyrat, Arthur Leywin','Mushoku Tensei, The Beginning After the End'],
  'names-commands':['Light Yagami, Lelouch Lamperouge','Death Note, Code Geass'],
  'blade-beside-the-throne':['Diablo, Shin Reglia','Tensura, The Misfit of Demon King Academy'],
  'wrath-meets-tempest':['Meliodas, Rimuru Tempest','The Seven Deadly Sins, Tensura'],
  'blue-inferno-protocol':['Choi Jong-In, Dabi','Solo Leveling, My Hero Academia'],
  'tiny-fang-thunder':['Gobta, Kaido','Tensura, One Piece'],
  'last-light-of-mankind':['Granbell Rosso','Tensura'],
  'nothing-ends-today':['Rimuru Tempest, Ivarage','Tensura'],
  'across-two-thousand-years':['Chloe Aubert, Hinata Sakaguchi','Tensura'],
  'crimson-blades-of-hell':['Benimaru, Roronoa Zoro','Tensura, One Piece'],
  'the-cages-we-became':['Eren Yeager, Ken Kaneki','Attack on Titan, Tokyo Ghoul'],
  'cut-through-fate':['Ichigo Kurosaki, Asta','Bleach, Black Clover'],
  'who-owns-winter':['Tōshirō Hitsugaya, Kuzan','Bleach, One Piece'],
  'beyond-calculation':['Ciel','Tensura'],
  'legends-don-t-kneel':['Naruto Uzumaki, Sasuke Uchiha, Monkey D. Luffy, Roronoa Zoro','Naruto, One Piece'],
  'a-thousand-deaths':['Meliodas','The Seven Deadly Sins'],
  'no-hero-s-crown':['Makoto Misumi','Tsukimichi'],
  'a-future-we-erase':['Benimaru, Diablo','Tensura'],
  'no-crown-above-hell':['Rimuru Tempest, Diablo, Meliodas, Zeldris','Tensura, The Seven Deadly Sins'],
  'the-peak-knows-no-king':['Eftal, Lumiere Silvamillion Clover','From Overshadowed to Overpowered, Black Clover'],
  'bury-this-future':['Rudeus Greyrat, Oldeus','Mushoku Tensei'],
  'ashes-to-an-empire':['Benimaru','Tensura'],
  'read-the-field':['Vladilena Milizé, Esdeath','86, Akame ga Kill!'],
  'a-world-worth-protecting':['Rimuru Tempest','Tensura'],
  'colors-of-calamity':['Testarossa, Ultima, Carrera','Tensura','primordial'],
  'colors-of-crimson':['Rain, Misery','Tensura','primordial'],
  'the-hero-i-chose':['Bell Cranel','DanMachi'],
  'mercy-was-your-warning':['Shuna, Testarossa','Tensura'],
  'the-storm-remembers':['Veldora Tempest, Zegion','Tensura'],
  'steal-it-back':['Ban','The Seven Deadly Sins'],
  'defy-the-grave':['Shinei Nouzen, Suzaku Kururugi','86, Code Geass'],
  'the-names-i-carry':['Shinei Nouzen','86'],
  'defiance-is-my-prayer':['Tanya von Degurechaff','Saga of Tanya the Evil'],
  'black-wings-beyond-the-heavens':['Lufas Maphaahl','A Wild Last Boss Appeared!'],
  'onogami-english-cover':['Goku, Beerus','Dragon Ball','dragon ball super'],
  'even-if-i-forget-you':['Yuu Otosaka, Nao Tomori','Charlotte'],
  'the-heart-i-threw-away':['Gowther','The Seven Deadly Sins','nadja'],
  'when-heaven-learned-to-grieve':['Ultima, Carrera','Tensura','when heaven learned to grieve'],
  'the-sky-beneath-crimson':['Naito Mudano','Tougen Anki'],
  'all-alone-in-white':['Chat Blanc','Miraculous Ladybug'],
  'no-gods-inside-this-ring':['Magna Swing','Black Clover'],
  'the-face-behind-the-lies':['Chrysalis','Miraculous Ladybug'],
  'burn-beyond-the-end':['Natsu Dragneel','Fairy Tail'],
  'shine-beyond-the-end':['Lucy Heartfilia','Fairy Tail'],
  'freeze-beyond-the-end':['Gray Fullbuster','Fairy Tail'],
  'stand-beyond-the-end':['Erza Scarlet','Fairy Tail']
 };
 const nicknames = {
  'Chloe Aubert':'chronoa future chloe', 'Eris Boreas Greyrat':'eris greyrat',
  'Luminous Valentine':'luminous valentine ruminas luminus',
  'Sung Jinwoo':'sung jin woo jinwoo sung shadow monarch', 'Rimuru Tempest':'slime satoru mikami',
  'Tōshirō Hitsugaya':'toushirou hitsugaya', Kuzan:'aokiji', 'Guy Crimson':'rouge',
  'Ciel':'manas ciel raphael great sage', 'Dino':'deeno', 'Rain':'raine bleu', 'Misery':'mizari mizeri vert',
  'Arthur Leywin':'grey king grey', 'Light Yagami':'kira', 'Lelouch Lamperouge':'lelouch vi britannia zero',
  Dabi:'toya todoroki touya todoroki', 'Choi Jong-In':'choi jongin', Ivarage:'luvelge ivaraj',
  'Eren Yeager':'eren jaeger', 'Ken Kaneki':'kaneki ken', 'Vladilena Milizé':'lena bloody reina',
  'Shinei Nouzen':'shin nouzen undertaker', 'Lufas Maphaahl':'ruphas mafahl lufas maphaal',
  'Eftal':'ephtal', 'Yuu Otosaka':'yu otosaka', 'Chat Blanc':'cat blanc chat noir cat noir adrien agreste',
  Chrysalis:'lila rossi cerise bianca iris verdi aglae', 'Makoto Misumi':'raidou kuzunoha', Goku:'son goku kakarot saiyan',
  'Sōsuke Aizen':'sousuke aizen', 'All For One':'afo', 'Yami Sukehiro':'captain yami',
  'Natsu Dragneel':'salamander end', 'Lumiere Silvamillion Clover':'lemiel first wizard king'
 };
 const series = {
  Tensura:'that time i got reincarnated as a slime tensei shitara slime datta ken ten sura',
  'Mushoku Tensei':'jobless reincarnation', 'The Beginning After the End':'tbate',
  'My Hero Academia':'mha bnha boku no hero academia', 'Attack on Titan':'aot shingeki no kyojin',
  'The Seven Deadly Sins':'seven deadly sins 7ds sds nanatsu no taizai',
  'Dragon Ball':'dragon ball z dragon ball super dragonball dbz dbs', '86':'eighty six eightysix',
  'Miraculous Ladybug':'miraculous tales of ladybug and cat noir miraculous ladybug cat noir mlb',
  'Black Clover':'blackclover', Naruto:'naruto shippuden', Fate:'fate stay night fate zero fate grand order fgo',
  'One Piece':'onepiece', 'The Eminence in Shadow':'eminence in shadow kage no jitsuryokusha ni naritakute',
  'The Misfit of Demon King Academy':'maou gakuin no futekigousha misfit of demon king academy',
  'From Overshadowed to Overpowered':'second reincarnation of a talentless sage',
  'Saga of Tanya the Evil':'youjo senki', 'Fairy Tail':'fairytail fairy tail 100 years quest',
  DanMachi:'is it wrong to try to pick up girls in a dungeon', Tsukimichi:'moonlit fantasy',
  'Re:Zero':'rezero starting life in another world', Wistoria:'wand and sword',
  'A Wild Last Boss Appeared!':'yasei no last boss ga arawareta', 'Solo Leveling':'sololeveling'
 };
 // Append only. The order also defines saved character choices on this device.
 // Each tuple stores the display name, accent, sheet and tile within a 3x3 grid.
 const portraits = [
  ['Natsu Dragneel','ff7842',4,0], ['Lucy Heartfilia','ffdf77',4,1], ['Erza Scarlet','ff647b',4,2],
  ['Gray Fullbuster','69ceff',4,3], ['Bell Cranel','aacfff',4,4], ['Ban','fa7983',4,5],
  ['Anos Voldigoad','ff4566',4,6], ['Benimaru','ff895c',4,7], ['Beerus','cc85ff',4,8],
  ['Chat Blanc','99ddff',5,0], ['Chrysalis','df99ff',5,1], ['Choi Jong-In','ff8762',5,2],
  ['Eren Yeager','7ae5ba',5,7], ['Ken Kaneki','ff6378',5,8], ['Arthur Leywin','7ebaff',5,5]
 ];
 // Updated art must keep the original indices used by saved Home selections.
 const refreshed = [['Feldway',5,3],['Michael',5,4],['Dino',5,6]];
 globalThis.XotiicCredits = {credits,nicknames,series,portraits,refreshed};
})();
