import { Lang, ToolId } from "../types";

export type YleLevel = "all" | "starters" | "movers" | "flyers";

export type YleVocabEntry = {
  word: string;
  level: "starters" | "movers" | "flyers";
  clue: string;
  sentence: string; // Từ mục tiêu đặt trong [ngoặc vuông]
};

export type YleGrammarItem = {
  question: string;
  options: [string, string, string];
  correct: "A" | "B" | "C";
  blankSentence: string; // Câu điền từ cho Worksheet
};

export type YleThemePack = {
  id: string;
  labelEn: string;
  labelVi: string;
  keywords: string[];
  words: YleVocabEntry[];
};

export const YLE_VOCAB_THEMES: YleThemePack[] = [
  {
    id: "animals",
    labelEn: "Animals & Creatures",
    labelVi: "Động vật (Animals)",
    keywords: ["animal", "animals", "zoo", "pet", "wildlife", "động vật", "con vật"],
    words: [
      { word: "crocodile", level: "starters", clue: "A large green reptile with sharp teeth that lives in rivers", sentence: "Be careful! There is a big [crocodile] swimming in the river." },
      { word: "elephant", level: "starters", clue: "A huge gray animal with big ears and a long trunk", sentence: "The [elephant] uses its long trunk to drink water." },
      { word: "giraffe", level: "starters", clue: "A tall African animal with a very long neck and spots", sentence: "A [giraffe] has a very long neck to eat leaves from tall trees." },
      { word: "hippo", level: "starters", clue: "A heavy gray animal that loves staying in muddy water", sentence: "Look at the fat [hippo] sleeping in the lake at the zoo." },
      { word: "jellyfish", level: "starters", clue: "A soft sea creature that looks like a transparent umbrella", sentence: "We saw a pink [jellyfish] floating in the blue sea." },
      { word: "polar bear", level: "starters", clue: "A large white bear that lives in very cold snowy places", sentence: "A [polar bear] has thick white fur to keep warm on the ice." },
      { word: "monkey", level: "starters", clue: "A clever animal with a long tail that climbs trees", sentence: "The funny [monkey] is eating a yellow banana in the tree." },
      { word: "dolphin", level: "movers", clue: "A smart sea mammal that jumps out of the water", sentence: "A friendly [dolphin] jumped high above the ocean waves." },
      { word: "kangaroo", level: "movers", clue: "An Australian animal that hops and carries its baby in a pouch", sentence: "A [kangaroo] can jump very far using its strong back legs." },
      { word: "penguin", level: "movers", clue: "A black-and-white sea bird that swims well but cannot fly", sentence: "The [penguin] walked on the ice and dived into the cold water." },
      { word: "shark", level: "movers", clue: "A large ocean fish with very sharp teeth", sentence: "A [shark] is a fast swimmer with rows of sharp teeth." },
      { word: "parrot", level: "movers", clue: "A colorful tropical bird that can copy human words", sentence: "My uncle has a green [parrot] that can say 'Hello!'" },
      { word: "butterfly", level: "flyers", clue: "An insect with four large colorful wings", sentence: "A beautiful yellow [butterfly] landed on the garden flower." },
      { word: "dinosaur", level: "flyers", clue: "A giant reptile that lived millions of years ago and is now extinct", sentence: "We saw the skeleton of a giant [dinosaur] at the science museum." },
      { word: "octopus", level: "flyers", clue: "A sea creature with a soft body and eight long arms", sentence: "An [octopus] has eight long arms and lives at the bottom of the sea." },
      { word: "tortoise", level: "flyers", clue: "A slow land animal that carries a hard shell on its back", sentence: "A [tortoise] walks very slowly and hides inside its hard shell." },
    ],
  },
  {
    id: "body",
    labelEn: "The Body & The Face",
    labelVi: "Cơ thể & Khuôn mặt (Body & Face)",
    keywords: ["body", "face", "hair", "appearance", "cơ thể", "khuôn mặt"],
    words: [
      { word: "mouth", level: "starters", clue: "The part of your face you use to eat and speak", sentence: "Open your [mouth] wide so the dentist can check your teeth." },
      { word: "shoulder", level: "movers", clue: "The body part between your neck and the top of your arm", sentence: "Tom carried his heavy school backpack on one [shoulder]." },
      { word: "stomach", level: "movers", clue: "The front part of your body where food goes after you eat", sentence: "I ate too much ice cream and now my [stomach] hurts." },
      { word: "moustache", level: "movers", clue: "Hair that grows above a man's upper lip", sentence: "My grandfather has a neat white [moustache] above his lip." },
      { word: "beard", level: "movers", clue: "Hair growing on a man's chin and cheeks", sentence: "The pirate in the story had a long black [beard]." },
      { word: "curly", level: "movers", clue: "Hair shaped like rings or waves rather than straight", sentence: "Lucy has short [curly] hair and a bright smile." },
      { word: "tooth", level: "movers", clue: "One of the hard white things in your mouth used for biting", sentence: "Brush every [tooth] carefully after breakfast and before bed." },
      { word: "elbow", level: "flyers", clue: "The joint in the middle of your arm where it bends", sentence: "Don't put your [elbow] on the dining table while eating." },
      { word: "finger", level: "flyers", clue: "One of the five long thin parts at the end of your hand", sentence: "She wore a shiny silver ring on her third [finger]." },
      { word: "knee", level: "flyers", clue: "The middle joint of your leg that lets it bend", sentence: "Jack fell off his bike and hurt his left [knee]." },
      { word: "toe", level: "flyers", clue: "One of the five small parts at the end of your foot", sentence: "These new trainers are too small and hurt my big [toe]." },
      { word: "neck", level: "movers", clue: "The part of the body that connects your head to your shoulders", sentence: "In winter, I wrap a warm wool scarf around my [neck]." },
      { word: "eyes", level: "starters", clue: "The two parts of your face you use to see", sentence: "Close your [eyes] and count to ten before you look!" },
      { word: "feet", level: "starters", clue: "The plural of foot; the parts at the bottom of your legs", sentence: "Put your socks and shoes on your [feet] before going outside." },
      { word: "smile", level: "starters", clue: "A happy expression on your face when you turn up your mouth", sentence: "Everyone has a big [smile] in our class photo." },
      { word: "blond", level: "movers", clue: "Light yellow or golden hair color", sentence: "Sally has long [blond] hair and blue eyes." },
    ],
  },
  {
    id: "clothes",
    labelEn: "Clothes & Accessories",
    labelVi: "Trang phục & Phụ kiện (Clothes)",
    keywords: ["clothes", "fashion", "wear", "uniform", "quần áo", "trang phục"],
    words: [
      { word: "trousers", level: "starters", clue: "Clothing that covers your legs from the waist down", sentence: "Boys at our school wear dark blue [trousers] and a white shirt." },
      { word: "jacket", level: "starters", clue: "A short coat worn over a shirt when it is cool", sentence: "Put on your [jacket] because it is windy outside." },
      { word: "glasses", level: "starters", clue: "Two lenses in a frame worn over the eyes to help you see", sentence: "My teacher wears [glasses] when she reads books." },
      { word: "baseball cap", level: "starters", clue: "A soft hat with a curved front peak to block the sun", sentence: "Ben always wears his red [baseball cap] to the park." },
      { word: "helmet", level: "movers", clue: "A hard hat that protects your head when riding a bike", sentence: "Always wear a safety [helmet] when you ride your bicycle." },
      { word: "scarf", level: "movers", clue: "A long piece of warm cloth worn around the neck", sentence: "Mum knitted a soft wool [scarf] for me this winter." },
      { word: "sweater", level: "movers", clue: "A warm knitted top with long sleeves", sentence: "It is snowing today, so wear your thickest [sweater]." },
      { word: "swimsuit", level: "movers", clue: "Special clothing you wear when swimming in a pool or sea", sentence: "Pack your towel and [swimsuit] for our trip to the beach." },
      { word: "necklace", level: "flyers", clue: "A piece of jewelry worn around the neck", sentence: "Grandma gave Sophia a beautiful gold [necklace] for her birthday." },
      { word: "pajamas", level: "flyers", clue: "Soft clothes that you wear in bed at night", sentence: "Put on your [pajamas] and brush your teeth before sleeping." },
      { word: "pocket", level: "flyers", clue: "A small bag sewn into clothes for carrying keys or coins", sentence: "Harry kept his train ticket safely inside his coat [pocket]." },
      { word: "sunglasses", level: "flyers", clue: "Dark glasses that protect your eyes from bright sunlight", sentence: "Wear your [sunglasses] when we walk on the sunny beach." },
      { word: "trainers", level: "flyers", clue: "Comfortable sports shoes worn for running and games", sentence: "You must wear clean [trainers] in the school sports centre." },
      { word: "uniform", level: "flyers", clue: "Special matching clothes worn by students or police officers", sentence: "All students wear the same blue and white school [uniform]." },
      { word: "gloves", level: "flyers", clue: "Warm coverings for your hands with separate parts for each finger", sentence: "Put on your warm [gloves] before making a snowman." },
      { word: "umbrella", level: "flyers", clue: "A folding round cover that keeps you dry in the rain", sentence: "Take an [umbrella] with you because dark clouds are coming." },
    ],
  },
  {
    id: "food",
    labelEn: "Food & Drink",
    labelVi: "Đồ ăn & Thức uống (Food & Drink)",
    keywords: ["food", "drink", "fruit", "meal", "restaurant", "đồ ăn", "thức uống", "thực phẩm"],
    words: [
      { word: "watermelon", level: "starters", clue: "A very large fruit with green skin and sweet red flesh inside", sentence: "In summer, we love eating cold, sweet [watermelon]." },
      { word: "pineapple", level: "starters", clue: "A tropical fruit with rough brown skin and yellow rings inside", sentence: "Would you like some fresh [pineapple] juice for breakfast?" },
      { word: "sausage", level: "starters", clue: "Meat shaped like a long thin tube, often eaten with chips", sentence: "Tom had two eggs, bread, and a [sausage] for lunch." },
      { word: "lemonade", level: "starters", clue: "A sweet, sour cold drink made from lemons, water, and sugar", sentence: "Let's drink a glass of cold [lemonade] after playing football." },
      { word: "coconut", level: "starters", clue: "A large brown tropical fruit with hard shell and white flesh", sentence: "Monkeys love climbing tall trees to pick a [coconut]." },
      { word: "pancake", level: "movers", clue: "A thin flat round cake fried in a pan and eaten with honey", sentence: "Mum made a warm [pancake] with banana and honey for me." },
      { word: "milkshake", level: "movers", clue: "A cold sweet drink made by mixing milk, ice cream, and fruit", sentence: "Clare ordered a chocolate [milkshake] at the café." },
      { word: "noodles", level: "movers", clue: "Long thin strips of food eaten in soup or fried with vegetables", sentence: "Many people eat hot chicken [noodles] for breakfast." },
      { word: "sandwich", level: "movers", clue: "Two slices of bread with cheese, meat, or salad between them", sentence: "I brought a cheese and tomato [sandwich] for our picnic." },
      { word: "vegetable", level: "movers", clue: "A healthy plant food such as carrot, onion, or potato", sentence: "Carrots and peas are healthy [vegetables] you should eat every day." },
      { word: "biscuit", level: "flyers", clue: "A small flat crisp sweet baked snack (called a cookie in the US)", sentence: "Would you like a chocolate [biscuit] with your cup of tea?" },
      { word: "chopsticks", level: "flyers", clue: "Two thin sticks held in one hand to pick up Asian food", sentence: "Can you eat rice and noodles using wooden [chopsticks]?" },
      { word: "honey", level: "flyers", clue: "Sweet golden sticky food made by bees from flowers", sentence: "Bees work hard all summer to make sweet [honey]." },
      { word: "strawberry", level: "flyers", clue: "A small soft red fruit with tiny seeds on the outside", sentence: "My favorite dessert is vanilla ice cream with fresh [strawberry] jam." },
      { word: "yoghurt", level: "flyers", clue: "A thick creamy food made from milk, often mixed with fruit", sentence: "Emma eats a bowl of [yoghurt] and cereal every morning." },
      { word: "flour", level: "flyers", clue: "Fine white powder made from grain used for baking bread and cakes", sentence: "We need eggs, butter, sugar, and [flour] to bake a birthday cake." },
    ],
  },
  {
    id: "family",
    labelEn: "Family & Friends",
    labelVi: "Gia đình & Bạn bè (Family & Friends)",
    keywords: ["family", "friend", "parent", "people", "gia đình", "bạn bè"],
    words: [
      { word: "classmate", level: "starters", clue: "A student who is in the same class as you at school", sentence: "Alice is my [classmate] and she sits next to me in English class." },
      { word: "cousin", level: "starters", clue: "The child of your aunt or uncle", sentence: "My [cousin] Ben comes to visit our family every weekend." },
      { word: "grandfather", level: "starters", clue: "The father of your mother or father", sentence: "My [grandfather] tells us exciting stories about his childhood." },
      { word: "children", level: "starters", clue: "The plural of child; young boys and girls", sentence: "Twenty [children] are playing games in the school playground." },
      { word: "aunt", level: "movers", clue: "The sister of your father or mother", sentence: "My [aunt] Sarah lives in London and works as a doctor." },
      { word: "uncle", level: "movers", clue: "The brother of your father or mother", sentence: "My [uncle] Paul taught me how to ride a bike." },
      { word: "daughter", level: "movers", clue: "Someone's female child", sentence: "Mr. and Mrs. Brown have one son and one [daughter]." },
      { word: "son", level: "movers", clue: "Someone's male child", sentence: "Their young [son] loves building model planes." },
      { word: "grandparent", level: "movers", clue: "The mother or father of your parent", sentence: "We always visit our [grandparents] during the summer holidays." },
      { word: "granddaughter", level: "movers", clue: "The daughter of your son or daughter", sentence: "Grandma baked a huge chocolate cake for her [granddaughter]." },
      { word: "grandson", level: "movers", clue: "The son of your son or daughter", sentence: "Grandpa went fishing at the river with his [grandson]." },
      { word: "grown-up", level: "movers", clue: "An adult person who is no longer a child", sentence: "Children must ask a [grown-up] before crossing a busy street." },
      { word: "husband", level: "flyers", clue: "The man that a woman is married to", sentence: "Mrs. Green and her [husband] have lived in this town for ten years." },
      { word: "wife", level: "flyers", clue: "The woman that a man is married to", sentence: "Mr. Smith bought a silver bracelet for his [wife]." },
      { word: "surname", level: "flyers", clue: "Your family name that comes after your first name", sentence: "How do you spell your [surname] on the competition form?" },
      { word: "married", level: "flyers", clue: "Having a husband or wife", sentence: "My older sister got [married] in a beautiful garden last spring." },
    ],
  },
  {
    id: "health",
    labelEn: "Health & Feelings",
    labelVi: "Sức khỏe (Health)",
    keywords: ["health", "doctor", "sick", "hospital", "sức khỏe", "bệnh"],
    words: [
      { word: "dentist", level: "movers", clue: "A doctor who checks and takes care of your teeth", sentence: "If you have a toothache, you should visit the [dentist]." },
      { word: "headache", level: "movers", clue: "A pain inside your head", sentence: "Vicky stayed in bed because she had a bad [headache]." },
      { word: "toothache", level: "movers", clue: "A pain in one or more of your teeth", sentence: "Eating too much candy gave Charlie a terrible [toothache]." },
      { word: "earache", level: "movers", clue: "A pain inside your ear", sentence: "The doctor looked in Fred's ear when he had an [earache]." },
      { word: "stomach-ache", level: "movers", clue: "A pain in your stomach after eating something bad", sentence: "Daisy had a [stomach-ache] after eating five burgers." },
      { word: "temperature", level: "movers", clue: "When your body is hotter than normal because you are sick", sentence: "The nurse checked my [temperature] because I felt very hot." },
      { word: "cough", level: "movers", clue: "To force air out of your throat with a sudden loud sound", sentence: "Drink warm water with honey if you have a bad [cough]." },
      { word: "hospital", level: "movers", clue: "A large building where doctors and nurses care for sick people", sentence: "My aunt works as a nurse at the city [hospital]." },
      { word: "nurse", level: "movers", clue: "A trained person who helps doctors care for patients", sentence: "The kind [nurse] gave Jim a glass of water and a blanket." },
      { word: "tired", level: "movers", clue: "Feeling that you need to rest or sleep", sentence: "After walking up the high mountain, we all felt very [tired]." },
      { word: "bandage", level: "flyers", clue: "A long strip of white cloth wrapped around a hurt body part", sentence: "The nurse put a clean white [bandage] around Robert's knee." },
      { word: "chemist's", level: "flyers", clue: "A shop where you buy medicine and soap", sentence: "Dad went to the [chemist's] to buy cough medicine for me." },
      { word: "medicine", level: "flyers", clue: "Liquid or pills you take to feel better when you are ill", sentence: "Take this [medicine] twice a day after meals." },
      { word: "x-ray", level: "flyers", clue: "A special photograph that shows the bones inside your body", sentence: "The doctor took an [x-ray] of William's arm after he fell." },
      { word: "fall over", level: "flyers", clue: "To trip and drop down to the ground by accident", sentence: "Be careful on the wet ice so you don't [fall over]!" },
      { word: "cold", level: "movers", clue: "A common illness that makes you sneeze and have a runny nose", sentence: "Wear a warm coat so you don't catch a [cold]." },
    ],
  },
  {
    id: "home",
    labelEn: "The Home & Materials",
    labelVi: "Ngôi nhà & Chất liệu (Home & Materials)",
    keywords: ["home", "house", "room", "furniture", "material", "nhà", "đồ dùng"],
    words: [
      { word: "armchair", level: "starters", clue: "A large comfortable chair with side supports for your arms", sentence: "Grandpa likes reading the newspaper in his soft [armchair]." },
      { word: "bookcase", level: "starters", clue: "A piece of furniture with shelves for holding books", sentence: "We keep all our English storybooks on the wooden [bookcase]." },
      { word: "cupboard", level: "starters", clue: "A cabinet with doors used for storing dishes or food", sentence: "Please put the clean plates back inside the kitchen [cupboard]." },
      { word: "dining room", level: "starters", clue: "The room in a house where the family eats meals together", sentence: "Our family eats dinner together in the [dining room] at 7 p.m." },
      { word: "balcony", level: "movers", clue: "An outside platform with a wall on an upper floor of a building", sentence: "Mum grows colorful flowers on our apartment [balcony]." },
      { word: "basement", level: "movers", clue: "The rooms of a building that are below ground level", sentence: "We keep our bicycles and old toys down in the [basement]." },
      { word: "blanket", level: "movers", clue: "A thick warm cover put on a bed", sentence: "It was cold last night, so I pulled a warm [blanket] over me." },
      { word: "elevator", level: "movers", clue: "A moving box that carries people up and down floors (UK: lift)", sentence: "We took the [elevator] up to the tenth floor of the building." },
      { word: "toothbrush", level: "movers", clue: "A small brush used with toothpaste to clean your teeth", sentence: "She went to the shop to buy a new blue [toothbrush]." },
      { word: "upstairs", level: "movers", clue: "On or to a higher floor of a house", sentence: "My bedroom is [upstairs] next to the bathroom." },
      { word: "cushion", level: "flyers", clue: "A soft cloth pillow placed on a sofa or chair", sentence: "There are three colorful [cushions] on our living room sofa." },
      { word: "fridge", level: "flyers", clue: "A kitchen machine that keeps milk, fruit, and food cold", sentence: "Put the milk and yoghurt in the [fridge] to keep them fresh." },
      { word: "envelope", level: "flyers", clue: "A flat paper cover used for sending a letter by post", sentence: "Write the address clearly on the front of the [envelope]." },
      { word: "shampoo", level: "flyers", clue: "Liquid soap used for washing your hair", sentence: "We need to buy a new bottle of [shampoo] for the bathroom." },
      { word: "plastic", level: "flyers", clue: "A light, strong man-made material used for bottles and toys", sentence: "We should recycle [plastic] bottles to protect the environment." },
      { word: "wool", level: "flyers", clue: "Soft thick hair from sheep used to make warm sweaters", sentence: "This warm winter sweater is made of soft sheep's [wool]." },
    ],
  },
  {
    id: "places",
    labelEn: "Places & Directions",
    labelVi: "Địa điểm & Phương hướng (Places)",
    keywords: ["place", "places", "direction", "town", "city", "địa điểm", "phương hướng"],
    words: [
      { word: "bookshop", level: "starters", clue: "A shop where you can buy books and notebooks", sentence: "Lucy went to the [bookshop] to buy a new English dictionary." },
      { word: "playground", level: "starters", clue: "An outdoor area with swings and slides where children play", sentence: "At break time, all the kids run out to the school [playground]." },
      { word: "in front of", level: "starters", clue: "Positioned just ahead of someone or something", sentence: "The school bus stops right [in front of] our house." },
      { word: "between", level: "starters", clue: "In the space separating two objects or places", sentence: "The café is [between] the library and the post office." },
      { word: "cinema", level: "movers", clue: "A building where people go to watch films on a big screen", sentence: "How about going to the [cinema] on Saturday afternoon?" },
      { word: "funfair", level: "movers", clue: "An outdoor event with exciting rides and games", sentence: "The children had a great time riding the wheel at the [funfair]." },
      { word: "library", level: "movers", clue: "A quiet place where you can read or borrow books", sentence: "You must speak quietly when you study in the [library]." },
      { word: "opposite", level: "movers", clue: "Directly across the street from another building", sentence: "The supermarket is [opposite] the park on Green Street." },
      { word: "supermarket", level: "movers", clue: "A very large shop that sells food, drinks, and household items", sentence: "Dad goes to the [supermarket] every Sunday to buy groceries." },
      { word: "airport", level: "flyers", clue: "A place where airplanes take off and land", sentence: "We arrived at the [airport] two hours before our flight." },
      { word: "bridge", level: "flyers", clue: "A structure built over a river or road so people can cross", sentence: "Walk across the stone [bridge] to reach the old castle." },
      { word: "castle", level: "flyers", clue: "A large strong stone building where kings and queens lived", sentence: "We visited an ancient stone [castle] on top of the hill." },
      { word: "museum", level: "flyers", clue: "A building where historical objects and art are shown", sentence: "Our class visited the history [museum] to see dinosaur bones." },
      { word: "post office", level: "flyers", clue: "A place where you buy stamps and send letters or parcels", sentence: "Go straight on and turn left to find the [post office]." },
      { word: "skyscraper", level: "flyers", clue: "A very tall modern city building with dozens of floors", sentence: "The city centre is full of tall glass [skyscrapers]." },
      { word: "straight on", level: "flyers", clue: "Continuing forward in one direction without turning", sentence: "Go [straight on] past the bank and the stadium is on your right." },
    ],
  },
  {
    id: "sports",
    labelEn: "Sports & Leisure",
    labelVi: "Thể thao & Giải trí (Sports & Leisure)",
    keywords: ["sport", "sports", "leisure", "hobby", "game", "thể thao", "giải trí"],
    words: [
      { word: "badminton", level: "starters", clue: "A racket sport played by hitting a shuttlecock over a high net", sentence: "She is very good at playing [badminton] with her friends." },
      { word: "basketball", level: "starters", clue: "A team game where players bounce and throw a ball into a high hoop", sentence: "Nick is tall, so he loves playing [basketball] after school." },
      { word: "skateboard", level: "starters", clue: "A short board on four small wheels that you stand on and ride", sentence: "Ben rides his [skateboard] in the park every afternoon." },
      { word: "table tennis", level: "starters", clue: "An indoor game played with small bats and a light ball on a table", sentence: "We play [table tennis] in the school hall when it rains." },
      { word: "ice skating", level: "movers", clue: "Moving across smooth ice wearing boots with metal blades", sentence: "In winter, Clare loves going [ice skating] on the frozen lake." },
      { word: "roller skates", level: "movers", clue: "Boots with four wheels on the bottom for skating on paths", sentence: "Daisy got a pair of pink [roller skates] for her birthday." },
      { word: "swimming pool", level: "movers", clue: "A large man-made basin filled with water for swimming", sentence: "Let's go to the [swimming pool] because it is hot today." },
      { word: "comic book", level: "movers", clue: "A magazine that tells a story using pictures and speech bubbles", sentence: "Fred enjoys reading a funny [comic book] before dinner." },
      { word: "concert", level: "flyers", clue: "A live music performance by singers or an orchestra", sentence: "Our school band played in a big music [concert] last night." },
      { word: "festival", level: "flyers", clue: "A special celebration with music, food, and performances", sentence: "Thousands of people came to the summer music [festival]." },
      { word: "instrument", level: "flyers", clue: "An object like a piano, guitar, or violin used to make music", sentence: "Can you play a musical [instrument] like the violin or drum?" },
      { word: "magazine", level: "flyers", clue: "A thin colorful book with articles and photos published weekly or monthly", sentence: "Katy likes reading a nature [magazine] about wild animals." },
      { word: "rucksack", level: "flyers", clue: "A large bag carried on your back when hiking or traveling (US: backpack)", sentence: "Put your water bottle and map inside your [rucksack]." },
      { word: "snowboarding", level: "flyers", clue: "Sliding down snowy mountains standing on a single wide board", sentence: "Oliver went [snowboarding] in the mountains during his winter holiday." },
      { word: "stadium", level: "flyers", clue: "A huge sports ground with rows of seats around the field", sentence: "The football match took place in a crowded [stadium]." },
      { word: "volleyball", level: "flyers", clue: "A team sport where players hit a ball over a net with their hands", sentence: "We played [volleyball] on the warm sand at the beach." },
    ],
  },
  {
    id: "time",
    labelEn: "Time, Days & Seasons",
    labelVi: "Thời gian & Mùa (Time & Seasons)",
    keywords: ["time", "day", "month", "season", "clock", "thời gian", "mùa"],
    words: [
      { word: "afternoon", level: "starters", clue: "The part of the day between noon and evening", sentence: "We have English and art lessons on Tuesday [afternoon]." },
      { word: "birthday", level: "starters", clue: "The special day each year when you celebrate being born", sentence: "Happy [birthday]! You are nine years old today." },
      { word: "morning", level: "starters", clue: "The early part of the day from sunrise until noon", sentence: "I always eat breakfast and brush my teeth in the [morning]." },
      { word: "weekend", level: "movers", clue: "Saturday and Sunday, when most people do not go to school or work", sentence: "What was the weather like at the [weekend]?" },
      { word: "yesterday", level: "movers", clue: "The day before today", sentence: "We went to the zoo with our teacher [yesterday]." },
      { word: "sometimes", level: "movers", clue: "Occasionally, but not always", sentence: "After school, I [sometimes] play football with my classmates." },
      { word: "autumn", level: "flyers", clue: "The season between summer and winter when leaves fall (US: fall)", sentence: "In [autumn], the leaves on the trees turn yellow and orange." },
      { word: "calendar", level: "flyers", clue: "A chart showing all the days, weeks, and months of the year", sentence: "Mark the date of our school trip on the wall [calendar]." },
      { word: "century", level: "flyers", clue: "A period of one hundred years", sentence: "This old stone bridge was built more than a [century] ago." },
      { word: "midday", level: "flyers", clue: "Twelve o'clock in the middle of the day (noon)", sentence: "The sun is highest in the sky at [midday]." },
      { word: "midnight", level: "flyers", clue: "Twelve o'clock at night", sentence: "On New Year's Eve, fireworks light up the sky at [midnight]." },
      { word: "quarter", level: "flyers", clue: "Fifteen minutes, or one of four equal parts", sentence: "Our first lesson starts at a [quarter] past eight." },
      { word: "spring", level: "flyers", clue: "The season after winter when flowers begin to grow", sentence: "Birds build nests and flowers bloom in [spring]." },
      { word: "summer", level: "flyers", clue: "The warmest season of the year between spring and autumn", sentence: "We always go swimming at the beach in [summer]." },
      { word: "tomorrow", level: "flyers", clue: "The day after today", sentence: "Don't forget your trainers because we have sports [tomorrow]." },
      { word: "winter", level: "flyers", clue: "The coldest season of the year when snow may fall", sentence: "Children love building snowmen in [winter]." },
    ],
  },
  {
    id: "transport",
    labelEn: "Transport & Travel",
    labelVi: "Giao thông & Du lịch (Transport)",
    keywords: ["transport", "travel", "vehicle", "traffic", "giao thông", "phương tiện", "du lịch"],
    words: [
      { word: "helicopter", level: "starters", clue: "An aircraft with large spinning blades on top instead of wings", sentence: "A rescue [helicopter] flew over the high mountains." },
      { word: "motorbike", level: "starters", clue: "A fast two-wheeled vehicle with an engine", sentence: "My dad rides his [motorbike] to the office every morning." },
      { word: "lorry", level: "starters", clue: "A large road vehicle used for carrying heavy goods (US: truck)", sentence: "A big red [lorry] carried boxes of fruit to the market." },
      { word: "train", level: "starters", clue: "A line of connected carriages that travels on railway tracks", sentence: "We traveled to the city by fast [train]." },
      { word: "bus station", level: "movers", clue: "A large place where many buses start and finish their journeys", sentence: "Meet me outside the main [bus station] at ten o'clock." },
      { word: "ticket", level: "movers", clue: "A small piece of paper showing you paid to travel on a bus or train", sentence: "Show your train [ticket] to the conductor on the platform." },
      { word: "tractor", level: "movers", clue: "A powerful farm vehicle with huge back wheels", sentence: "The farmer drove his green [tractor] across the field." },
      { word: "ambulance", level: "flyers", clue: "A special vehicle that takes sick or hurt people quickly to hospital", sentence: "An [ambulance] arrived quickly with flashing blue lights." },
      { word: "fire engine", level: "flyers", clue: "A large red truck carrying firefighters and water hoses", sentence: "The red [fire engine] raced down the street to put out the fire." },
      { word: "motorway", level: "flyers", clue: "A wide fast road built for long-distance car travel", sentence: "Cars travel very fast along the wide [motorway]." },
      { word: "passenger", level: "flyers", clue: "A person traveling in a car, bus, train, or plane who is not driving", sentence: "Every [passenger] on the airplane must fasten their seat belt." },
      { word: "platform", level: "flyers", clue: "The raised area beside railway tracks where you wait for a train", sentence: "The 9:15 train to London leaves from [platform] three." },
      { word: "railway", level: "flyers", clue: "The metal tracks that trains travel along", sentence: "A bridge carries the road safely over the [railway] tracks." },
      { word: "spaceship", level: "flyers", clue: "A vehicle designed to travel into outer space", sentence: "The astronaut flew to the moon in a silver [spaceship]." },
      { word: "traffic", level: "flyers", clue: "All the cars, buses, and lorries moving along the roads", sentence: "We were late for school because of heavy morning [traffic]." },
      { word: "journey", level: "flyers", clue: "An act of traveling from one place to another", sentence: "Our train [journey] across the countryside took three hours." },
    ],
  },
  {
    id: "weather",
    labelEn: "Weather & Sky",
    labelVi: "Thời tiết (Weather)",
    keywords: ["weather", "sky", "rain", "snow", "thời tiết"],
    words: [
      { word: "sunny", level: "movers", clue: "Bright with warm sunshine and no rain", sentence: "If it's [sunny] tomorrow, we will go swimming at the beach." },
      { word: "cloudy", level: "movers", clue: "When the sky is covered with grey or white clouds", sentence: "It was [cloudy] this morning, so we couldn't see the sun." },
      { word: "rainbow", level: "movers", clue: "An arch of seven bright colors seen in the sky when sun meets rain", sentence: "Look at the colorful [rainbow] in the sky after the rain!" },
      { word: "windy", level: "movers", clue: "With a lot of strong air blowing", sentence: "It is very [windy] today—perfect weather for flying a kite!" },
      { word: "snow", level: "movers", clue: "Soft white frozen flakes that fall from the sky in winter", sentence: "The bus was late because there was heavy [snow] on the road." },
      { word: "ice", level: "movers", clue: "Water that has frozen solid because it is very cold", sentence: "In winter, thick [ice] covers the pond in the park." },
      { word: "rain", level: "movers", clue: "Drops of water falling from dark clouds in the sky", sentence: "Don't forget your umbrella because [rain] is coming." },
      { word: "foggy", level: "flyers", clue: "Thick low cloud near the ground that makes it hard to see", sentence: "Drivers must go slowly when the motorway is [foggy]." },
      { word: "storm", level: "flyers", clue: "Very bad weather with strong winds, heavy rain, and thunder", sentence: "We stayed safely indoors during the loud thunder [storm]." },
      { word: "sun", level: "starters", clue: "The bright star in the sky that gives us light and warmth", sentence: "The warm [sun] shines brightly over the sandy beach." },
      { word: "sky", level: "movers", clue: "The space above the Earth where you see clouds, sun, and stars", sentence: "At night, thousands of bright stars shine in the dark [sky]." },
      { word: "wind", level: "movers", clue: "Moving air outside that blows leaves off the trees", sentence: "A cool [wind] blew across the ocean waves." },
    ],
  },
  {
    id: "work",
    labelEn: "Work & Professions",
    labelVi: "Nghề nghiệp (Work & Jobs)",
    keywords: ["work", "job", "career", "profession", "nghề nghiệp", "công việc"],
    words: [
      { word: "teacher", level: "starters", clue: "A person whose job is to help students learn at school", sentence: "Our English [teacher] always makes lessons fun and clear." },
      { word: "farmer", level: "movers", clue: "A person who grows crops and raises animals on a farm", sentence: "The [farmer] wakes up early to feed the cows and chickens." },
      { word: "doctor", level: "movers", clue: "A medical professional who treats sick or injured people", sentence: "The [doctor] checked my throat and gave me some medicine." },
      { word: "cook", level: "movers", clue: "Someone who prepares and cooks meals in a kitchen or restaurant", sentence: "The [cook] made delicious vegetable soup for lunch." },
      { word: "pirate", level: "movers", clue: "A storybook sailor who searches for treasure on a ship", sentence: "In the adventure story, the [pirate] found a box of gold." },
      { word: "actor", level: "flyers", clue: "A person who performs in plays, films, or TV programmes", sentence: "The famous [actor] performed on the theatre stage." },
      { word: "artist", level: "flyers", clue: "Someone who paints pictures or creates works of art", sentence: "The [artist] painted a colorful picture of the waterfall." },
      { word: "astronaut", level: "flyers", clue: "A person trained to travel and work in a spacecraft", sentence: "Helen dreams of becoming an [astronaut] and visiting Mars." },
      { word: "designer", level: "flyers", clue: "Someone who plans how clothes, buildings, or websites look", sentence: "My cousin works as a clothes [designer] in a big studio." },
      { word: "engineer", level: "flyers", clue: "A person who designs and builds bridges, machines, or rockets", sentence: "An [engineer] designed the new railway bridge over the river." },
      { word: "firefighter", level: "flyers", clue: "A brave person whose job is to put out fires and rescue people", sentence: "The [firefighter] climbed the ladder to rescue the kitten." },
      { word: "journalist", level: "flyers", clue: "Someone who writes news stories for newspapers or television", sentence: "The [journalist] interviewed the winner of the science prize." },
      { word: "mechanic", level: "flyers", clue: "A skilled worker who repairs car and motorbike engines", sentence: "Dad took our car to the [mechanic] to fix the engine." },
      { word: "photographer", level: "flyers", clue: "A person who takes professional photos with a camera", sentence: "A [photographer] took pictures of the animals in the forest." },
      { word: "pilot", level: "flyers", clue: "A person who flies an airplane or helicopter", sentence: "The [pilot] landed the passenger plane safely at the airport." },
      { word: "waiter", level: "flyers", clue: "A person who serves food and drinks to guests in a restaurant", sentence: "The polite [waiter] brought our pizza and orange juice." },
    ],
  },
  {
    id: "world",
    labelEn: "The World Around Us",
    labelVi: "Thế giới tự nhiên (The World Around Us)",
    keywords: ["world", "nature", "environment", "earth", "geography", "thiên nhiên", "môi trường", "thế giới"],
    words: [
      { word: "beach", level: "starters", clue: "An area of sand or stones beside the sea", sentence: "Children love building sandcastles on the sunny [beach]." },
      { word: "shell", level: "starters", clue: "The hard protective cover of a sea creature found on sand", sentence: "Anna found a pretty pink [shell] beside the sea." },
      { word: "countryside", level: "movers", clue: "Land outside towns and cities with fields, woods, and farms", sentence: "We love riding our bikes through the quiet [countryside]." },
      { word: "forest", level: "movers", clue: "A large area of land covered closely with tall trees", sentence: "Many wild birds and bears live in the green [forest]." },
      { word: "island", level: "movers", clue: "A piece of land completely surrounded by water", sentence: "We took a boat across the sea to visit a small [island]." },
      { word: "mountain", level: "movers", clue: "A very high hill, often with snow on its top", sentence: "They climbed to the top of the rocky [mountain]." },
      { word: "waterfall", level: "movers", clue: "Water from a river falling straight down over high rocks", sentence: "We took photos next to the huge [waterfall] in the forest." },
      { word: "cave", level: "flyers", clue: "A large natural hollow space inside a hill or cliff", sentence: "Bats sleep upside down inside the dark mountain [cave]." },
      { word: "desert", level: "flyers", clue: "A very dry sandy area where very little rain falls", sentence: "Camels can walk for days across the hot sandy [desert]." },
      { word: "environment", level: "flyers", clue: "The natural world of land, water, air, plants, and animals", sentence: "Planting trees is a great way to protect our [environment]." },
      { word: "ocean", level: "flyers", clue: "One of the huge areas of salt water covering most of the Earth", sentence: "Whales and octopuses live deep in the blue [ocean]." },
      { word: "planet", level: "flyers", clue: "A large round object in space like Earth or Mars that orbits a star", sentence: "Earth is the third [planet] from the sun in our solar system." },
      { word: "pond", level: "flyers", clue: "A small area of still water in a garden or park", sentence: "Green frogs and yellow ducks swim in the park [pond]." },
      { word: "stream", level: "flyers", clue: "A small narrow river flowing through woods or hills", sentence: "Clear cold water flowed down the mountain [stream]." },
      { word: "wood", level: "flyers", clue: "An area of trees smaller than a forest", sentence: "We walked along a quiet path through the shady [wood]." },
      { word: "Earth", level: "flyers", clue: "The planet we live on", sentence: "We must keep [Earth] clean and green for future generations." },
    ],
  },
];

// Kho Ngữ pháp Cambridge YLE Paper 3 (Mỗi cấp độ 15 câu trắc nghiệm + 15 câu điền từ)
export const YLE_GRAMMAR_BANKS: Record<
  "starters" | "movers" | "flyers",
  {
    titleEn: string;
    titleVi: string;
    items: YleGrammarItem[];
  }
> = {
  starters: {
    titleEn: "Pre A1 Starters — Grammar & Structures (15 Questions)",
    titleVi: "Pre A1 Starters — Ngữ pháp & Cấu trúc (15 câu)",
    items: [
      {
        question: "Pat has six _____ in a small box.",
        options: ["mouse", "mice", "mouses"],
        correct: "B",
        blankSentence: "Pat has six [mice] in a small box.",
      },
      {
        question: "Would you like _____ orange or a banana?",
        options: ["a", "an", "some"],
        correct: "B",
        blankSentence: "Would you like [an] orange or a banana?",
      },
      {
        question: "Look at the cat! It _____ on the sofa right now.",
        options: ["sleeps", "sleeping", "is sleeping"],
        correct: "C",
        blankSentence: "Look at the cat! It is [sleeping] on the sofa right now.",
      },
      {
        question: "_____ you got a blue pen in your bag?",
        options: ["Have", "Has", "Are"],
        correct: "A",
        blankSentence: "[Have] you got a blue pen in your bag?",
      },
      {
        question: "There _____ three books and a lamp on the desk.",
        options: ["is", "are", "am"],
        correct: "B",
        blankSentence: "There [are] three books and a lamp on the desk.",
      },
      {
        question: "This red bike is _____. Look, my name is on it!",
        options: ["my", "me", "mine"],
        correct: "C",
        blankSentence: "This red bike is [mine]. Look, my name is on it!",
      },
      {
        question: "_____ is that tall man standing next to the door?",
        options: ["Who", "Which", "Where"],
        correct: "A",
        blankSentence: "[Who] is that tall man standing next to the door?",
      },
      {
        question: "I like _____ in the sea during the summer.",
        options: ["swim", "swimming", "swims"],
        correct: "B",
        blankSentence: "I like [swimming] in the sea during the summer.",
      },
      {
        question: "We go to school _____ the morning.",
        options: ["on", "at", "in"],
        correct: "C",
        blankSentence: "We go to school [in] the morning.",
      },
      {
        question: "_____ go to the zoo and see the giraffes!",
        options: ["Let's", "Let", "We"],
        correct: "A",
        blankSentence: "[Let's] go to the zoo and see the giraffes!",
      },
      {
        question: "I love hippos! — _____ do I!",
        options: ["Me", "So", "Too"],
        correct: "B",
        blankSentence: "I love hippos! — [So] do I!",
      },
      {
        question: "Is that your sister? — Yes, _____.",
        options: ["she is", "it is", "that's"],
        correct: "B",
        blankSentence: "Is that your sister? — Yes, [it] is.",
      },
      {
        question: "What _____ beautiful fish! Look at its colors!",
        options: ["a", "an", "the"],
        correct: "A",
        blankSentence: "What [a] beautiful fish! Look at its colors!",
      },
      {
        question: "I eat _____ and chicken for lunch every day.",
        options: ["a rice", "rices", "rice"],
        correct: "C",
        blankSentence: "I eat [rice] and chicken for lunch every day.",
      },
      {
        question: "Can I _____ some birthday cake, please?",
        options: ["have", "having", "to have"],
        correct: "A",
        blankSentence: "Can I [have] some birthday cake, please?",
      },
    ],
  },
  movers: {
    titleEn: "A1 Movers — Grammar & Structures (15 Questions)",
    titleVi: "A1 Movers — Ngữ pháp & Cấu trúc (15 câu)",
    items: [
      {
        question: "Your house is much _____ than mine.",
        options: ["big", "bigger", "biggest"],
        correct: "B",
        blankSentence: "Your house is much [bigger] than mine.",
      },
      {
        question: "We _____ to the cinema with our cousins yesterday.",
        options: ["go", "going", "went"],
        correct: "C",
        blankSentence: "We [went] to the cinema with our cousins yesterday.",
      },
      {
        question: "She went to town _____ a new toothbrush.",
        options: ["to buy", "buying", "bought"],
        correct: "A",
        blankSentence: "She went to town [to buy] a new toothbrush.",
      },
      {
        question: "Vicky is the girl _____ is riding a yellow bike.",
        options: ["which", "who", "where"],
        correct: "B",
        blankSentence: "Vicky is the girl [who] is riding a yellow bike.",
      },
      {
        question: "That is the DVD _____ my friend gave me.",
        options: ["who", "where", "which"],
        correct: "C",
        blankSentence: "That is the DVD [which] my friend gave me.",
      },
      {
        question: "You _____ give the rabbit cheese—it's bad for it!",
        options: ["mustn't", "don't", "haven't"],
        correct: "A",
        blankSentence: "You [mustn't] give the rabbit cheese—it's bad for it!",
      },
      {
        question: "_____ I help you wash the car, Mum?",
        options: ["Do", "Shall", "Have"],
        correct: "B",
        blankSentence: "[Shall] I help you wash the car, Mum?",
      },
      {
        question: "My brother reads _____ than my sister.",
        options: ["quick", "more quickly", "most quickly"],
        correct: "B",
        blankSentence: "My brother reads [more quickly] than my sister.",
      },
      {
        question: "I went to bed early _____ I was very tired.",
        options: ["because", "so", "than"],
        correct: "A",
        blankSentence: "I went to bed early [because] I was very tired.",
      },
      {
        question: "He plays badminton with his friends _____ Saturdays.",
        options: ["in", "at", "on"],
        correct: "C",
        blankSentence: "He plays badminton with his friends [on] Saturdays.",
      },
      {
        question: "How about _____ to the funfair on Sunday afternoon?",
        options: ["go", "going", "to go"],
        correct: "B",
        blankSentence: "How about [going] to the funfair on Sunday afternoon?",
      },
      {
        question: "A baby cat is _____ a kitten.",
        options: ["called", "calling", "calls"],
        correct: "A",
        blankSentence: "A baby cat is [called] a kitten.",
      },
      {
        question: "What _____ the weather like last weekend?",
        options: ["is", "were", "was"],
        correct: "C",
        blankSentence: "What [was] the weather like last weekend?",
      },
      {
        question: "Daisy is very good _____ playing table tennis.",
        options: ["in", "at", "on"],
        correct: "B",
        blankSentence: "Daisy is very good [at] playing table tennis.",
      },
      {
        question: "Did you see the pirate at the party? — No, I _____.",
        options: ["didn't", "wasn't", "don't"],
        correct: "A",
        blankSentence: "Did you see the pirate at the party? — No, I [didn't].",
      },
    ],
  },
  flyers: {
    titleEn: "A2 Flyers — Grammar & Structures (15 Questions)",
    titleVi: "A2 Flyers — Ngữ pháp & Cấu trúc (15 câu)",
    items: [
      {
        question: "I _____ down the road when I saw my old classmate.",
        options: ["walked", "was walking", "am walking"],
        correct: "B",
        blankSentence: "I [was walking] down the road when I saw my old classmate.",
      },
      {
        question: "Have you _____ been to a circus or a rock concert?",
        options: ["ever", "yet", "just"],
        correct: "A",
        blankSentence: "Have you [ever] been to a circus or a rock concert?",
      },
      {
        question: "Look at those dark clouds! It _____ to rain soon.",
        options: ["will", "is going", "might"],
        correct: "B",
        blankSentence: "Look at those dark clouds! It [is going] to rain soon.",
      },
      {
        question: "That's John's new rucksack, _____?",
        options: ["is it", "doesn't it", "isn't it"],
        correct: "C",
        blankSentence: "That's John's new rucksack, [isn't it]?",
      },
      {
        question: "If it's sunny tomorrow, we _____ swimming in the ocean.",
        options: ["go", "went", "going"],
        correct: "A",
        blankSentence: "If it's sunny tomorrow, we [go] swimming in the ocean.",
      },
      {
        question: "This toy rocket is _____ of wood and metal.",
        options: ["make", "made", "making"],
        correct: "B",
        blankSentence: "This toy rocket is [made] of wood and metal.",
      },
      {
        question: "That delicious smell from the kitchen makes me _____!",
        options: ["hungrily", "hunger", "hungry"],
        correct: "C",
        blankSentence: "That delicious smell from the kitchen makes me [hungry]!",
      },
      {
        question: "_____ we have a picnic in the park this afternoon?",
        options: ["Shall", "Will", "Are"],
        correct: "A",
        blankSentence: "[Shall] we have a picnic in the park this afternoon?",
      },
      {
        question: "I haven't bought my brother's birthday present _____.",
        options: ["just", "yet", "ever"],
        correct: "B",
        blankSentence: "I haven't bought my brother's birthday present [yet].",
      },
      {
        question: "I didn't want to walk home in the rain, _____ I took a taxi.",
        options: ["because", "if", "so"],
        correct: "C",
        blankSentence: "I didn't want to walk home in the rain, [so] I took a taxi.",
      },
      {
        question: "Grandma has forgotten _____ she put her reading glasses.",
        options: ["where", "which", "who"],
        correct: "A",
        blankSentence: "Grandma has forgotten [where] she put her reading glasses.",
      },
      {
        question: "What _____ your new science teacher like?",
        options: ["does", "is", "has"],
        correct: "B",
        blankSentence: "What [is] your new science teacher like?",
      },
      {
        question: "I finished all my homework _____ I played chess with Dad.",
        options: ["before", "during", "until"],
        correct: "A",
        blankSentence: "I finished all my homework [before] I played chess with Dad.",
      },
      {
        question: "Take an umbrella because the bus _____ be late in this storm.",
        options: ["shall", "might", "going"],
        correct: "B",
        blankSentence: "Take an umbrella because the bus [might] be late in this storm.",
      },
      {
        question: "He's _____ eaten his lunch, so he isn't hungry now.",
        options: ["yet", "ever", "just"],
        correct: "C",
        blankSentence: "He's [just] eaten his lunch, so he isn't hungry now.",
      },
    ],
  },
};

function shuffleArray<T>(list: T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function getLevelTag(level: YleLevel, lang: Lang): string {
  switch (level) {
    case "starters":
      return "Pre A1 Starters";
    case "movers":
      return "A1 Movers";
    case "flyers":
      return "A2 Flyers";
    default:
      return lang === "en" ? "Cambridge YLE (All Levels)" : "Cambridge YLE (Tổng hợp)";
  }
}

/**
 * Tạo bộ nội dung 12–15 câu/từ trực tiếp từ Kho Cambridge YLE (không tốn 1 đồng API nào)
 */
export function generateFromYleBank(
  toolId: ToolId,
  categoryOrQuery: string,
  level: YleLevel,
  lang: Lang,
): { title: string; rawInput: string } {
  const levelLabel = getLevelTag(level, lang);
  const cleanQuery = categoryOrQuery.trim().toLowerCase();

  // 1. Trường hợp chọn Kho Ngữ pháp (Grammar Bank)
  const isGrammarMode =
    cleanQuery === "grammar" ||
    cleanQuery.includes("grammar") ||
    cleanQuery.includes("ngữ pháp");

  if (isGrammarMode) {
    let grammarPool: YleGrammarItem[] = [];
    if (level === "starters" || level === "movers" || level === "flyers") {
      grammarPool = [...YLE_GRAMMAR_BANKS[level].items];
    } else {
      grammarPool = [
        ...YLE_GRAMMAR_BANKS.starters.items.slice(0, 5),
        ...YLE_GRAMMAR_BANKS.movers.items.slice(0, 5),
        ...YLE_GRAMMAR_BANKS.flyers.items.slice(0, 5),
      ];
    }

    const picked = shuffleArray(grammarPool).slice(0, 15);
    const title =
      lang === "en"
        ? `Grammar Practice — ${levelLabel} (${picked.length} Questions)`
        : `Luyện Ngữ pháp — ${levelLabel} (${picked.length} câu)`;

    if (toolId === "gameshow" || toolId === "quiz") {
      const lines = picked.map(
        (g) => `${g.question} | ${g.options[0]} | ${g.options[1]} | ${g.options[2]} | ${g.correct}`,
      );
      return { title, rawInput: lines.join("\n") };
    }

    if (toolId === "worksheet") {
      return {
        title,
        rawInput: picked.map((g) => g.blankSentence).join("\n"),
      };
    }

    if (toolId === "exit-ticket") {
      return {
        title,
        rawInput:
          lang === "en"
            ? `1. Write one correct sentence using today's ${levelLabel} grammar structure:\n` +
              `2. Spot and fix the mistake: "${picked[0]?.question.replace("_____", "is")}"\n` +
              `3. Which grammar rule from today's lesson feels easiest for you?`
            : `1. Đặt 1 câu tiếng Anh đúng cấu trúc ngữ pháp ${levelLabel} vừa học:\n` +
              `2. Tìm và sửa lỗi sai trong câu: "${picked[0]?.question.replace("_____", "is")}"\n` +
              `3. Điểm ngữ pháp nào hôm nay em thấy tự tin nhất?`,
      };
    }
  }

  // 2. Trường hợp chọn Chủ đề Từ vựng YLE (Vocabulary Bank)
  const matchedTheme =
    YLE_VOCAB_THEMES.find(
      (t) =>
        t.id === cleanQuery ||
        t.labelEn.toLowerCase().includes(cleanQuery) ||
        t.labelVi.toLowerCase().includes(cleanQuery) ||
        t.keywords.some((kw) => cleanQuery.includes(kw)),
    ) || YLE_VOCAB_THEMES[0];

  // Lọc theo cấp độ Starters / Movers / Flyers; nếu chủ đề nhỏ chưa đủ 14 từ thì bổ sung thêm từ cùng chủ đề ở cấp độ kế cận
  let primaryWords: YleVocabEntry[] =
    level === "all"
      ? [...matchedTheme.words]
      : matchedTheme.words.filter((w) => w.level === level);

  if (primaryWords.length < 14) {
    const others = matchedTheme.words.filter((w) => !primaryWords.includes(w));
    primaryWords = [...primaryWords, ...shuffleArray(others)];
  }

  const targetCount = toolId === "bingo" ? 16 : 14;
  const selectedWords = shuffleArray(primaryWords).slice(0, targetCount);

  const themeName = lang === "en" ? matchedTheme.labelEn : matchedTheme.labelVi;
  const title = `${themeName} — ${levelLabel}`;

  if (toolId === "gameshow" || toolId === "quiz") {
    const lines = selectedWords.map((item) => {
      const distractors = shuffleArray(
        matchedTheme.words.filter((w) => w.word !== item.word).map((w) => w.word),
      ).slice(0, 2);

      const choices = shuffleArray([item.word, ...distractors]);
      const correctIdx = choices.indexOf(item.word);
      const correctLetter = ["A", "B", "C"][correctIdx] || "A";

      return `Which word means: "${item.clue}"? | ${choices[0]} | ${choices[1]} | ${choices[2]} | ${correctLetter}`;
    });

    return { title, rawInput: lines.join("\n") };
  }

  if (toolId === "wheel") {
    return {
      title,
      rawInput: selectedWords.map((w) => w.word).join("\n"),
    };
  }

  if (toolId === "bingo") {
    return {
      title,
      rawInput: selectedWords.map((w) => w.word).join(", "),
    };
  }

  if (toolId === "scramble") {
    return {
      title,
      rawInput: selectedWords
        .map((w) => `${w.word.toUpperCase()} | ${w.clue}`)
        .join("\n"),
    };
  }

  if (toolId === "worksheet") {
    return {
      title,
      rawInput: selectedWords.map((w) => w.sentence).join("\n"),
    };
  }

  // exit-ticket
  return {
    title,
    rawInput:
      lang === "en"
        ? `1. Write three ${levelLabel} words you learned today about "${matchedTheme.labelEn}":\n` +
          `2. Choose one word (${selectedWords
            .slice(0, 3)
            .map((w) => w.word)
            .join(", ")}) and use it in a full sentence:\n` +
          `3. Which activity helped you remember today's vocabulary best?`
        : `1. Viết 3 từ vựng ${levelLabel} em nhớ nhất về chủ đề "${matchedTheme.labelEn}":\n` +
          `2. Chọn một từ (${selectedWords
            .slice(0, 3)
            .map((w) => w.word)
            .join(", ")}) và đặt thành câu hoàn chỉnh:\n` +
          `3. Hoạt động nào giúp em nhớ từ vựng hôm nay nhanh nhất?`,
  };
}