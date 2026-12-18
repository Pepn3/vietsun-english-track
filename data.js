// =====================================================================
//  NỘI DUNG BÀI HỌC – mỗi topic = 1 tuần = 20 từ
//  tue: 10 từ học Thứ 3 · fri: 10 từ học Thứ 6 · speaking: bài nói làm cùng buổi Thứ 6
//  pos: n = danh từ, v = động từ, adj = tính từ, adv = trạng từ
//  order: câu sắp xếp, mỗi từ kèm loại từ: N, V, Adj, Adv, X (khác: đại từ, mạo từ, giới từ…)
//  Muốn thêm tuần mới: copy 1 khối topic, đổi id và nội dung.
// =====================================================================

export const TOPICS = [
  {
    id: "office",
    name: "Office & Work",
    vi: "Văn phòng & Công việc",
    icon: "💼",
    tue: {
      words: [
        { en: "computer", vi: "máy tính", emoji: "💻", pos: "n", level: "A1", ex: "I use my computer every day." },
        { en: "email", vi: "thư điện tử", emoji: "📧", pos: "n", level: "A1", ex: "Please send me an email." },
        { en: "meeting", vi: "cuộc họp", emoji: "👥", pos: "n", level: "A2", ex: "We have a meeting at 9 a.m." },
        { en: "phone", vi: "điện thoại", emoji: "📱", pos: "n", level: "A1", ex: "My phone is on the desk." },
        { en: "calendar", vi: "lịch", emoji: "📅", pos: "n", level: "A2", ex: "Check the calendar for the date." },
        { en: "coffee", vi: "cà phê", emoji: "☕", pos: "n", level: "A1", ex: "I drink coffee in the morning." },
        { en: "chair", vi: "cái ghế", emoji: "🪑", pos: "n", level: "A1", ex: "This chair is very comfortable." },
        { en: "document", vi: "tài liệu", emoji: "📄", pos: "n", level: "B1", ex: "Please read this document carefully." },
        { en: "write", vi: "viết", emoji: "✍️", pos: "v", level: "A1", ex: "I write a report every Friday." },
        { en: "call", vi: "gọi điện", emoji: "📞", pos: "v", level: "A1", ex: "I will call the customer today." },
      ],
      order: [
        "She/X writes/V long/Adj emails/N quickly/Adv",
        "We/X have/V an/X important/Adj meeting/N today/Adv",
        "He/X drinks/V hot/Adj coffee/N slowly/Adv",
      ],
    },
    fri: {
      words: [
        { en: "clock", vi: "đồng hồ", emoji: "⏰", pos: "n", level: "A1", ex: "The clock on the wall is fast." },
        { en: "money", vi: "tiền", emoji: "💰", pos: "n", level: "A1", ex: "We need more money for the project." },
        { en: "team", vi: "đội, nhóm", emoji: "🧑‍🤝‍🧑", pos: "n", level: "A2", ex: "Our team works very hard." },
        { en: "idea", vi: "ý tưởng", emoji: "💡", pos: "n", level: "A2", ex: "That is a great idea!" },
        { en: "send", vi: "gửi", emoji: "📤", pos: "v", level: "A1", ex: "Can you send the file now?" },
        { en: "work", vi: "làm việc", emoji: "💼", pos: "v", level: "A1", ex: "I work in a big company." },
        { en: "quickly", vi: "một cách nhanh chóng", emoji: "⚡", pos: "adv", level: "A2", ex: "She answers emails quickly." },
        { en: "important", vi: "quan trọng", emoji: "❗", pos: "adj", level: "A2", ex: "This meeting is very important." },
        { en: "early", vi: "sớm", emoji: "🌅", pos: "adv", level: "A1", ex: "He comes to the office early." },
        { en: "happy", vi: "vui vẻ", emoji: "😊", pos: "adj", level: "A1", ex: "The customer is very happy." },
      ],
      order: [
        "Our/X team/N works/V very/Adv hard/Adv",
        "The/X happy/Adj customer/N calls/V early/Adv",
        "I/X send/V the/X new/Adj file/N quickly/Adv",
      ],
    },
    speaking: {
      scene: "🏢 👩‍💻 💻 👨‍💼 ☕ 📅",
      prompt: "Describe this office. Who do you see? What are they doing?",
      promptVi: "Mô tả văn phòng này. Bạn thấy ai? Họ đang làm gì?",
      keywords: ["office", "computer", "meeting", "coffee", "work", "team", "busy", "desk"],
      sample: "This is a busy office. A woman is working on her computer. A man is drinking coffee. The team has an important meeting today.",
    },
  },
  {
    id: "food",
    name: "Food & Restaurant",
    vi: "Đồ ăn & Nhà hàng",
    icon: "🍽️",
    tue: {
      words: [
        { en: "apple", vi: "quả táo", emoji: "🍎", pos: "n", level: "A1", ex: "I eat an apple every day." },
        { en: "bread", vi: "bánh mì", emoji: "🍞", pos: "n", level: "A1", ex: "We buy bread at the bakery." },
        { en: "rice", vi: "cơm, gạo", emoji: "🍚", pos: "n", level: "A1", ex: "Vietnamese people eat rice." },
        { en: "water", vi: "nước", emoji: "💧", pos: "n", level: "A1", ex: "Can I have a glass of water?" },
        { en: "menu", vi: "thực đơn", emoji: "📋", pos: "n", level: "A2", ex: "Could I see the menu, please?" },
        { en: "eat", vi: "ăn", emoji: "🍽️", pos: "v", level: "A1", ex: "We eat lunch at noon." },
        { en: "drink", vi: "uống", emoji: "🥤", pos: "v", level: "A1", ex: "I drink tea after dinner." },
        { en: "cook", vi: "nấu ăn", emoji: "👨‍🍳", pos: "v", level: "A1", ex: "My mother can cook very well." },
        { en: "delicious", vi: "ngon", emoji: "😋", pos: "adj", level: "A2", ex: "This pho is delicious!" },
        { en: "hot", vi: "nóng", emoji: "🔥", pos: "adj", level: "A1", ex: "Be careful, the soup is hot." },
      ],
      order: [
        "The/X chef/N cooks/V delicious/Adj soup/N carefully/Adv",
        "We/X eat/V fresh/Adj bread/N happily/Adv",
        "I/X drink/V cold/Adj water/N slowly/Adv",
      ],
    },
    fri: {
      words: [
        { en: "chicken", vi: "thịt gà", emoji: "🍗", pos: "n", level: "A1", ex: "I would like fried chicken." },
        { en: "fish", vi: "cá", emoji: "🐟", pos: "n", level: "A1", ex: "The fish is very fresh." },
        { en: "egg", vi: "quả trứng", emoji: "🥚", pos: "n", level: "A1", ex: "I have an egg for breakfast." },
        { en: "soup", vi: "món súp, canh", emoji: "🍲", pos: "n", level: "A1", ex: "The soup is too salty." },
        { en: "cake", vi: "bánh ngọt", emoji: "🍰", pos: "n", level: "A1", ex: "She makes a chocolate cake." },
        { en: "order", vi: "gọi món, đặt hàng", emoji: "📝", pos: "v", level: "A2", ex: "Are you ready to order?" },
        { en: "pay", vi: "trả tiền", emoji: "💳", pos: "v", level: "A1", ex: "Can I pay by card?" },
        { en: "hungry", vi: "đói", emoji: "🤤", pos: "adj", level: "A1", ex: "I am very hungry now." },
        { en: "sweet", vi: "ngọt", emoji: "🍬", pos: "adj", level: "A1", ex: "This cake is too sweet." },
        { en: "slowly", vi: "một cách chậm rãi", emoji: "🐢", pos: "adv", level: "A2", ex: "Please eat slowly." },
      ],
      order: [
        "The/X hungry/Adj customer/N orders/V quickly/Adv",
        "She/X makes/V a/X sweet/Adj cake/N",
        "They/X pay/V the/X bill/N politely/Adv",
      ],
    },
    speaking: {
      scene: "🍽️ 🍜 🍗 🥗 👨‍🍳 🥤",
      prompt: "Describe this meal. What food do you see? Which food do you like and why?",
      promptVi: "Mô tả bữa ăn này. Có những món gì? Bạn thích món nào, vì sao?",
      keywords: ["food", "chicken", "soup", "delicious", "eat", "drink", "like", "restaurant"],
      sample: "I can see a delicious meal. There is noodle soup, fried chicken and a salad. The chef is very good. I like chicken because it is tasty.",
    },
  },
  {
    id: "travel",
    name: "Travel & Directions",
    vi: "Du lịch & Chỉ đường",
    icon: "✈️",
    tue: {
      words: [
        { en: "airport", vi: "sân bay", emoji: "✈️", pos: "n", level: "A1", ex: "We arrive at the airport early." },
        { en: "hotel", vi: "khách sạn", emoji: "🏨", pos: "n", level: "A1", ex: "Our hotel is near the beach." },
        { en: "ticket", vi: "vé", emoji: "🎫", pos: "n", level: "A1", ex: "I need a ticket to Da Nang." },
        { en: "map", vi: "bản đồ", emoji: "🗺️", pos: "n", level: "A1", ex: "Can you show me on the map?" },
        { en: "passport", vi: "hộ chiếu", emoji: "🛂", pos: "n", level: "A2", ex: "Please show your passport." },
        { en: "taxi", vi: "xe taxi", emoji: "🚕", pos: "n", level: "A1", ex: "Let's take a taxi to the hotel." },
        { en: "suitcase", vi: "va li", emoji: "🧳", pos: "n", level: "A2", ex: "My suitcase is very heavy." },
        { en: "travel", vi: "đi du lịch", emoji: "🌍", pos: "v", level: "A1", ex: "I love to travel with friends." },
        { en: "visit", vi: "tham quan, thăm", emoji: "📸", pos: "v", level: "A1", ex: "Many tourists visit Hoi An." },
        { en: "beautiful", vi: "đẹp", emoji: "🌸", pos: "adj", level: "A1", ex: "Ha Long Bay is beautiful." },
      ],
      order: [
        "The/X friendly/Adj driver/N drives/V carefully/Adv",
        "I/X carry/V a/X heavy/Adj suitcase/N",
        "We/X book/V a/X cheap/Adj hotel/N online/Adv",
      ],
    },
    fri: {
      words: [
        { en: "beach", vi: "bãi biển", emoji: "🏖️", pos: "n", level: "A1", ex: "The beach is clean and quiet." },
        { en: "mountain", vi: "núi", emoji: "⛰️", pos: "n", level: "A1", ex: "We climb the mountain in summer." },
        { en: "train", vi: "tàu hoả", emoji: "🚆", pos: "n", level: "A1", ex: "The train leaves at 8 p.m." },
        { en: "bus", vi: "xe buýt", emoji: "🚌", pos: "n", level: "A1", ex: "Take the bus number 5." },
        { en: "left", vi: "bên trái", emoji: "⬅️", pos: "adv", level: "A1", ex: "Turn left at the corner." },
        { en: "right", vi: "bên phải", emoji: "➡️", pos: "adv", level: "A1", ex: "Turn right after the bridge." },
        { en: "cheap", vi: "rẻ", emoji: "🪙", pos: "adj", level: "A1", ex: "This hotel is cheap and clean." },
        { en: "expensive", vi: "đắt", emoji: "💎", pos: "adj", level: "A2", ex: "The tickets are too expensive." },
        { en: "arrive", vi: "đến nơi", emoji: "🏁", pos: "v", level: "A2", ex: "What time does the plane arrive?" },
        { en: "carefully", vi: "một cách cẩn thận", emoji: "⚠️", pos: "adv", level: "A2", ex: "Please drive carefully." },
      ],
      order: [
        "The/X fast/Adj train/N arrives/V early/Adv",
        "They/X climb/V the/X high/Adj mountain/N slowly/Adv",
        "She/X walks/V to/X the/X quiet/Adj beach/N",
      ],
    },
    speaking: {
      scene: "🏖️ 🌴 ☀️ 🧳 🚕 🏨",
      prompt: "Talk about your dream trip. Where do you go? How do you travel? What do you do there?",
      promptVi: "Kể về chuyến đi mơ ước. Bạn đi đâu? Đi bằng gì? Làm gì ở đó?",
      keywords: ["travel", "beach", "hotel", "taxi", "beautiful", "visit", "sun", "go"],
      sample: "I want to travel to a beautiful beach. I go by plane and then take a taxi to the hotel. I swim in the sea and visit the old town.",
    },
  },
  {
    id: "client",
    name: "Meeting Foreign Clients",
    vi: "Gặp khách hàng nước ngoài",
    icon: "🤝",
    tue: {
      words: [
        { en: "client", vi: "khách hàng", emoji: "🧑‍💼", pos: "n", level: "A2", ex: "Our client comes from Japan." },
        { en: "product", vi: "sản phẩm", emoji: "📦", pos: "n", level: "A2", ex: "This product is very popular." },
        { en: "price", vi: "giá", emoji: "💲", pos: "n", level: "A1", ex: "The price includes shipping." },
        { en: "contract", vi: "hợp đồng", emoji: "📜", pos: "n", level: "B1", ex: "Please sign the contract here." },
        { en: "deadline", vi: "hạn chót", emoji: "⏳", pos: "n", level: "B1", ex: "The deadline is next Monday." },
        { en: "quality", vi: "chất lượng", emoji: "⭐", pos: "n", level: "B1", ex: "We always check the quality." },
        { en: "introduce", vi: "giới thiệu", emoji: "🙋", pos: "v", level: "A2", ex: "Let me introduce myself." },
        { en: "explain", vi: "giải thích", emoji: "🗣️", pos: "v", level: "A2", ex: "Could you explain the plan again?" },
        { en: "agree", vi: "đồng ý", emoji: "👍", pos: "v", level: "A2", ex: "I agree with your idea." },
        { en: "professional", vi: "chuyên nghiệp", emoji: "👔", pos: "adj", level: "B1", ex: "She is a professional designer." },
      ],
      order: [
        "We/X sell/V excellent/Adj products/N worldwide/Adv",
        "The/X professional/Adj manager/N explains/V clearly/Adv",
        "I/X introduce/V our/X new/Adj product/N proudly/Adv",
      ],
    },
    fri: {
      words: [
        { en: "discount", vi: "giảm giá", emoji: "🔖", pos: "n", level: "B1", ex: "Can you give us a discount?" },
        { en: "feedback", vi: "phản hồi, góp ý", emoji: "💬", pos: "n", level: "B1", ex: "Thank you for your feedback." },
        { en: "schedule", vi: "lịch trình", emoji: "🗓️", pos: "n", level: "B1", ex: "Let's check the schedule for next week." },
        { en: "invoice", vi: "hoá đơn", emoji: "🧾", pos: "n", level: "B1", ex: "I will send the invoice today." },
        { en: "negotiate", vi: "đàm phán", emoji: "🤝", pos: "v", level: "B1", ex: "We negotiate the price with the client." },
        { en: "deliver", vi: "giao hàng", emoji: "🚚", pos: "v", level: "A2", ex: "We deliver the goods on time." },
        { en: "improve", vi: "cải thiện", emoji: "📈", pos: "v", level: "B1", ex: "We want to improve our service." },
        { en: "confident", vi: "tự tin", emoji: "💪", pos: "adj", level: "B1", ex: "Be confident when you speak English." },
        { en: "reliable", vi: "đáng tin cậy", emoji: "🔒", pos: "adj", level: "B1", ex: "They are a reliable partner." },
        { en: "politely", vi: "một cách lịch sự", emoji: "🙇", pos: "adv", level: "B1", ex: "Always answer clients politely." },
      ],
      order: [
        "We/X deliver/V good/Adj products/N quickly/Adv",
        "The/X confident/Adj speaker/N answers/V politely/Adv",
        "They/X negotiate/V a/X fair/Adj price/N",
      ],
    },
    speaking: {
      scene: "🧑‍💼 🤝 👩‍💼 📦 📜 💲",
      prompt: "You meet a foreign client. Introduce yourself, your company and your product.",
      promptVi: "Bạn gặp một khách hàng nước ngoài. Giới thiệu bản thân, công ty và sản phẩm.",
      keywords: ["name", "introduce", "company", "product", "price", "quality", "client", "thank"],
      sample: "Hello, my name is Linh. Let me introduce our company. We make high quality products at a good price. Thank you for meeting me today.",
    },
  },
];

export const POS_INFO = {
  n: { label: "Danh từ", short: "N", cls: "pos-n" },
  v: { label: "Động từ", short: "V", cls: "pos-v" },
  adj: { label: "Tính từ", short: "Adj", cls: "pos-adj" },
  adv: { label: "Trạng từ", short: "Adv", cls: "pos-adv" },
  x: { label: "Từ khác (đại từ, mạo từ, giới từ…)", short: "•", cls: "pos-x" },
};
