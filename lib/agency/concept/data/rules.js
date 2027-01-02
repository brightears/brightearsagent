/*
  BRIGHT EARS MUSIC RULES
  Everything the tool "believes" about music is in this file. Numbers and links only; all wording is in texts.en.js.
  To see it as a readable page, open rules.html.

  ENERGY runs from 1 to 10:
    1-2  barely there        3-4  easy talking         5-6  shoulders move
    7    some people dance   8    a working floor      9-10 a full club
  TIMES are 24-hour. "25:00" would be 01:00 the next morning, but venues may simply write "01:00".
*/
(function (root) {
const T = (artist, title, energy, known, flag, year) => ({ artist, title, energy, known, flag: flag || "", year: year || 0 });
// known: 3 = nearly everyone knows it, 2 = many people do, 1 = a good discovery
// year:  release year, filled in for recent songs only
// flag:  "disco" = a disco song in a house version, only when the manager asks for disco
//        "adult" = kept away from families, "edm" = goes when "EDM and big drops" is ruled out

const RULES = {
  version: "2026-12-31",

  /* ---------- 1. STYLES ----------
     bpm: usual range.  energy: where the style works.  from: earliest clock time.  with: the only styles it may share a set with.  feel: tempo is loose, so no BPM is shown. */
  styles: {
    strings:    { bpm: [60, 110],  energy: [1, 3], feel: true, tracks: [
      T("Ludovico Einaudi", "Nuvole Bianche", 1, 3), T("Penguin Cafe Orchestra", "Perpetuum Mobile", 2, 2), T("Yann Tiersen", "Comptine d'un autre été, l'après-midi", 1, 3)] },
    jazz:       { bpm: [70, 140],  energy: [1, 4], feel: true, tracks: [
      T("Chet Baker", "I Fall in Love Too Easily", 1, 2), T("Bill Evans Trio", "Waltz for Debby", 2, 2), T("Ella Fitzgerald & Louis Armstrong", "Cheek to Cheek", 2, 3),
      T("Ahmad Jamal", "Poinciana", 2.5, 1), T("Grant Green", "Idle Moments", 1.5, 1), T("Kenny Burrell", "Chitlins con Carne", 3, 1), T("Gregory Porter", "Hey Laura", 3, 2),
      T("The Dave Brubeck Quartet", "Take Five", 3, 3), T("Nina Simone", "My Baby Just Cares for Me", 3.5, 3), T("Nat King Cole", "L-O-V-E", 3.5, 3)] },
    bossa:      { bpm: [70, 140],  energy: [1, 5], feel: true, tracks: [
      T("Antônio Carlos Jobim", "Wave", 1.5, 2), T("João Gilberto", "Chega de Saudade", 2, 1), T("Elis Regina & Tom Jobim", "Águas de Março", 2.5, 2), T("Bebel Gilberto", "Samba da Bênção", 3, 2),
      T("Astrud Gilberto", "Fly Me to the Moon", 2.5, 3), T("Marcos Valle", "Samba de Verão", 3.5, 1), T("Azymuth", "Partido Alto", 4.5, 1), T("Tania Maria", "Come With Me", 4.5, 2), T("Jorge Ben", "Taj Mahal", 5, 2), T("Sérgio Mendes", "Mas Que Nada", 5, 3)] },
    acoustic:   { bpm: [75, 115],  energy: [1, 4], feel: true, tracks: [
      T("Norah Jones", "Don't Know Why", 1.5, 3), T("Fleetwood Mac", "Landslide", 1.5, 3), T("José González", "Heartbeats", 2, 2), T("Bill Withers", "Ain't No Sunshine", 2.5, 3),
      T("Jack Johnson", "Better Together", 2.5, 3), T("Tracy Chapman", "Fast Car", 3, 3), T("Ben Harper", "Steal My Kisses", 4, 2)] },
    downtempo:  { bpm: [80, 105],  energy: [1, 4], tracks: [
      T("Quantic", "Time Is the Enemy", 3, 1), T("Tosca", "Chocolate Elvis", 3, 1), T("FKJ", "Ylang Ylang", 2, 2), T("Zero 7", "In the Waiting Line", 2, 2), T("Air", "La femme d'argent", 2, 2), T("Moby", "Porcelain", 2, 3), T("Morcheeba", "The Sea", 2.5, 2), T("Nightmares on Wax", "Les Nuits", 3, 1),
      T("Thievery Corporation", "Lebanese Blonde", 3.5, 2), T("Khruangbin", "White Gloves", 3, 2), T("Bonobo", "Kiara", 4, 1), T("Röyksopp", "Eple", 3.5, 2)] },
    neosoul:    { bpm: [75, 102],  energy: [2, 5], tracks: [
      T("Hiatus Kaiyote", "Nakamarra", 3, 1), T("Jordan Rakei", "Sorceress", 3.5, 1), T("Moonchild", "Cure", 3, 1), T("Sade", "Cherish the Day", 2.5, 2), T("Sade", "Smooth Operator", 4, 3), T("Leon Bridges", "Coming Home", 2.5, 2), T("Cleo Sol", "Know That You Are Loved", 2, 1), T("D'Angelo", "Lady", 3.5, 2),
      T("Lauryn Hill", "Ex-Factor", 3, 3), T("Corinne Bailey Rae", "Put Your Records On", 3.5, 3), T("Tom Misch", "It Runs Through Me", 4, 2), T("Jill Scott", "A Long Walk", 4, 2)] },
    soul:       { bpm: [85, 120],  energy: [2, 6], feel: true, tracks: [
      T("Darondo", "Didn't I", 2.5, 1), T("Ann Peebles", "I Can't Stand the Rain", 3.5, 2), T("Minnie Riperton", "Les Fleurs", 4, 1), T("Terry Callier", "Ordinary Joe", 4.5, 1), T("Shuggie Otis", "Strawberry Letter 23", 4.5, 1), T("Gil Scott-Heron", "Lady Day and John Coltrane", 5, 1),
      T("Bobby Caldwell", "What You Won't Do for Love", 4, 2), T("Stevie Wonder", "Isn't She Lovely", 5, 3), T("Al Green", "Let's Stay Together", 3, 3), T("The Isley Brothers", "For the Love of You", 3, 2), T("Aretha Franklin", "Day Dreaming", 3, 2), T("Marvin Gaye", "What's Going On", 3.5, 3),
      T("Bill Withers", "Lovely Day", 4, 3), T("The Staple Singers", "I'll Take You There", 4.5, 2), T("Etta James", "I Just Want to Make Love to You", 5, 3, "adult"), T("Curtis Mayfield", "Move On Up", 6, 2)] },
    balearic:   { bpm: [90, 118],  energy: [2, 5], tracks: [
      T("Art of Noise", "Moments in Love", 2, 2), T("José Padilla", "Adios Ayer", 2.5, 1), T("Penguin Cafe Orchestra", "Music for a Found Harmonium", 3, 1), T("The Beloved", "The Sun Rising", 3.5, 2),
      T("A Man Called Adam", "Estelle", 3.5, 1), T("Poolside", "Harvest Moon", 4, 2), T("Grace Jones", "La Vie en rose", 3.5, 3), T("Fleetwood Mac", "Dreams", 4, 3), T("Chris Rea", "Josephine", 4, 2)] },
    reggae:     { bpm: [70, 95],   energy: [2, 5], tracks: [
      T("Janet Kay", "Silly Games", 3, 2), T("Gregory Isaacs", "Night Nurse", 3, 2, "adult"), T("Bob Marley & The Wailers", "Is This Love", 3.5, 3), T("Chronixx", "Skankin' Sweet", 4, 1),
      T("Dawn Penn", "You Don't Love Me (No, No, No)", 4, 3), T("Sister Nancy", "Bam Bam", 4.5, 2), T("Toots & The Maytals", "54-46 Was My Number", 5, 2),
      T("Beres Hammond", "Rockaway", 3.5, 1), T("Alton Ellis", "I'm Still in Love with You", 3, 2), T("Althea & Donna", "Uptown Top Ranking", 4, 3), T("Third World", "Now That We Found Love", 4.5, 3)] },
    citypop:    { bpm: [85, 118],  energy: [2, 5.5], tracks: [
      T("Sunset Rollercoaster", "My Jinji", 2.5, 2), T("Yonlapa", "Let Me Go", 2.5, 2), T("Numcha", "Keep Cold", 3, 2), T("Phum Viphurit", "Lover Boy", 4, 3), T("Safeplanet", "ข้างกาย", 4, 2),
      T("Mariya Takeuchi", "Plastic Love", 4.5, 2), T("Miki Matsubara", "Mayonaka no Door (Stay With Me)", 4.5, 2), T("Tatsuro Yamashita", "Sparkle", 5, 1), T("The Paradise Bangkok Molam International Band", "Kwang Noi Chaolay", 5, 1)] },
    raregroove: { bpm: [95, 116],  energy: [3, 7], tracks: [
      T("Roy Ayers Ubiquity", "Everybody Loves the Sunshine", 3, 2), T("Loose Ends", "Hangin' on a String", 4.5, 2), T("Maze", "Joy and Pain", 4.5, 2), T("Leroy Hutson", "All Because of You", 5, 1),
      T("The Whispers", "And the Beat Goes On", 6, 3), T("Patrice Rushen", "Forget Me Nots", 6, 3), T("Evelyn \"Champagne\" King", "Love Come Down", 6, 2), T("Shalamar", "A Night to Remember", 6.5, 3), T("Cheryl Lynn", "Got to Be Real", 7, 3)] },
    latin:      { bpm: [90, 128],  energy: [3, 7.5], feel: true, tracks: [
      T("Buena Vista Social Club", "Chan Chan", 3, 3), T("Quantic", "Cumbia Sobre el Mar", 4.5, 1), T("Bomba Estéreo", "Soy Yo", 5.5, 2), T("Fruko y sus Tesos", "El Preso", 6.5, 1),
      T("Joe Cuba", "Bang Bang", 6.5, 2), T("Joe Arroyo", "La Rebelión", 7, 2), T("Celia Cruz", "La Vida Es Un Carnaval", 7, 3)] },
    organic:    { bpm: [110, 120], energy: [3, 6.5], from: "11:00", tracks: [
      T("Nicola Cruz", "Colibria", 3, 1), T("Nu", "Who Loves the Sun", 4, 2), T("Lee Burridge & Lost Desert", "Lingala", 5, 1), T("Satori", "Days Without You", 5, 1),
      T("Bedouin", "Set the Controls for the Heart of the Sun", 5, 1), T("Parra for Cuva", "Wicked Games", 5, 3), T("Nora En Pure", "Come With Me", 6, 2),
      T("Maribou State", "Otherside", 4, 2, "", 2024), T("Barry Can't Swim", "Kimbara", 4.5, 2, "", 2024), T("Bonobo", "ATK", 5.5, 2, "", 2022), T("Sébastien Léger", "Lava", 5.5, 1, "", 2021)] },
    deep:       { bpm: [114, 121], energy: [3.5, 6.5], from: "14:00", tracks: [
      T("St Germain", "Rose rouge", 5, 3), T("Larry Heard", "The Sun Can't Compare", 5, 1), T("Miguel Migs", "So Far", 5, 1), T("Lisa Shaw", "Always", 5, 1), T("Mr. Fingers", "Can You Feel It", 4.5, 2),
      T("Everything But The Girl", "Missing (Todd Terry Mix)", 6, 3), T("Blaze", "Lovelee Dae", 6, 1), T("Moodymann", "Shades of Jae", 6.5, 1),
      T("Bella Boo", "8ball", 5, 1, "", 2026), T("Ossie", "Motivation", 5.5, 1, "", 2026), T("Sofia Kourtesis", "Madres", 5.5, 2, "", 2023), T("Everything But The Girl", "Nothing Left to Lose", 6, 2, "", 2023)] },
    remixes:    { bpm: [117, 124], energy: [5, 7.5], from: "14:00", tracks: [
      T("Nina Simone", "Here Comes the Sun (François K. Remix)", 5, 3), T("Billie Holiday", "Speak Low (Bent Remix)", 5, 2), T("Nina Simone", "See-Line Woman (Masters At Work Remix)", 6.5, 2),
      T("Chic", "I Want Your Love (Dimitri From Paris Remix)", 6.5, 3, "disco"), T("Seal", "Crazy (Ananda Project Vocal Mix)", 6, 3), T("Everything But The Girl", "Wrong (Todd Terry Remix)", 6.5, 2),
      T("Womack & Womack", "Teardrops (Rules Remix)", 7, 3), T("Sister Sledge", "Lost in Music (Dimitri From Paris Remix)", 7.5, 3, "disco"), T("Moloko", "Sing It Back (Boris Musical Mix)", 7, 3), T("Storm Queen", "Look Right Through (MK Dub III)", 7, 2),
      T("Nina Simone", "Take Care of Business (Solomun Mix)", 6, 2, "", 2026), T("Jamiroquai", "Space Cowboy (Michael Gray's Good Vibe Zone)", 6.5, 3, "", 2024), T("Wamdue Project", "King of My Castle (Purple Disco Machine Remix)", 7, 3, "", 2023)] },
    nudisco:    { bpm: [108, 121], energy: [4.5, 7.5], from: "12:00", tracks: [
      T("Parcels", "Tieduprightnow", 5, 3), T("Breakbot", "Baby I'm Yours", 5.5, 2), T("Jessie Ware", "What's Your Pleasure?", 6, 2, "adult"), T("Crazy P", "Heartbreaker", 6, 1), T("Lindstrøm", "I Feel Space", 6, 1),
      T("Folamour", "Devoted to U", 6.5, 1), T("Todd Terje", "Inspector Norse", 7, 2), T("Purple Disco Machine", "Hypnotized", 7, 3), T("Jayda G", "Both of Us", 7.5, 2)] },
    indiedance: { bpm: [113, 124], energy: [5, 8.5], from: "15:00", tracks: [
      T("Satin Jackets", "You Make Me Feel Good", 5, 1), T("Roosevelt", "Fever", 5.5, 2), T("Moscoman", "Eyes Wide Strut", 6, 1), T("Classixx", "All You're Waiting For", 6.5, 2),
      T("RÜFÜS DU SOL", "You Were Right", 7, 3), T("Hot Chip", "Flutes", 7, 2), T("The Rapture", "How Deep Is Your Love?", 7.5, 2), T("Cut Copy", "Lights & Music", 8, 3),
      T("Róisín Murphy", "CooCool", 5.5, 2, "", 2024), T("Red Axes", "Sun My Sweet Sun", 6.5, 1, "", 2016), T("Fred again..", "adore u", 7, 3, "", 2023), T("Chloé Caillet", "Noise Keeper", 7, 1, "", 2026), T("Jamie xx", "Treat Each Other Right", 7.5, 2, "", 2024)] },
    rnb:        { bpm: [88, 106],  energy: [4.5, 8], from: "12:00", tracks: [
      T("Janet Jackson", "That's the Way Love Goes", 4.5, 3), T("Zhané", "Hey Mr. D.J.", 5.5, 2), T("Aaliyah", "Rock the Boat", 5, 3, "adult"), T("De La Soul", "Me Myself and I", 6, 2),
      T("A Tribe Called Quest", "Can I Kick It?", 6, 3), T("Soul II Soul", "Back to Life", 6, 3), T("TLC", "Creep", 6, 3, "adult"), T("Faith Evans", "Love Like This", 7, 2),
      T("Lauryn Hill", "Doo Wop (That Thing)", 7, 3), T("Mary J. Blige", "Family Affair", 7.5, 3)] },
    afrobeats:  { bpm: [98, 115],  energy: [4.5, 8], from: "12:00", tracks: [
      T("Fela Kuti", "Water No Get Enemy", 5, 2), T("Tems", "Love Me JeJe", 5, 2), T("Wizkid", "Essence", 5.5, 3), T("Burna Boy", "On the Low", 6, 2), T("Davido", "Fall", 6.5, 2),
      T("Rema", "Calm Down", 6.5, 3), T("Kabza De Small & DJ Maphorisa", "Abalele", 7, 1), T("Tyla", "Water", 7, 3, "adult"), T("Uncle Waffles", "Tanzania", 8, 1)] },
    disco:      { bpm: [108, 126], energy: [6, 8.5], from: "11:00", tracks: [
      T("Sister Sledge", "Thinking of You", 6, 3), T("Change", "The Glow of Love", 6, 1), T("Diana Ross", "Upside Down", 7, 3), T("Chic", "Good Times", 7, 3), T("Candi Staton", "Young Hearts Run Free", 7, 3),
      T("McFadden & Whitehead", "Ain't No Stoppin' Us Now", 7.5, 3), T("Chaka Khan", "I'm Every Woman", 8, 3), T("Donna Summer", "I Feel Love", 8.5, 3), T("Earth, Wind & Fire", "Boogie Wonderland", 8.5, 3)] },
    soulful:    { bpm: [119, 125], energy: [6, 8.5], from: "15:00", tracks: [
      T("Fish Go Deep", "The Cure & The Cause (Dennis Ferrer Remix)", 7, 2), T("Frankie Knuckles", "Tears", 6, 2), T("Masters At Work", "To Be in Love", 7, 1), T("Kings of Tomorrow", "Finally", 7.5, 3),
      T("Shakedown", "At Night", 7.5, 2), T("Dennis Ferrer", "Hey Hey", 8, 2), T("Barbara Tucker", "Beautiful People", 8, 2), T("Ultra Naté", "Free", 8.5, 3), T("Robin S", "Show Me Love", 8.5, 3),
      T("ANOTR", "Relax My Eyes", 7, 2, "", 2023), T("ANOTR", "Talk To You", 7.5, 2, "", 2026), T("Reboot", "My Haus", 7.5, 1, "", 2026), T("Honey Dijon", "Love Is a State of Mind", 8, 2, "", 2022)] },
    latinhouse: { bpm: [112, 126], energy: [6, 8.5], from: "14:00", tracks: [
      T("Sofi Tukker", "Drinkee", 6, 3), T("Elements of Life", "Into My Life (You Brought the Sunshine)", 7, 1), T("Nuyorican Soul", "Runaway", 7, 2), T("Bomba Estéreo", "To My Love (Tainy Remix)", 6.5, 3),
      T("Gypsymen", "Babarabatiri", 8, 1), T("Barbatuques", "Baianá", 8, 2), T("River Ocean", "Love & Happiness", 8, 1)] },
    afro:       { bpm: [118, 123], energy: [5.5, 9], from: "15:00", tracks: [
      T("Black Coffee", "You Need Me", 6, 2), T("Osunlade", "Envision", 6.5, 1), T("Black Coffee", "Superman", 6.5, 2), T("Caiiro", "The Akan", 7, 1), T("MoBlack", "Yamore", 7.5, 2),
      T("&ME", "The Rapture Pt. II", 8, 2), T("Adam Port", "Move", 8, 3), T("Zakes Bantwini", "Osama", 8, 2), T("Francis Mercier", "Premier Gaou", 8, 2)] },
    thaipop:    { bpm: [90, 130],  energy: [4.5, 8.5], from: "12:00", tracks: [
      T("Groove Riders", "หยุด", 5, 3), T("Polycat", "พบกันใหม่", 5, 3), T("T-Bone", "แรงดึงดูด", 6, 3), T("Palmy", "อยากร้องดังดัง", 7, 3), T("Jeff Satur", "Dum Dum", 6, 2), T("4EVE", "Vroom Vroom", 8, 2),
      T("Groove Riders", "Superstar", 6, 2), T("Polycat", "มันเป็นใคร", 5.5, 3), T("Tilly Birds", "Just Being Friendly", 6, 3), T("Phum Viphurit", "Hello, Anxiety", 6, 2)] },
    singalong:  { bpm: [104, 128], energy: [6, 9], from: "12:00", tracks: [
      T("Eurythmics", "Sweet Dreams (Are Made of This)", 6.5, 3), T("Prince", "Kiss", 7, 3), T("The Jackson 5", "I Want You Back", 6, 3), T("Stevie Wonder", "Superstition", 6.5, 3), T("George Michael", "Faith", 6.5, 3), T("Wham!", "Wake Me Up Before You Go-Go", 7.5, 3), T("Crystal Waters", "Gypsy Woman", 7.5, 3), T("Madonna", "Into the Groove", 7.5, 3), T("Deee-Lite", "Groove Is in the Heart", 8, 3),
      T("Earth, Wind & Fire", "September", 8, 3), T("CeCe Peniston", "Finally", 8.5, 3), T("ABBA", "Gimme! Gimme! Gimme! (A Man After Midnight)", 8.5, 3), T("Whitney Houston", "I Wanna Dance with Somebody (Who Loves Me)", 9, 3)] },
    funkyhouse: { bpm: [122, 127], energy: [7.5, 9.5], from: "16:00", tracks: [
      T("Spiller", "Groovejet (If This Ain't Love)", 7.5, 3), T("Modjo", "Lady (Hear Me Tonight)", 8, 3), T("Roger Sanchez", "Another Chance", 8, 3), T("Stardust", "Music Sounds Better with You", 8.5, 3),
      T("Purple Disco Machine", "Body Funk", 8.5, 2), T("Michael Gray", "The Weekend", 8.5, 2), T("The Shapeshifters", "Lola's Theme", 9, 3), T("Armand Van Helden", "You Don't Know Me", 9, 3)] },
    chart:      { bpm: [105, 128], energy: [6.5, 9.5], from: "15:00", tracks: [
      T("Daft Punk", "Get Lucky", 7, 3), T("Justin Timberlake", "Can't Stop the Feeling!", 7.5, 3), T("Dua Lipa", "Don't Start Now", 8, 3), T("Calvin Harris & Dua Lipa", "One Kiss", 8, 3),
      T("Kylie Minogue", "Padam Padam", 8.5, 3), T("Lady Gaga", "Just Dance", 8.5, 3), T("Rihanna", "We Found Love", 9, 3, "edm"), T("Avicii", "Levels", 9.5, 3, "edm")] },
    melodic:    { bpm: [116, 126], energy: [5.5, 8.5], from: "17:00", tracks: [
      T("Bob Moses", "Tearing Me Up", 6, 2), T("RÜFÜS DU SOL", "Innerbloom", 6.5, 3), T("Jan Blomqvist", "The Space in Between", 6.5, 1), T("Lane 8", "Road", 6.5, 1), T("Monolink", "Father Ocean (Ben Böhmer Remix)", 7, 2),
      T("WhoMadeWho", "Abu Simbel", 7.5, 1), T("The Blaze", "Territory", 7.5, 2), T("Bicep", "Glue", 8.5, 3),
      T("RÜFÜS DU SOL", "Break My Love", 7, 2, "", 2024), T("Chloé Caillet", "Change", 7, 1, "", 2026), T("Marten Lou", "Technicolor", 7.5, 1, "", 2026), T("Re.you", "Time", 7.5, 1, "", 2026), T("Röyksopp", "What Else Is There? (ARTBAT Remix)", 7.5, 3, "", 2021), T("Disclosure", "You & Me (Rivo Remix)", 8, 3, "", 2023)] },
    garage:     { bpm: [126, 134], energy: [7, 8.5], from: "20:00", tracks: [
      T("Tina Moore", "Never Gonna Let You Go", 7, 2), T("MJ Cole", "Sincere", 7, 2), T("Sweet Female Attitude", "Flowers", 7.5, 3), T("Artful Dodger", "Movin' Too Fast", 7.5, 2), T("Wookie", "Battle", 8, 1), T("Double 99", "RipGroove", 8.5, 2)] },
    techhouse:  { bpm: [124, 128], energy: [8, 9.5], from: "21:00", tracks: [
      T("Hot Since 82", "Buggin'", 8, 2), T("Claude VonStroke", "Who's Afraid of Detroit?", 8, 1), T("Mochakk", "Jealous", 8.5, 2), T("John Summit", "Deep End", 8.5, 2), T("Dom Dolla", "Take It", 9, 2),
      T("Patrick Topping", "Be Sharp Say Nowt", 9, 1), T("FISHER", "Losing It", 9.5, 3)] },
    techno:     { bpm: [128, 138], energy: [9, 10], from: "23:00", with: ["techhouse", "melodic"], tracks: [
      T("Inner City", "Good Life", 9, 2), T("Rhythim Is Rhythim", "Strings of Life", 9, 2), T("Joey Beltram", "Energy Flash", 9.5, 1), T("Laurent Garnier", "Crispy Bacon", 9.5, 1), T("Jeff Mills", "The Bells", 10, 2)] },
  },

  /* ---------- 2. PATHS ----------
     A path is how a DJ moves from calm to busy inside one sound. Read left to right as the energy goes up. */
  paths: {
    warmhouse:   [["balearic", 1, 3.7], ["organic", 3.7, 4.6], ["deep", 4.6, 5.9], ["remixes", 5.9, 7], ["soulful", 7, 8.6], ["techhouse", 8.6, 10]],
    organicafro: [["downtempo", 1, 3], ["organic", 3, 6.4], ["afro", 6.4, 10]],
    disco:       [["soul", 1, 3.7], ["raregroove", 3.7, 5.6], ["nudisco", 5.6, 7.1], ["disco", 7.1, 8.4], ["funkyhouse", 8.4, 10]],
    modernsoul:  [["downtempo", 1, 3], ["neosoul", 3, 4.6], ["raregroove", 4.6, 6.2], ["indiedance", 6.2, 7.4], ["soulful", 7.4, 10]],
    jazzsoul:    [["jazz", 1, 2.9], ["neosoul", 2.9, 3.9], ["soul", 3.9, 5.2], ["raregroove", 5.2, 7.2], ["soulful", 7.2, 10]],
    bossalatin:  [["bossa", 1, 4.9], ["latin", 4.9, 7], ["latinhouse", 7, 10]],
    rnb:         [["neosoul", 1, 4.7], ["rnb", 4.7, 7], ["afrobeats", 7, 8], ["garage", 8, 10]],
    popular:     [["acoustic", 1, 3.2], ["soul", 3.2, 5], ["raregroove", 5, 5.9], ["singalong", 5.9, 8.6], ["chart", 8.6, 10]],
    electronic:  [["downtempo", 1, 3.9], ["deep", 3.9, 5.5], ["indiedance", 5.5, 6.8], ["melodic", 6.8, 7.9], ["techhouse", 7.9, 9.2], ["techno", 9.2, 10]],
    island:      [["reggae", 1, 4.8], ["raregroove", 4.8, 6.8], ["afrobeats", 6.8, 8.2], ["latinhouse", 8.2, 10]],
    asian:       [["citypop", 1, 5.2], ["thaipop", 5.2, 7.2], ["singalong", 7.2, 10]],
  },

  /* Decided 28 December 2026: most venues do not want disco now; use the music of the venues we already play as the guideline (deep, soulful and melodic house, indie dance).
     Without a wish for the "asked" sound, "never" does not appear at all and "colour" is only ever the second sound. */
  onlyWhenAsked: { asked: ["disco"], never: ["disco", "funkyhouse"], colour: ["nudisco"] },

  /* Decided 28 December 2026: Afro house can stay, but not too much; balance the many kinds of house, follow current trends, stay unique instead of becoming a commercial club,
     and still give people something they recognise, in style. */
  balance: {
    house: ["organic", "deep", "indiedance", "remixes", "melodic", "soulful"],   // kinds that may take turns
    sameInARow: 2,                                       // after this many parts led by one kind of house, another takes over
    samePerEvening: 3,                                   // and no kind of house leads more parts than this in one evening, the closing half hour aside
    afroParts: { usual: 1, asked: 2 },                   // most parts of one evening with Afro house, and when the manager asks for it
    recentFrom: 2022,                                    // songs from this year on count as current
  },
  /* What is in fashion changes. Look at this every three months: sales charts, what our DJs play and what the venues say. */
  trends: { checked: "2026-12-28", next: "2027-03-31" },

  /* ---------- 3. VENUES ----------
     paths: our first, second and third choice when the manager has no preference.
     cap: the most energy this kind of place should ever reach.   avoid: styles we would not play there.
     moments: [name, starts at, lowest energy, highest energy, how far along the evening is (0 = early mood, 1 = late mood)]
     relative: the moments are placed as shares of the night instead of clock times.
     acts: what we would book on a busy, a building and a quiet day, in order of preference, with the usual hours. */
  venues: {
    // Decided 26 December 2026: a rooftop sunset starts with organic house, not with soul and disco.
    // It holds unless the manager bans house or asks only for sounds that are not in the "asked" list.
    rooftop: { opening: { moment: "sunset", style: "organic", asked: ["warmhouse", "organicafro", "disco", "electronic"], hold: true },   // hold: nothing clearly slower follows
      maxBpm: 125,   // Decided 26 December 2026. Styles that only start near or above it are left out.
      outdoor: true, cap: 8, cooldown: true, paths: ["warmhouse", "electronic", "organicafro"], avoid: ["techno", "strings"],
      moments: [["day", "06:00", 2, 4, 0], ["afternoon", "15:00", 3, 5.5, 0], ["sunset", "17:30", 4, 6.2, .22], ["dark", "19:00", 4.5, 7, .5], ["busy", "21:00", 5, 8, .9], ["late", "23:00", 5, 8, 1]],
      acts: { busy: [["dj"], "17:30", "close"], mid: [["djsax", "djperc", "dj"], "17:30", "21:30"], quiet: [["dj"], "18:00", "21:00"] }, midDays: ["thu", "sun"] },
    beach: { outdoor: true, cap: 8.5, cooldown: true, paths: ["organicafro", "warmhouse", "island"], avoid: ["techno", "strings", "jazz"],
      moments: [["morning", "06:00", 1.5, 3, 0], ["midday", "11:00", 2.5, 4.5, .15], ["afternoon", "14:30", 4, 7, .6], ["sunset", "17:00", 5, 8, .95], ["dark", "19:30", 4, 7, .7], ["late", "21:30", 5, 8.5, 1]],
      acts: { busy: [["dj"], "15:00", "close"], mid: [["djperc", "djsax", "dj"], "15:30", "20:00"], quiet: [["solo", "dj"], "16:30", "19:30"] }, midDays: ["sun", "fri"] },
    // Decided 28 December 2026: a busy afternoon at a hotel pool is light house, not funk and Latin. Keeping it until 19:00, instead of falling back in tempo at sunset, is our reading.
    // Midday, the evening and calm days keep reggae and bossa. A manager who asks only for other sounds gets those.
    pool: { opening: { moment: "afternoon", also: ["sunset"], style: "organic", second: "deep", from: 5, sound: "warmhouse", asked: ["organicafro", "warmhouse"] },
      outdoor: true, daytime: true, cap: 6, cooldown: false, paths: ["island", "bossalatin", "warmhouse"], avoid: ["techno", "techhouse", "melodic", "garage", "chart", "funkyhouse", "strings", "jazz"],
      moments: [["morning", "06:00", 1, 3, 0], ["midday", "11:00", 2, 4, .4], ["afternoon", "14:00", 3, 6, 1], ["sunset", "17:00", 3, 6, .8], ["dark", "19:00", 2.5, 5, .6]],
      acts: { busy: [["dj"], "13:00", "18:00"], mid: [["saxdj", "solo", "djperc"], "15:00", "18:00"], quiet: [["none"]] }, midDays: ["sun"] },
    // Decided 26 December 2026: the early evening in a lobby bar is led by modern soul, not classic jazz.
    // Live musicians keep to what they play, and a manager who asks for jazz or another sound gets it.
    lobby: { opening: { moment: "aperitif", style: "neosoul", asked: ["modernsoul"] },
      cap: 5, cooldown: true, paths: ["modernsoul", "jazzsoul", "bossalatin"], avoid: ["techno", "techhouse", "melodic", "garage", "chart", "singalong", "funkyhouse", "afro", "thaipop"],
      moments: [["morning", "05:00", 1, 2.5, 0], ["day", "11:00", 1.5, 3, .1], ["tea", "14:30", 2, 3, .2], ["aperitif", "17:30", 2.5, 4.5, .55], ["dinner", "20:00", 3, 5, 1], ["nightcap", "22:30", 2.5, 4.5, .85]],
      acts: { busy: [["saxdj", "trio", "dj"], "19:00", "22:30"], mid: [["trio", "solo"], "18:30", "21:30"], quiet: [["solo", "none"], "18:30", "20:30"] }, midDays: ["thu", "wed"] },
    // Decided 26 December 2026: after 23:00 a late cocktail bar is led by disco, not R&B.
    // On nights too calm for disco it is nu disco, and on very quiet ones the usual choice. A manager who asks only for other sounds gets those.
    cocktail: { opening: { moment: "turn", style: "disco", calmer: "nudisco", asked: ["disco"], onlyIfAsked: true },
      // Decided 26 and 27 December 2026: from R&B to disco (and since 28 December to house) with funk in between, not a clean break. The last half hour before 23:00 is funk and boogie.
      bridge: { before: "turn", from: ["rnb", "neosoul"], to: ["disco", "nudisco", "deep", "remixes", "soulful", "indiedance"], style: "raregroove", minutes: 30 },
      cap: 8, cooldown: true, paths: ["warmhouse", "rnb", "modernsoul"], avoid: ["techno", "strings", "acoustic"],
      moments: [["day", "11:00", 2, 4, 0], ["firstdrinks", "17:00", 2.5, 5, 0], ["aperitif", "19:00", 3, 5.5, .3], ["seated", "21:00", 4, 7, .7], ["turn", "23:00", 5, 8, 1], ["after", "25:30", 4.5, 8, .9]],
      acts: { busy: [["dj"], "21:00", "close"], mid: [["dj"], "20:30", "24:30"], quiet: [["none"]] }, midDays: ["thu", "wed"] },
    // Decided 28 December 2026: after dinner on a Saturday a wine bar plays classic soul, not deep house. Below energy 3 (very quiet nights) the usual choice stays.
    // A manager who asks only for other sounds gets those.
    wine: { opening: { moment: "afterdinner", style: "soul", from: 3, asked: ["jazzsoul"] },
      cap: 5.2, cooldown: true, paths: ["jazzsoul", "warmhouse", "bossalatin"], avoid: ["techno", "techhouse", "melodic", "garage", "chart", "singalong", "funkyhouse", "afro", "afrobeats", "thaipop", "latinhouse"],
      moments: [["lunch", "11:00", 1.5, 3, 0], ["aperitif", "16:30", 2, 4, .15], ["dinner", "19:00", 2.5, 4.5, .55], ["afterdinner", "21:30", 3, 5.2, 1]],
      acts: { busy: [["dj"], "19:30", "23:00"], mid: [["saxdj", "duo", "solo", "dj"], "19:00", "21:30"], quiet: [["none"]] }, midDays: ["thu", "wed"] },
    restaurant: { cap: 7, cooldown: true, paths: ["warmhouse", "modernsoul", "bossalatin"], avoid: ["techno", "techhouse", "garage", "strings"],
      moments: [["lunch", "11:00", 2, 3.5, 0], ["day", "14:30", 2, 4, 0], ["early", "17:00", 2.5, 4, .1], ["fullroom", "19:30", 3.5, 5.5, .5], ["afterdinner", "21:30", 4, 7, 1], ["late", "23:00", 4, 7, 1]],
      acts: { busy: [["dj"], "19:30", "close"], mid: [["saxdj", "djsax", "duo", "dj"], "19:00", "22:00"], quiet: [["none"]] }, midDays: ["thu", "sun"] },
    brunch: { daytime: true, cap: 7, cooldown: false, paths: ["popular", "bossalatin", "modernsoul"], avoid: ["techno", "techhouse", "melodic", "garage", "strings", "funkyhouse"],
      moments: [["coffee", "07:00", 1.5, 3.5, 0], ["tablesfull", "11:00", 3, 5.5, .3], ["secondbottle", "13:00", 3.5, 7, 1], ["dessert", "14:45", 3, 5.5, .5], ["dark", "18:00", 2.5, 5, .5]],
      acts: { busy: [["djsax", "djperc", "dj"], "12:00", "16:00"], mid: [["solo", "saxdj"], "11:30", "14:30"], quiet: [["none"]] }, midDays: ["sat", "fri"] },
    members: { cap: 8, cooldown: true, paths: ["jazzsoul", "warmhouse", "modernsoul"], avoid: ["techno", "chart", "strings"],
      moments: [["day", "07:00", 1, 3, 0], ["afterwork", "17:00", 2, 4.5, .1], ["dinner", "19:30", 2.5, 5, .35], ["clubroom", "22:00", 4, 8, .72], ["late", "24:00", 4, 8, 1]],
      acts: { busy: [["dj"], "21:00", "close"], mid: [["trio", "saxdj", "dj"], "20:00", "22:30"], quiet: [["none"]] }, midDays: ["thu", "wed"] },
    ballroom: { relative: true, cap: 9.3, cooldown: false, paths: ["popular", "rnb", "warmhouse"], avoid: ["techno", "techhouse", "melodic", "strings"],
      moments: [["doors", 0, 4.5, 7, .2], ["openfloor", .16, 6, 8.2, .7], ["fullfloor", .48, 6.5, 9.3, 1], ["lastsongs", "end-30", 6, 8.6, .95]],
      acts: { busy: [["djsax", "djperc", "dj"], "open", "close"], mid: [["dj"], "open", "close"], quiet: [["dj"], "open", "close"] }, midDays: [] },
    club: { relative: true, cap: 10, cooldown: false, paths: ["electronic", "warmhouse", "organicafro"], avoid: ["strings", "acoustic", "jazz"],
      moments: [["warmup", 0, 4, 6.5, .1], ["build", .28, 5.5, 8.2, .6], ["peak", .52, 7, 10, 1], ["closing", "end-60", 6, 9, .85]],
      acts: { busy: [["dj"], "open", "close"], mid: [["dj"], "open", "close"], quiet: [["dj"], "open", "close"] }, midDays: ["thu", "wed"] },
  },

  /* ---------- 4. MOODS and DANCING ---------- */
  moods: { calm: 2, easy: 4, lively: 6, dancing: 8, fullfloor: 9.5 },
  dancing: { no: 6, sometimes: 8.2, yes: 10 },          // highest energy for each answer
  limitEnergy: 3.5,                                      // highest energy after a sound limit
  familyEnergy: { before: "21:00", cap: 6 },             // while children are around
  daytimeEnergy: { before: "17:00", cap: 7 },            // nobody needs a peak-time set in daylight
  afterActCap: 4.5,                                      // once the DJ or band has finished, the room settles
  noActCap: 5,                                           // most energy on a night without a DJ or band
  noSleepyFloor: 3.5,                                    // lowest energy when "slow, sleepy music" is ruled out
  dayShift: { busy: 0, mid: -0.7, quiet: -1.5 },
  busiestLift: 0.4,                                      // the last busy night of the week goes a little further
  maxSetHours: 4.5,                                      // above this we split the night between DJs

  /* ---------- 5. GUESTS ---------- how much each group pulls towards a path when the manager has no preference */
  guests: {
    travellers: { warmhouse: .4, popular: .3 }, couples: { jazzsoul: .5, bossalatin: .4 }, business: { jazzsoul: .4, modernsoul: .4 },
    families: { popular: 1.2, island: .6, bossalatin: .4 }, afterwork: { warmhouse: .8, rnb: .5 }, party: { popular: .7, rnb: 1, organicafro: .4 },
    music: { modernsoul: .5, warmhouse: .4, organicafro: .7, electronic: .6 }, older: { jazzsoul: .9, modernsoul: .7, popular: .4 }, thai: { asian: 1.6, popular: .4 },
  },

  /* Thai guests hear at least one of these songs on every evening with a DJ, in a part of the night with the right energy and tempo (31 December 2026).
     Thai acts only: Japanese and Taiwanese city pop does not count. The number is the tempo Shazam or Deezer lists for the song (31 December 2026).
     within: how far the song may be from the tempo of that part.  energy: how far from its energy. */
  thaiSongs: { within: .08, energy: 1.6, bpm: {
    "Yonlapa": { "Let Me Go": 90 }, "Numcha": { "Keep Cold": 83 }, "Phum Viphurit": { "Lover Boy": 110, "Hello, Anxiety": 125 }, "Safeplanet": { "ข้างกาย": 101 },
    "The Paradise Bangkok Molam International Band": { "Kwang Noi Chaolay": 116 }, "Groove Riders": { "หยุด": 94, "Superstar": 115 }, "Polycat": { "พบกันใหม่": 89, "มันเป็นใคร": 100 }, "Tilly Birds": { "Just Being Friendly": 109 }, "T-Bone": { "แรงดึงดูด": 127 }, "Palmy": { "อยากร้องดังดัง": 123 },
    "Jeff Satur": { "Dum Dum": 90 }, "4EVE": { "Vroom Vroom": 148 } } },
  /* What the sentence about the guests promises. The tool says a sentence only when the plan keeps it (31 December 2026). */
  promises: {
    shout: { from: 6, styles: ["singalong", "chart", "disco", "funkyhouse", "rnb", "afrobeats", "thaipop", "raregroove", "latin", "soulful", "remixes", "deep"] },   // party: a very well-known song with a chorus, this lively or more, in the strongest part
    gradual: 2,                                          // couples: the biggest step in energy from one part to the next
    talk: { before: "19:00", energy: 5.6 },              // business: most energy while people still meet
    groove: { at: "17:30", from: 3, not: ["strings", "acoustic", "jazz"] },   // after work: what plays when they arrive
    covers: ["Harvest Moon", "La Vie en rose", "Wicked Games", "Heartbeats", "Set the Controls for the Heart of the Sun", "Yamore", "Premier Gaou"],   // over 45: not the original recording, and neither is a remix
  },

  /* ---------- 6. NEVER ---------- what goes when the manager ticks it */
  never: {
    hiphop:    { styles: ["rnb"], paths: ["rnb"] },
    chart:     { styles: ["chart"] },
    edm:       { styles: ["techhouse"], flags: ["edm"] },
    techno:    { styles: ["techno", "techhouse", "melodic"], paths: ["electronic"] },
    house:     { styles: ["organic", "deep", "remixes", "indiedance", "soulful", "funkyhouse", "afro", "melodic", "techhouse", "techno", "garage", "latinhouse"], paths: ["warmhouse", "organicafro", "electronic"] },
    afro:      { styles: ["afro", "afrobeats"] },
    latin:     { styles: ["latin", "latinhouse"] },
    jazz:      { styles: ["jazz"], acts: ["duo", "trio"] },
    thaipop:   { styles: ["thaipop"] },
    oldies:    { styles: ["singalong"] },
    slow:      { styles: ["strings"], sleepy: true },
    sax:       { acts: ["djsax", "saxdj"] },
  },

  /* ---------- 7. WHO PLAYS ---------- act types, and the paths they suit.  space: needs room for musicians */
  acts: {
    dj:     { kind: "dj",   needs: ["dj"] },
    djsax:  { kind: "live", needs: ["dj", "sax"],        paths: ["warmhouse", "disco", "organicafro", "popular", "island", "jazzsoul", "modernsoul", "rnb"] },
    djperc: { kind: "live", needs: ["dj", "percussion"], paths: ["organicafro", "bossalatin", "warmhouse", "island", "disco"] },
    saxdj:  { kind: "live", needs: ["saxdj"],            paths: ["jazzsoul", "modernsoul", "bossalatin", "disco", "warmhouse", "asian", "popular"] },
    solo:   { kind: "live", needs: ["guitar"],           paths: ["popular", "bossalatin", "island", "jazzsoul", "modernsoul", "organicafro", "disco", "warmhouse", "rnb"], styles: ["acoustic", "bossa"], maxEnergy: 5.5 },
    duo:    { kind: "live", needs: [],                   paths: ["jazzsoul", "modernsoul", "bossalatin", "rnb"], styles: ["jazz", "bossa"], maxEnergy: 5.5 },
    trio:   { kind: "live", needs: [], space: true,      paths: ["jazzsoul", "modernsoul", "bossalatin", "rnb"], styles: ["jazz", "soul"], maxEnergy: 6 },
    none:   { kind: "none", needs: [] },
  },

  /* For low-energy slots we lean to artists with these genres on their page, and away from artists whose first genre is in the second list. */
  calmSlot: { below: 4.8, bonus: .15, penalty: .3,
    likes: ["Chillout", "Lounge", "Lounge / downtempo", "Jazz", "Soul", "Soul & Motown", "Neo-Soul", "Bossa nova", "Balearic", "Organic House", "Funk", "Boogie & Funk", "Disco & funk"],
    notFirst: ["EDM", "Techno", "Open Format", "Pop & Dance"], notAtAll: ["Turntablism", "Trap", "Techno"] },

  /* ---------- 8. PUBLIC GENRE LABELS ---------- how the genres on brightears.io connect to the styles above (1 = the same thing) */
  genres: {
    "Deep House": { deep: 1, organic: .3 }, "House": { soulful: .6, funkyhouse: .6, deep: .5, remixes: .6 }, "Soulful House": { soulful: 1, remixes: .6 }, "Organic House": { organic: 1, balearic: .3 },
    "Afro House": { afro: 1, organic: .4 }, "Melodic Afro": { afro: .9, melodic: .5 }, "Tech House": { techhouse: 1 }, "Funky House": { funkyhouse: 1, soulful: .4 }, "Uplifting House": { funkyhouse: .9, soulful: .8, remixes: .5 },
    "Disco House": { funkyhouse: .9, nudisco: .6, remixes: .5 }, "Classic House": { soulful: .9, deep: .6 }, "House Remix": { remixes: 1 }, "Bass House": { techhouse: .7 }, "Progressive": { melodic: .9 },
    "Nu Disco": { nudisco: 1, indiedance: .5, disco: .4 }, "Disco": { disco: 1, nudisco: .6 }, "Indie Dance": { indiedance: 1, melodic: .5, nudisco: .4 }, "Funk": { raregroove: 1, disco: .4 }, "Boogie & Funk": { raregroove: 1, disco: .5 }, "Disco & funk": { disco: .9, raregroove: .9 },
    "Funky": { raregroove: .7, funkyhouse: .6 }, "Groovy": { raregroove: .5, nudisco: .5 }, "Arabic Disco": { nudisco: .5, disco: .3 }, "Edits": { disco: .4, remixes: .4 }, "Balearic": { balearic: 1, organic: .3 },
    "Chillout": { downtempo: 1, balearic: .8 }, "Lounge": { downtempo: 1, neosoul: .3 }, "Lounge / downtempo": { downtempo: 1, balearic: .6 }, "Electronica": { downtempo: .5, melodic: .5 },
    "R&B": { rnb: 1, neosoul: .8 }, "Hip-Hop": { rnb: 1 }, "Hip-hop & R&B": { rnb: 1, neosoul: .6 }, "Neo-Soul": { neosoul: 1, soul: .5 }, "Soul": { soul: 1, neosoul: .8, raregroove: .4 }, "Soul & Motown": { soul: 1, raregroove: .4, neosoul: .5 },
    "Afrobeats": { afrobeats: 1 }, "Turntablism": { rnb: .5 }, "Trap": { rnb: .3 }, "Dubstep": { garage: .3 }, "UK Garage": { garage: 1 }, "Techno": { techno: 1 }, "Electro": { melodic: .4, techhouse: .4 }, "Melodic Techno": { melodic: .8, techno: .7 }, "Future Rave": { chart: .3, techno: .3 },
    "Latin": { latin: 1, latinhouse: .7 }, "Latino": { latinhouse: .8, latin: .6 }, "Salsa": { latin: 1 }, "Afro-Latin": { latin: .8, latinhouse: .9, afro: .3 }, "Tropical": { latinhouse: .5, reggae: .4, balearic: .3 }, "Reggaeton": { latinhouse: .5 },
    "World Music": { latin: .4, reggae: .3 }, "World Fusion": { latin: .4, organic: .3 }, "Global Grooves": { organic: .4, latin: .5, afro: .4 }, "Reggae": { reggae: 1 },
    "Open Format": { singalong: .8, chart: .7, rnb: .3 }, "Top 40": { chart: 1 }, "EDM": { chart: .6 }, "Commercial": { chart: .8, singalong: .7, remixes: .3 }, "Pop": { chart: .8, singalong: .7 }, "Pop & Dance": { chart: .9, singalong: .8 },
    "80s": { singalong: 1 }, "90s": { singalong: .9, rnb: .4 }, "2000s": { singalong: .7 }, "Thai": { thaipop: .9, citypop: .3 }, "Thai Pop": { thaipop: 1, citypop: .3 }, "Thai pop": { thaipop: 1, citypop: .3 }, "Thai Remixes": { thaipop: .8, citypop: .4 }, "K-Pop": { chart: .4 },
    "Indie": { citypop: .4 }, "Jazz": { jazz: 1 }, "Bossa nova": { bossa: 1 }, "Acoustic pop": { acoustic: 1 }, "Classical": { strings: 1 },
  },
  // Full artist names as the page shows them, for songs with a guest or a partner (checked in Apple's catalogue, 1 January 2027).
  // The songs above keep the first name only, because nobody may be heard twice in an evening.
  credits: {
    "Zero 7 | In the Waiting Line": "Zero 7 & Sophie Barker", "Tom Misch | It Runs Through Me": "Tom Misch feat. De La Soul", "Maze | Joy and Pain": "Maze feat. Frankie Beverly",
    "Quantic | Cumbia Sobre el Mar": "Quantic & Flowering Inferno", "Lee Burridge & Lost Desert | Lingala": "Lee Burridge, Lost Desert & Junior", "Satori | Days Without You": "Satori feat. Miou Amadée",
    "Parra for Cuva | Wicked Games": "Parra for Cuva feat. Anna Naklab", "Maribou State | Otherside": "Maribou State & Holly Walker", "Larry Heard | The Sun Can't Compare": "Larry Heard & Mr. White",
    "Ossie | Motivation": "Ossie & Miraa May", "Breakbot | Baby I'm Yours": "Breakbot feat. Irfane", "Purple Disco Machine | Hypnotized": "Purple Disco Machine & Sophie and the Giants",
    "Moscoman | Eyes Wide Strut": "Moscoman feat. WOOZE", "Classixx | All You're Waiting For": "Classixx feat. Nancy Whang", "Fred again.. | adore u": "Fred again.. & Obongjayar",
    "Chloé Caillet | Noise Keeper": "Chloé Caillet & D Stone", "Soul II Soul | Back to Life": "Soul II Soul feat. Caron Wheeler", "Wizkid | Essence": "Wizkid feat. Tems",
    "Kabza De Small & DJ Maphorisa | Abalele": "Kabza De Small, DJ Maphorisa & Ami Faku", "Uncle Waffles | Tanzania": "Uncle Waffles & Tony Duardo feat. Sino Msolo & BoiBizza", "Change | The Glow of Love": "Change feat. Luther Vandross",
    "Fish Go Deep | The Cure & The Cause (Dennis Ferrer Remix)": "Fish Go Deep & Tracey K", "Masters At Work | To Be in Love": "Masters At Work feat. India", "Kings of Tomorrow | Finally": "Kings of Tomorrow feat. Julie McKnight",
    "ANOTR | Relax My Eyes": "ANOTR & Abel Balder", "ANOTR | Talk To You": "ANOTR feat. 54 Ultra", "Reboot | My Haus": "Reboot & Shokë",
    "Honey Dijon | Love Is a State of Mind": "Honey Dijon feat. Ramona Renea", "Elements of Life | Into My Life (You Brought the Sunshine)": "Elements of Life feat. Lisa Fischer & Cindy Mizelle", "Nuyorican Soul | Runaway": "Nuyorican Soul feat. India",
    "Black Coffee | You Need Me": "Black Coffee feat. Maxine Ashley & Sun-El Musician", "MoBlack | Yamore": "MoBlack & Salif Keïta feat. Cesária Evora", "Adam Port | Move": "Adam Port, Stryv & Malachiii",
    "Zakes Bantwini | Osama": "Zakes Bantwini & Kasango", "Francis Mercier | Premier Gaou": "Francis Mercier & Magic System", "Armand Van Helden | You Don't Know Me": "Armand Van Helden feat. Duane Harden",
    "Lady Gaga | Just Dance": "Lady Gaga feat. Colby O'Donis", "Rihanna | We Found Love": "Rihanna feat. Calvin Harris", "Tilly Birds | Just Being Friendly": "Tilly Birds feat. MILLI",
    "WhoMadeWho | Abu Simbel": "WhoMadeWho & Rampa", "Chloé Caillet | Change": "Chloé Caillet & Luke Alessi", "Marten Lou | Technicolor": "Marten Lou & Rivo",
    "Wookie | Battle": "Wookie feat. Lain", "Hot Since 82 | Buggin'": "Hot Since 82 feat. Jem Cooke"
  },
};
if (typeof module !== "undefined" && module.exports) module.exports = RULES; else root.RULES = RULES;
})(typeof window !== "undefined" ? window : globalThis);
