
/* AQUENIX STOREFRONT
   Homepage, category pages and individual product pages
   Correct uploaded image paths
   Visible Home and Back navigation
   Existing cart and OTP integration preserved
*/

(() => {
  "use strict";

  const PRODUCT_FALLBACK = "assets/product-image-fallback.svg";
  const CATEGORY_FALLBACK = "assets/category-image-fallback.svg";

  const products = {
    "01": { name:"Foaming Handwash", category:"Personal Care", image:"assets/Foaming Handwash.png", description:"AQUENIX Foaming Handwash development-stage product concept. Final formulation, product instructions and packaging specifications remain under validation.", format:"250 ml slim rounded bottle with black foaming pump; tablet + water refill concept." },
    "02": { name:"Floor Cleaner", category:"Home Care", image:"assets/Floor Cleaner.png", description:"AQUENIX Floor Cleaner development-stage product concept. Final formulation, product instructions and packaging specifications remain under validation.", format:"1 L wide rectangular ergonomic bottle with a stable base and black measuring cap; tablet + water refill concept." },
    "03": { name:"Toilet Cleaner", category:"Home Care", image:"assets/Toilet Cleaner.png", description:"AQUENIX Toilet Cleaner development-stage product concept. Final formulation, product instructions and packaging specifications remain under validation.", format:"500 ml angled-neck toilet bottle with black precision angled nozzle; tablet + water refill concept." },
    "04": { name:"Bathroom Cleaner", category:"Home Care", image:"assets/Bathroom Cleaner.png", description:"AQUENIX Bathroom Cleaner development-stage product concept. Final formulation, product instructions and packaging specifications remain under validation.", format:"500 ml finger-shaped precision bottle; 218 mm × 93 mm × 51 mm; black trigger; tablet + water refill concept." },
    "05": { name:"Glass & Mirror Cleaner", category:"Home Care", image:"assets/Glass Cleaner.png", description:"AQUENIX Glass & Mirror Cleaner development-stage product concept. Final formulation, product instructions and packaging specifications remain under validation.", format:"500 ml finger-shaped precision bottle; 218 mm × 93 mm × 51 mm; black fine-mist trigger; tablet + water refill concept." },
    "06": { name:"Kitchen Cleaner", category:"Kitchen Care", image:"assets/Kitchen Cleaner.png", description:"AQUENIX Kitchen Cleaner development-stage product concept. Final formulation, product instructions and packaging specifications remain under validation.", format:"500 ml compact broad-shoulder spray bottle with black trigger; tablet + water refill concept." },
    "07": { name:"Multi-Surface Cleaner", category:"Home Care", image:"assets/Multi-Surface Cleaner.png", description:"AQUENIX Multi-Surface Cleaner development-stage product concept. Final formulation, product instructions and packaging specifications remain under validation.", format:"500 ml finger-shaped precision bottle; 218 mm × 93 mm × 51 mm; black trigger; tablet + water refill concept." },
    "08": { name:"Dishwash", category:"Kitchen Care", image:"assets/Dishwash.png", description:"AQUENIX Dishwash development-stage product concept. Final formulation, product instructions and packaging specifications remain under validation.", format:"500 ml curved squeeze bottle with narrow dispensing neck and black flip-top; tablet + water refill concept." },
    "09": { name:"Tap/Limescale Cleaner", category:"Home Care", image:"assets/Tap Limescale Cleaner.png", description:"AQUENIX Tap/Limescale Cleaner development-stage product concept. Final formulation, product instructions and packaging specifications remain under validation.", format:"500 ml finger-shaped precision bottle; 218 mm × 93 mm × 51 mm; black precision trigger; tablet + water refill concept." },
    "10": { name:"Laundry Detergent", category:"Laundry Care", image:"assets/Laundry Detergent.png", description:"AQUENIX Laundry Detergent development-stage product concept. Final formulation, product instructions and packaging specifications remain under validation.", format:"1 L broad rectangular bottle with integrated handle and black measuring cap; tablet + water refill concept." },
    "11": { name:"Air Freshener", category:"Air Care", image:"assets/Air Freshener.png", description:"AQUENIX Air Freshener development-stage product concept. Final formulation, product instructions and packaging specifications remain under validation.", format:"250–500 ml tall slim cylindrical bottle with black fine-mist sprayer; fragrance and final refill dose remain under development." },
    "12": { name:"Odour Eliminator", category:"Air Care", image:"assets/Odor Eliminater.png", description:"AQUENIX Odour Eliminator development-stage product concept. Final formulation, product instructions and packaging specifications remain under validation.", format:"250–500 ml compact rounded-rectangle bottle with black fine-mist trigger; final refill dose remains under development." },
    "13": { name:"Washing-machine Cleaner", category:"Laundry Care", image:"assets/product-13-washing-machine-cleaner.svg", description:"AQUENIX Washing-machine Cleaner development-stage product concept. Final formulation, product instructions and packaging specifications remain under validation.", format:"250–500 ml short wide cylindrical bottle with black screw cap; tablet dose and instructions remain under development." },
    "14": { name:"Stain Remover", category:"Laundry Care", image:"assets/Stain Remover.png", description:"AQUENIX Stain Remover development-stage product concept. Final formulation, product instructions and packaging specifications remain under validation.", format:"500 ml finger-shaped precision bottle; 218 mm × 93 mm × 51 mm; black trigger; tablet + water refill concept." },
    "15": { name:"Vehicle Cleaner", category:"Vehicle Care", image:"assets/Car Shampoo.png", description:"AQUENIX Vehicle Cleaner development-stage product concept. Final formulation, product instructions and packaging specifications remain under validation.", format:"500 ml ergonomic grip-sided bottle with black adjustable trigger; tablet + water refill concept." }
  };

  const categories = [
    { name:"Personal Care", image:"assets/category-personal-care.jpg", note:"1 product", description:"Everyday hand-care concepts for your wash area.", active:true },
    { name:"Home Care", image:"assets/category-home-care.jpg", note:"6 products", description:"Floor, toilet, bathroom and surface-cleaning concepts for everyday home care.", active:true },
    { name:"Kitchen Care", image:"assets/category-kitchen-care.jpg", note:"2 products", description:"Cleaning concepts for kitchen surfaces and dishwashing.", active:true },
    { name:"Laundry Care", image:"assets/category-laundry-care.jpg", note:"3 products", description:"Laundry and washing-machine care concepts for your home.", active:true },
    { name:"Air Care", image:"assets/category-air-care.jpg", note:"2 products", description:"Air-freshening and odour-care concepts for indoor spaces.", active:true },
    { name:"Vehicle Care", image:"assets/category-vehicle-care.jpg", note:"1 product", description:"A vehicle-cleaning concept for your car-care routine.", active:true }
  ];

  function setImageWithFallback(image, src, fallback, alt) {
    image.alt = alt;
    image.loading = "lazy";
    image.decoding = "async";
    image.addEventListener("error", () => {
      if (image.dataset.fallbackApplied) {
        image.hidden = true;
        return;
      }
      image.dataset.fallbackApplied = "true";
      image.src = fallback;
    });
    image.src = src;
  }

  const style = document.createElement("style");

  style.textContent = `
    /* Respect the HTML hidden attribute even on elements with custom display styles. */
    [hidden] {
      display: none !important;
    }

    body.aq-shopping-mode main > section:not(#products),
    body.aq-shopping-mode .proof,
    body.aq-shopping-mode footer {
      display: none !important;
    }

    body.aq-shopping-mode.aq-home-view main > .hero {
      display: block !important;
    }

    body.aq-shopping-mode.aq-home-view .proof {
      display: block !important;
    }

    body.aq-shopping-mode #products {
      min-height: 65vh;
      padding: 34px 0 55px;
      background: #f5f8f7;
    }

    /* Category-specific environment backgrounds */
    body.aq-shopping-mode.aq-bg-personal-care #products,
    body.aq-shopping-mode.aq-bg-home-care #products,
    body.aq-shopping-mode.aq-bg-kitchen-care #products,
    body.aq-shopping-mode.aq-bg-laundry-care #products,
    body.aq-shopping-mode.aq-bg-air-care #products,
    body.aq-shopping-mode.aq-bg-vehicle-care #products {
      background-size: cover;
      background-position: center center;
      background-repeat: no-repeat;
      background-attachment: scroll;
      transition: background-image .25s ease;
    }

    body.aq-shopping-mode.aq-bg-personal-care #products {
      background-image: linear-gradient(90deg,rgba(248,252,253,.90),rgba(248,252,253,.74)),url("assets/category-bg-personal-care.svg");
    }
    body.aq-shopping-mode.aq-bg-home-care #products {
      background-image: linear-gradient(90deg,rgba(248,250,247,.90),rgba(248,250,247,.72)),url("assets/category-bg-home-care.svg");
    }
    body.aq-shopping-mode.aq-bg-kitchen-care #products {
      background-image: linear-gradient(90deg,rgba(248,252,250,.91),rgba(248,252,250,.76)),url("assets/category-bg-kitchen-care.svg");
    }
    body.aq-shopping-mode.aq-bg-laundry-care #products {
      background-image: linear-gradient(90deg,rgba(247,251,252,.91),rgba(247,251,252,.75)),url("assets/category-bg-laundry-care.svg");
    }
    body.aq-shopping-mode.aq-bg-air-care #products {
      background-image: linear-gradient(90deg,rgba(248,252,249,.90),rgba(248,252,249,.72)),url("assets/category-bg-air-care.svg");
    }
    body.aq-shopping-mode.aq-bg-vehicle-care #products {
      background-image: linear-gradient(90deg,rgba(247,251,253,.91),rgba(247,251,253,.75)),url("assets/category-bg-vehicle-care.svg");
    }

    body.aq-shopping-mode .aq-detail {
      background: rgba(255,255,255,.94);
      backdrop-filter: blur(5px);
    }

    body.aq-shopping-mode .products li,
    body.aq-shopping-mode .aq-category-card {
      background: rgba(255,255,255,.96);
    }

    @media (max-width: 760px) {
      body.aq-shopping-mode.aq-bg-personal-care #products,
      body.aq-shopping-mode.aq-bg-home-care #products,
      body.aq-shopping-mode.aq-bg-kitchen-care #products,
      body.aq-shopping-mode.aq-bg-laundry-care #products,
      body.aq-shopping-mode.aq-bg-air-care #products,
      body.aq-shopping-mode.aq-bg-vehicle-care #products {
        background-position: center top;
      }
    }

    body.aq-shopping-mode #products > .wrap {
      width: min(1160px, calc(100% - 36px));
      margin: auto;
    }

    .aq-categories[hidden],
    .aq-listing[hidden],
    .aq-detail[hidden],
    .products[hidden],
    .products li[hidden],
    .aq-section-heading[hidden] {
      display: none !important;
    }

    .aq-section-heading {
      text-align: left;
      margin: 5px 0 24px;
    }

    .aq-section-heading h2 {
      color: #073b78;
      font-size: clamp(28px, 4vw, 40px);
      margin: 8px 0;
    }

    .aq-section-heading p {
      color: #687a74;
      max-width: 650px;
    }

    .aq-categories {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 18px;
      margin: 20px 0;
    }

    .aq-category-card {
      padding: 0;
      border: 1px solid #e0e9e5;
      border-radius: 18px;
      overflow: hidden;
      background: white;
      text-align: left;
      cursor: pointer;
      box-shadow: 0 8px 24px #102c3810;
      transition: transform .2s, box-shadow .2s;
    }

    .aq-category-card:hover {
      transform: translateY(-3px);
      box-shadow: 0 12px 28px #102c3820;
    }

    .aq-category-card:disabled {
      cursor: default;
      opacity: .7;
    }

    .aq-category-card img {
      width: 100%;
      height: 190px;
      object-fit: contain; background:#f4f8fb;
      display: block;
    }

    .aq-category-card strong {
      display: block;
      padding: 13px 14px 3px;
      color: #073b78;
      font-size: 16px;
    }

    .aq-category-card small {
      display: block;
      padding: 3px 14px 15px;
      color: #687a74;
    }

    .aq-home-category-title {
      margin: 30px 0 12px;
      color: #073b78;
      font-size: clamp(23px, 3vw, 30px);
      text-align: center;
    }

    .aq-home-category-lead {
      margin: 0 auto 20px;
      max-width: 720px;
      text-align: center;
      color: #687a74;
    }

    .aq-category-card em {
      display: block;
      padding: 0 14px 14px;
      color: #61756e;
      font-size: 12px;
      font-style: normal;
      line-height: 1.45;
    }

    .aq-refill-intro {
      margin: 34px 0 10px;
      padding: clamp(22px, 4vw, 38px);
      border: 1px solid #d8e9ee;
      border-radius: 22px;
      background: linear-gradient(120deg,#f1faff,#f5fbf4);
      box-shadow: 0 10px 28px #073b780d;
    }

    .aq-refill-intro h3 {
      margin: 0 0 8px;
      color: #073b78;
      font-size: clamp(23px, 3vw, 31px);
    }

    .aq-refill-intro > p {
      margin: 0;
      max-width: 760px;
      color: #5e716b;
    }

    .aq-refill-grid {
      display: grid;
      grid-template-columns: repeat(3,minmax(0,1fr));
      gap: 14px;
      margin-top: 22px;
    }

    .aq-refill-step {
      padding: 18px;
      border-radius: 15px;
      background: rgba(255,255,255,.88);
      border: 1px solid #e0ece8;
    }

    .aq-refill-step b {
      display: block;
      color: #087ac0;
      margin-bottom: 6px;
    }

    .aq-refill-step span {
      display: block;
      color: #586c65;
      font-size: 14px;
    }

    .aq-refill-note {
      margin-top: 16px !important;
      font-size: 12px;
      color: #7a8983 !important;
    }

    .aq-category-description {
      max-width: 740px;
      margin: 0 0 18px;
      color: #687a74;
      line-height: 1.65;
    }

    .aq-starter-showcase {
      display: grid;
      grid-template-columns: minmax(0,1fr) minmax(0,1.15fr);
      gap: clamp(20px,4vw,42px);
      align-items: center;
      margin: 26px 0 12px;
      padding: clamp(20px,4vw,36px);
      border: 1px solid #d9e9e5;
      border-radius: 22px;
      background: linear-gradient(115deg,#f0f8ff,#f7fbf5);
      box-shadow: 0 10px 28px #073b780d;
    }

    .aq-starter-visual {
      min-height: 290px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 14px;
      border-radius: 17px;
      background: rgba(255,255,255,.8);
    }

    .aq-starter-visual img {
      display: block;
      width: 100%;
      height: 300px;
      object-fit: contain;
    }

    .aq-starter-copy h3 {
      margin: 10px 0;
      color: #073b78;
      font-size: clamp(25px,3vw,34px);
    }

    .aq-starter-copy p {
      color: #5e716b;
      line-height: 1.7;
    }

    .aq-starter-tag {
      display: inline-block;
      padding: 7px 12px;
      border-radius: 20px;
      background: #fff4d9;
      border: 1px solid #ead9ad;
      color: #775d20;
      font-size: 12px;
      font-weight: 700;
    }

    .aq-starter-points {
      display: grid;
      gap: 9px;
      margin: 16px 0;
      padding: 0;
      list-style: none;
    }

    .aq-starter-points li {
      color: #34574e;
      line-height: 1.5;
    }

    .aq-starter-points li::before {
      content: "✓";
      color: #398d25;
      font-weight: 800;
      margin-right: 9px;
    }

    .aq-starter-cta {
      display: inline-block;
      padding: 13px 20px;
      border: 0;
      border-radius: 25px;
      background: #073b78;
      color: #fff;
      font: inherit;
      font-weight: 700;
      cursor: pointer;
    }

    .aq-starter-cta:hover {
      background: #087ac0;
    }

    .aq-starter-disclaimer {
      margin-top: 13px !important;
      font-size: 12px;
      color: #7a8983 !important;
    }

    .aq-navigation {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin: 0 0 20px;
    }

    .aq-back,
    .aq-home-button {
      display: inline-block;
      padding: 11px 19px;
      border: 1px solid #073b78;
      border-radius: 25px;
      background: white;
      color: #073b78;
      font-size: 14px;
      font-weight: 700;
      cursor: pointer;
    }

    .aq-home-button {
      background: #073b78;
      color: white;
    }

    .aq-home-button:hover {
      background: #087AC0;
      color: white;
    }

    .aq-back:hover {
      background: #eaf3f0;
    }

    .aq-store-title {
      color: #073b78;
      font-size: 32px;
      margin: 0 0 5px;
    }

    .aq-store-subtitle {
      color: #687a74;
      margin: 0 0 18px;
    }

    .aq-store-search {
      width: 100%;
      max-width: 430px;
      padding: 13px 17px;
      border: 1px solid #cbd9d5;
      border-radius: 25px;
      margin: 5px 0 22px;
      font: inherit;
      background: white;
    }

    .products {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 20px;
      list-style: none;
      padding: 0;
      margin: 10px 0 25px;
    }

    .products li {
      cursor: pointer;
    }

    .products li.aq-clickable-product:focus-visible {
      outline: 3px solid #087AC0;
      outline-offset: 3px;
    }

    .products .aq-product-actions {
      display: none !important;
    }

    .aq-detail {
      width: 100%;
      background: white;
      border: 1px solid #e0e9e5;
      border-radius: 22px;
      padding: 28px;
      margin: 0 auto;
      box-shadow: 0 8px 30px #102c3810;
    }

    .aq-detail-grid {
      display: grid;
      grid-template-columns: 1.1fr .9fr;
      gap: 40px;
      align-items: center;
      min-height: 480px;
    }

    .aq-detail-image-wrap {
      width: 100%;
      min-height: 390px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f4f8f6;
      border-radius: 18px;
      overflow: hidden;
    }

    .aq-detail-image {
      width: 100%;
      height: 430px;
      max-height: 62vh;
      object-fit: contain;
      object-position: center;
      background: #f4f8fb;
      display: block;
    }

    .aq-detail-info {
      padding: 12px 5px;
    }

    .aq-detail-category {
      display: inline-block;
      background: #e8f1ed;
      color: #073b78;
      padding: 7px 13px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 700;
      margin: 5px 0 12px;
    }

    .aq-detail h3 {
      color: #073b78;
      font-size: clamp(27px, 4vw, 39px);
      line-height: 1.2;
      margin: 8px 0 15px;
    }

    .aq-detail-description {
      color: #566a63;
      font-size: 16px;
      line-height: 1.8;
      margin: 12px 0;
    }

    .aq-detail-format {
      color: #073b78;
      background: #f1f7f4;
      border-left: 4px solid #087AC0;
      padding: 13px 15px;
      border-radius: 5px;
      margin: 20px 0;
      font-size: 14px;
    }

    .aq-detail-status {
      display: inline-block;
      color: #80652b;
      background: #fff7e6;
      border: 1px solid #eee0bd;
      border-radius: 20px;
      padding: 7px 12px;
      font-size: 12px;
      margin: 5px 0;
    }

    .aq-detail-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin-top: 25px;
    }

    .aq-detail-actions button {
      flex: 1;
      min-width: 145px;
      padding: 15px 18px;
      border-radius: 10px;
      border: 1px solid #073b78;
      cursor: pointer;
      font-size: 15px;
      font-weight: 750;
    }

    .aq-detail-starter {
      background: #073b78;
      color: white;
    }

    .aq-detail-starter:hover {
      background: #087AC0;
    }

    .aq-detail-refill {
      background: white;
      color: #073b78;
    }

    .aq-detail-refill:disabled {
      opacity: .45;
      cursor: not-allowed;
      background: #eee;
      color: #666;
      border-color: #aaa;
    }

    .aq-detail-small-note {
      color: #84918c;
      font-size: 12px;
      margin-top: 18px;
    }

    .aq-no-results {
      color: #687a74;
      padding: 25px 0;
    }

    @media (max-width: 760px) {
      body.aq-shopping-mode #products {
        min-height: 65vh;
        padding: 22px 0 35px;
      }

      .aq-categories {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
      }

      .aq-category-card img {
        height: 145px;
      }

      .aq-category-card strong {
        font-size: 14px;
      }

      .aq-refill-grid {
        grid-template-columns: 1fr;
      }

      .aq-refill-intro {
        margin-top: 24px;
      }

      .aq-starter-showcase {
        grid-template-columns: 1fr;
        gap: 14px;
        margin-top: 22px;
      }

      .aq-starter-visual {
        min-height: 220px;
      }

      .aq-starter-visual img {
        height: 230px;
      }

      .products {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
      }

      .aq-detail {
        padding: 14px;
        border-radius: 16px;
      }

      .aq-detail-grid {
        grid-template-columns: 1fr;
        gap: 15px;
        min-height: 0;
      }

      .aq-detail-image-wrap {
        min-height: 250px;
      }

      .aq-detail-image {
        height: 290px;
      }

      .aq-detail-info {
        padding: 5px;
      }

      .aq-detail h3 {
        font-size: 27px;
      }

      .aq-detail-description {
        font-size: 14px;
      }

      .aq-detail-actions {
        flex-direction: column;
      }

      .aq-detail-actions button {
        width: 100%;
      }

      .aq-store-title {
        font-size: 27px;
      }
    }

    @media (max-width: 370px) {
      .aq-categories,
      .products {
        grid-template-columns: 1fr;
      }

      .aq-category-card img {
        height: 180px;
      }
    }
  `;

  document.head.appendChild(style);

  function setCategoryBackground(category) {
    const classes = [
      "aq-bg-personal-care",
      "aq-bg-home-care",
      "aq-bg-kitchen-care",
      "aq-bg-laundry-care",
      "aq-bg-air-care",
      "aq-bg-vehicle-care"
    ];
    document.body.classList.remove(...classes);
    const key = String(category || "")
      .toLowerCase()
      .replace(/[^a-z]+/g, "-")
      .replace(/^-|-$/g, "");
    if (classes.includes("aq-bg-" + key)) {
      document.body.classList.add("aq-bg-" + key);
    }
  }

  function start() {
    const section = document.querySelector("#products .wrap");
    const list = document.querySelector(".products");
    const sectionHeading = section?.querySelector(".section-heading");

    if (!section || !list || !sectionHeading) {
      console.error("AQUENIX: Product section not found.");
      return;
    }

    sectionHeading.classList.add("aq-section-heading");

    let oldNav = document.getElementById("aq-category-area");

    if (!oldNav) {
      oldNav = document.createElement("div");
      oldNav.id = "aq-category-area";
      section.appendChild(oldNav);
    }

    oldNav.style.display = "none";

    const cards = [...list.querySelectorAll("li")];

    cards.forEach(card => {
      const number = card.querySelector(".product-number");
      const match = number?.textContent.match(/\d{2}/);
      const id = match?.[0];
      const item = products[id];

      if (!item) {
        card.hidden = true;
        return;
      }

      card.dataset.productId = id;
      card.dataset.category = item.category;
      card.dataset.productName = item.name.toLowerCase();

      const title = card.querySelector(".product-name");
      if (title) title.textContent = item.name;

      const image = card.querySelector(".product-image");

      if (image) {
        setImageWithFallback(image, item.image, PRODUCT_FALLBACK, "AQUENIX " + item.name + " development concept bottle");
      }

      card.classList.add("aq-clickable-product");
      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", "View " + item.name);
      card.hidden = true;
    });

    // Homepage category discovery and refill-first introduction

    const categoryTitle = document.createElement("h3");
    categoryTitle.className = "aq-home-category-title";
    categoryTitle.textContent = "Shop by Category";

    const categoryLead = document.createElement("p");
    categoryLead.className = "aq-home-category-lead";
    categoryLead.textContent = "Explore cleaning and home-care concepts by the spaces and routines they are designed for.";

    const categoryGrid = document.createElement("div");
    categoryGrid.className = "aq-categories";

    categories.forEach(item => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "aq-category-card";
      button.disabled = !item.active;

      const image = document.createElement("img");
      setImageWithFallback(image, item.image, CATEGORY_FALLBACK, item.name + " category concept");

      const title = document.createElement("strong");
      title.textContent = item.name;

      const note = document.createElement("small");
      note.textContent = item.note;

      const description = document.createElement("em");
      description.textContent = item.description;

      button.append(image, title, note, description);

      if (item.active) {
        button.addEventListener("click", () => {
          navigate({ view: "category", category: item.name });
        });
      }

      categoryGrid.appendChild(button);
    });

    section.insertBefore(categoryGrid, oldNav);
    section.insertBefore(categoryLead, categoryGrid);
    section.insertBefore(categoryTitle, categoryLead);

    const refillIntro = document.createElement("section");
    refillIntro.className = "aq-refill-intro";
    refillIntro.setAttribute("aria-labelledby", "aq-refill-heading");

    const refillHeading = document.createElement("h3");
    refillHeading.id = "aq-refill-heading";
    refillHeading.textContent = "A simpler way to refill";

    const refillLead = document.createElement("p");
    refillLead.textContent = "AQUENIX is developing a refill-first cleaning concept built around a reusable bottle and a matching concentrated refill. The final product instructions will be shared after validation.";

    const refillGrid = document.createElement("div");
    refillGrid.className = "aq-refill-grid";

    [
      ["01 · Choose your starter kit", "Begin with a planned reusable bottle and its matching product refill."],
      ["02 · Prepare when validated", "Follow the final product-specific instructions supplied with the approved refill."],
      ["03 · Refill again", "Keep and reuse your bottle, then choose the matching refill when it becomes available."]
    ].forEach(([heading, body]) => {
      const step = document.createElement("div");
      step.className = "aq-refill-step";
      const title = document.createElement("b");
      title.textContent = heading;
      const text = document.createElement("span");
      text.textContent = body;
      step.append(title, text);
      refillGrid.appendChild(step);
    });

    const refillNote = document.createElement("p");
    refillNote.className = "aq-refill-note";
    refillNote.textContent = "Starter-kit and refill packaging are development concepts only. Product availability, final contents, formulations and instructions are not yet confirmed.";

    refillIntro.append(refillHeading, refillLead, refillGrid, refillNote);
    section.insertBefore(refillIntro, oldNav);

    // Starter Kit concept showcase (development-stage, not a live offer)
    const starterShowcase = document.createElement("section");
    starterShowcase.className = "aq-starter-showcase";
    starterShowcase.setAttribute("aria-labelledby", "aq-starter-heading");

    const starterVisual = document.createElement("div");
    starterVisual.className = "aq-starter-visual";
    const starterImage = document.createElement("img");
    setImageWithFallback(
      starterImage,
      products["02"].image,
      PRODUCT_FALLBACK,
      "AQUENIX Floor Cleaner bottle concept"
    );
    starterVisual.appendChild(starterImage);

    const starterCopy = document.createElement("div");
    starterCopy.className = "aq-starter-copy";

    const starterTag = document.createElement("span");
    starterTag.className = "aq-starter-tag";
    starterTag.textContent = "STARTER KIT · DEVELOPMENT CONCEPT";

    const starterHeading = document.createElement("h3");
    starterHeading.id = "aq-starter-heading";
    starterHeading.textContent = "Start with a bottle. Build a refill habit.";

    const starterDescription = document.createElement("p");
    starterDescription.textContent =
      "The AQUENIX Starter Kit is being developed around a reusable bottle and matching concentrated refills, designed to make a refill-first cleaning routine easier to adopt.";

    const starterPoints = document.createElement("ul");
    starterPoints.className = "aq-starter-points";
    [
      "Reusable bottle concept with product-specific design.",
      "Matching compact refill-pack concept.",
      "Clear preparation guidance after formulation and testing are complete."
    ].forEach(label => {
      const point = document.createElement("li");
      point.textContent = label;
      starterPoints.appendChild(point);
    });

    const starterButton = document.createElement("button");
    starterButton.type = "button";
    starterButton.className = "aq-starter-cta";
    starterButton.textContent = "Explore Floor Cleaner";
    starterButton.addEventListener("click", () => {
      navigate({ view: "product", id: "02", category: "Home Care" });
    });

    const starterDisclaimer = document.createElement("p");
    starterDisclaimer.className = "aq-starter-disclaimer";
    starterDisclaimer.textContent =
      "Concept preview only. Final kit contents, refill quantity, formulation, instructions, price and availability are not confirmed. This is not an order or purchase offer.";

    starterCopy.append(
      starterTag,
      starterHeading,
      starterDescription,
      starterPoints,
      starterButton,
      starterDisclaimer
    );
    starterShowcase.append(starterVisual, starterCopy);
    section.insertBefore(starterShowcase, oldNav);

    // Category page

    const listingView = document.createElement("div");
    listingView.className = "aq-listing";
    listingView.hidden = true;

    const categoryNavigation = document.createElement("div");
    categoryNavigation.className = "aq-navigation";

    const categoryHome = document.createElement("button");
    categoryHome.type = "button";
    categoryHome.className = "aq-home-button";
    categoryHome.textContent = "⌂ Home";

    const categoryBack = document.createElement("button");
    categoryBack.type = "button";
    categoryBack.className = "aq-back";
    categoryBack.textContent = "← Back";

    categoryNavigation.append(categoryHome, categoryBack);

    const categoryHeading = document.createElement("h2");
    categoryHeading.className = "aq-store-title";

    const categorySubtitle = document.createElement("p");
    categorySubtitle.className = "aq-store-subtitle";
    categorySubtitle.textContent =
      "Choose a product to explore its details.";

    const search = document.createElement("input");
    search.className = "aq-store-search";
    search.type = "search";
    search.placeholder = "Search products";
    search.setAttribute("aria-label", "Search products");

    const noResults = document.createElement("p");
    noResults.className = "aq-no-results";
    noResults.textContent = "No matching products found.";
    noResults.hidden = true;

    listingView.append(
      categoryNavigation,
      categoryHeading,
      categorySubtitle,
      search,
      noResults
    );

    section.insertBefore(listingView, list);

    // Individual product detail page

    const detailView = document.createElement("div");
    detailView.className = "aq-detail";
    detailView.hidden = true;

    section.insertBefore(detailView, list);

    function showHome() {
      setCategoryBackground("");
      document.body.classList.add("aq-shopping-mode", "aq-home-view");

      sectionHeading.hidden = false;
      categoryTitle.hidden = false;
      categoryLead.hidden = false;
      categoryGrid.hidden = false;
      refillIntro.hidden = false;
      starterShowcase.hidden = false;
      listingView.hidden = true;
      detailView.hidden = true;
      list.hidden = true;

      cards.forEach(card => {
        card.hidden = true;
      });

      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function showCategory(name) {
      setCategoryBackground(name);
      document.body.classList.add("aq-shopping-mode");
      document.body.classList.remove("aq-home-view");

      sectionHeading.hidden = true;
      categoryTitle.hidden = true;
      categoryLead.hidden = true;
      categoryGrid.hidden = true;
      refillIntro.hidden = true;
      starterShowcase.hidden = true;
      listingView.hidden = false;
      detailView.hidden = true;
      list.hidden = false;

      categoryHeading.textContent = name;
      const selectedCategory = categories.find(item => item.name === name);
      categorySubtitle.textContent = selectedCategory
        ? selectedCategory.description + " Choose a product to explore its development concept."
        : "Choose a product to explore its details.";
      search.value = "";

      let visibleCount = 0;

      cards.forEach(card => {
        const visible = card.dataset.category === name;
        card.hidden = !visible;

        if (visible) visibleCount++;
      });

      noResults.hidden = visibleCount !== 0;

      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function showProduct(id) {
      const item = products[id];
      if (!item) return;

      setCategoryBackground(item.category);
      document.body.classList.add("aq-shopping-mode");
      document.body.classList.remove("aq-home-view");

      sectionHeading.hidden = true;
      categoryTitle.hidden = true;
      categoryLead.hidden = true;
      categoryGrid.hidden = true;
      refillIntro.hidden = true;
      starterShowcase.hidden = true;
      listingView.hidden = true;
      list.hidden = true;
      detailView.hidden = false;

      detailView.replaceChildren();

      const grid = document.createElement("div");
      grid.className = "aq-detail-grid";

      const imageWrap = document.createElement("div");
      imageWrap.className = "aq-detail-image-wrap";

      const image = document.createElement("img");
      image.className = "aq-detail-image";
      setImageWithFallback(image, item.image, PRODUCT_FALLBACK, "AQUENIX " + item.name + " development concept bottle");
      image.loading = "eager";

      imageWrap.appendChild(image);

      const info = document.createElement("div");
      info.className = "aq-detail-info";

      const navigation = document.createElement("div");
      navigation.className = "aq-navigation";

      const homeButton = document.createElement("button");
      homeButton.type = "button";
      homeButton.className = "aq-home-button";
      homeButton.textContent = "⌂ Home";
      homeButton.addEventListener("click", () => {
        navigate({ view: "home" });
      });

      const backButton = document.createElement("button");
      backButton.type = "button";
      backButton.className = "aq-back";
      backButton.textContent = "← Back";
      backButton.addEventListener("click", goBack);

      navigation.append(homeButton, backButton);

      const category = document.createElement("span");
      category.className = "aq-detail-category";
      category.textContent = item.category;

      const title = document.createElement("h3");
      title.textContent = item.name;

      const description = document.createElement("p");
      description.className = "aq-detail-description";
      description.textContent = item.description;

      const format = document.createElement("div");
      format.className = "aq-detail-format";
      format.textContent = item.format;

      const status = document.createElement("span");
      status.className = "aq-detail-status";
      status.textContent = "Illustrative development-stage concept";

      const actions = document.createElement("div");
      actions.className = "aq-detail-actions";

      const starter = document.createElement("button");
      starter.type = "button";
      starter.className = "aq-detail-starter";
      starter.textContent = "Starter Kit";

      starter.addEventListener("click", () => {
        if (typeof window.aqAddProduct === "function") {
          window.aqAddProduct(id, "starter");
        } else {
          alert("Cart is still loading. Please refresh the page.");
        }
      });

      const refill = document.createElement("button");
      refill.type = "button";
      refill.className = "aq-detail-refill";
      refill.textContent = "Refill";

      // Let customers add a refill to the cart; the cart itself
      // will require the matching Starter Kit before checkout.
      refill.disabled = false;
      refill.title =
        "Add this refill to your cart. A matching Starter Kit is required before checkout unless previously purchased.";

      refill.addEventListener("click", () => {
        if (typeof window.aqAddProduct === "function") {
          window.aqAddProduct(id, "refill");
        }
      });

      const smallNote = document.createElement("p");
      smallNote.className = "aq-detail-small-note";
      smallNote.textContent =
        "Illustrative website visual only. Final product-specific artwork, formulation, testing, packaging, price and specifications are under development. Not available for sale yet.";

      actions.append(starter, refill);

      info.append(
        navigation,
        category,
        title,
        description,
        format,
        status,
        actions,
        smallNote
      );

      grid.append(imageWrap, info);
      detailView.appendChild(grid);

      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    // Refresh refill button after cart or OTP activity

    window.aqRefreshDetailRefill = () => {
      const button = detailView.querySelector(".aq-detail-refill");
      const title = detailView.querySelector("h3");

      if (!button || !title || detailView.hidden) return;

      const id = Object.keys(products).find(
        key => products[key].name === title.textContent
      );

      if (!id) return;

      button.disabled = false;
      button.title =
        "Add this refill to your cart. A matching Starter Kit is required before checkout unless previously purchased.";
    };

    // Page navigation

    function renderRoute(route) {
      if (!route || route.view === "home") {
        showHome();
        return;
      }

      if (route.view === "category") {
        showCategory(route.category);
        return;
      }

      if (route.view === "product") {
        showProduct(route.id);
        return;
      }

      showHome();
    }

    function navigate(route) {
      const url = route.view === "home"
        ? "#products"
        : route.view === "category"
          ? "#category"
          : "#product-" + route.id;

      history.pushState(
        { aqRoute: true, ...route },
        "",
        url
      );

      renderRoute(route);
    }

    function goBack() {
      if (history.state?.aqRoute) {
        history.back();
      } else {
        navigate({ view: "home" });
      }
    }

    window.addEventListener("popstate", event => {
      const route = event.state;

      if (route?.aqRoute) {
        renderRoute(route);
      } else {
        renderRoute({ view: "home" });
      }
    });

    // Product card clicks

    cards.forEach(card => {
      const open = () => {
        navigate({
          view: "product",
          id: card.dataset.productId,
          category: card.dataset.category
        });
      };

      card.addEventListener("click", event => {
        if (event.target.closest("button")) return;
        open();
      });

      card.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          open();
        }
      });
    });

    categoryHome.addEventListener("click", () => {
      navigate({ view: "home" });
    });

    categoryBack.addEventListener("click", goBack);

    // Category product search

    search.addEventListener("input", () => {
      const query = search.value.trim().toLowerCase();
      let visibleCount = 0;

      cards.forEach(card => {
        if (card.dataset.category !== categoryHeading.textContent) {
          card.hidden = true;
          return;
        }

        const matches = card.dataset.productName.includes(query);
        card.hidden = !matches;

        if (matches) visibleCount++;
      });

      noResults.hidden = visibleCount !== 0;
    });

    // Logo returns to homepage

    const brandLink = document.querySelector("header .brand");

    if (brandLink) {
      brandLink.addEventListener("click", event => {
        event.preventDefault();
        navigate({ view: "home" });
      });
    }

    // Start at homepage

    if (history.state?.aqRoute) {
      renderRoute(history.state);
    } else {
      history.replaceState(
        { aqRoute: true, view: "home" },
        "",
        "#products"
      );

      showHome();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
