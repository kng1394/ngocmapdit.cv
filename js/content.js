/*
  All website text and the work list live here.
  To add a project: put images in images/work/<id>/ as 01.webp + 01-sm.webp (small),
  02.webp + 02-sm.webp ... then add an entry to the right category below.
*/
window.SITE = {
  name: "Pham Bich Ngoc",
  nickname: "zoune.megumi",
  role: "Senior Graphic Designer",
  location: "Ho Chi Minh City, Vietnam",
  since: 2012,
  tagline: "Key art, illustration, social campaigns and packaging design for film, entertainment and brands.",
  hello: [
    "I'm Pham Bich Ngoc, a graphic designer trained at the Ho Chi Minh City University of Fine Arts.",
    "I turn stories into images people stop to look at: film posters, illustrations, social content and packaging.",
    "Have a project in mind? I'd love to hear about it."
  ],

  contact: {
    email: "pbn.3222@gmail.com",
    phone: "0937 69 3534",
    phoneLink: "tel:+84937693534",
    zaloLink: "https://zalo.me/0937693534",
    facebook: { handle: "zoune.megumi", url: "https://www.facebook.com/zoune.megumi" },
    instagram: { handle: "zoune_megumi", url: "https://www.instagram.com/zoune_megumi" }
  },

  education: {
    years: "2011 — 2016",
    school: "Ho Chi Minh City University of Fine Arts",
    major: "Major: Graphic Design"
  },

  expertise: ["Hand-drawn & Digital Illustration", "Key Art & Poster Design", "Layout & Editorial Design", "Photo Retouching & Compositing", "Brand Identity & Campaign Visuals"],
  tools: [
    { short: "Ai", name: "Illustrator" },
    { short: "Ps", name: "Photoshop" },
    { short: "Lr", name: "Lightroom" },
    { short: "Id", name: "InDesign" }
  ],

  experience: [
    { years: "2020 — 2022", role: "Senior Graphic Designer", company: "Galaxy Play" },
    { years: "2019 — 2020", role: "Senior Graphic Designer", company: "TV Hub Entertainment & Media Group" },
    { years: "2018 — 2019", role: "Senior Graphic Designer", company: "VCHub (Value Commerce Hub)" },
    { years: "2017 — 2018", role: "Graphic Designer", company: "Saigon Cube" },
    { years: "2016 — 2017", role: "Graphic Designer", company: "VM Group (Visual Merchandising)" },
    { years: "2015 — 2016", role: "Graphic Designer", company: "Chodientu.vn" },
    { years: "2014 — 2015", role: "Graphic Designer (Internship)", company: "Mymall.vn" },
    { years: "2012 — 2014", role: "Graphic Designer", company: "CROP Creative" }
  ],

  // Each category is one tab. The tab shows 6 pieces: the 1st image of every project,
  // then the 2nd, and so on. "See all" opens every image of the category.
  categories: [
    {
      id: "poster", title: "Poster",
      projects: [
        { id: "em-va-trinh", type: "KV Poster", title: "Em và Trịnh", client: "Music Video / OST", images: ["01", "02", "03", "04"] },
        { id: "tai-sinh", type: "Film Poster · Teaser & Character", title: "Tái Sinh", client: "Galaxy Play", images: ["01", "02", "03", "04", "05", "06", "07"] },
        { id: "biet-thu-den-long", type: "Film Poster · Teaser & Character", title: "Biệt Thự Đèn Lồng", client: "Galaxy Play", images: ["01", "02", "03", "04", "05", "06", "07"] },
        { id: "thoi-hoa-dai", type: "Film Poster · Teaser & Character", title: "Thời Hoa Dại", client: "Galaxy Play", images: ["01", "02", "03", "04", "05", "06", "07"] },
        { id: "casting-call", type: "Film Poster · Casting Call", title: "Casting Call", client: "Galaxy Play", images: ["01", "02", "03", "04", "05"] }
      ]
    },
    {
      id: "illustration", title: "Illustration",
      projects: [
        { id: "wedding-cards", type: "Illustration", title: "Wedding Cards", client: "Save the Date", images: ["01", "02"] },
        { id: "galaxy-play-illustration", type: "Illustration", title: "Galaxy Play", client: "Galaxy Play", images: ["01", "02", "03", "04", "05", "06"] },
        { id: "ha-ba-hoi-comic", type: "Comic", title: "Hà Bá Hội", client: "Comic series", images: ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "20", "21"] },
        { id: "shark-tank-comic", type: "Comic", title: "Shark Tank Việt Nam", client: "TVHub", images: ["01", "02", "03"] },
        { id: "hanh-ly-tinh-yeu-comic", type: "Comic", title: "Hành Lý Tình Yêu", client: "TVHub", images: ["01", "02", "03"] }
      ]
    },
    {
      id: "event", title: "Event",
      projects: [
        { id: "21-nam-nho-trinh", type: "Event", title: "21 Năm Nhớ Trịnh Công Sơn", client: "Galaxy Play", images: ["01", "02", "03", "04", "05"] },
        { id: "original-series-showcase", type: "Event", title: "Original Series Showcase", client: "Galaxy Play", images: ["01", "02", "03", "04", "05"] }
      ]
    },
    {
      id: "social-media", title: "Social Media",
      projects: [
        { id: "galaxy-play-social", type: "Social Media", title: "Galaxy Play", client: "Galaxy Play", images: ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12", "13", "14"] },
        { id: "shark-tank-social", type: "Banner", title: "Shark Tank Việt Nam", client: "TVHub", images: ["01", "02", "03", "04", "05", "06", "07", "08"] },
        { id: "shark-pham-thanh-hung", type: "Banner", title: "Shark Phạm Thanh Hưng", client: "TVHub", images: ["01", "02", "03", "04", "05"] },
        { id: "blue-venture-award", type: "Banner", title: "Blue Venture Award (BVA)", client: "TVHub", images: ["01", "02", "03", "04", "05"] },
        { id: "hanh-ly-tinh-yeu-social", type: "Banner", title: "Hành Lý Tình Yêu", client: "TVHub", images: ["01", "02", "03"] },
        { id: "moi-tinh-dau-cua-toi", type: "Banner", title: "Mối Tình Đầu Của Tôi", client: "TVHub", images: ["01", "02", "03", "04", "05", "06", "07", "08"] },
        { id: "vchub-social", type: "Social Media", title: "Nấm Tươi Cười", client: "VCHub", images: ["01", "02", "03"] }
      ]
    },
    {
      id: "infographic", title: "Infographic",
      projects: [
        { id: "shark-tank-infographic", type: "Infographic", title: "Shark Tank Việt Nam", client: "TVHub", images: ["01", "02", "03", "04", "05", "06", "07", "08"] }
      ]
    },
    {
      id: "advertisement", title: "Advertisement",
      projects: [
        { id: "the-craft-house", type: "Decoration", title: "The Craft House", client: "The Craft House", images: ["01"] },
        { id: "nam-tuoi-cuoi-leaflet", type: "Leaflet", title: "Nấm Tươi Cười", client: "VCHub", images: ["01", "02", "03"] },
        { id: "nam-tuoi-cuoi-wobbler", type: "Wobbler", title: "Nấm Tươi Cười", client: "VCHub", images: ["01", "02", "03"] },
        { id: "suri-farm", type: "Leaflet", title: "Suri Farm", client: "Suri Farm", images: ["01", "02", "03"] }
      ]
    },
    {
      id: "packaging", title: "Packaging",
      projects: [
        { id: "nestle", type: "Packaging", title: "Bánh Quy Kem Sữa Tươi", client: "Nestlé", images: ["01", "02"] },
        { id: "khom-le-gia", type: "Packaging", title: "Khóm Lê Gia", client: "VCHub", images: ["01", "02", "03", "04", "05"] },
        { id: "everboards", type: "Magnet", title: "Everboards Vietnam", client: "Saigon Cube", images: ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11"] },
        { id: "tiem-banh-hat-tieu", type: "Packaging", title: "Tiệm Bánh Hạt Tiêu", client: "Tiệm Bánh Hạt Tiêu", images: ["01", "02", "03", "04"] }
      ]
    }
  ]
};
