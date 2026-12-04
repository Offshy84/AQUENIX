
/* =====================================================
   AQUENIX CART + HOMEPAGE CUSTOMER IDENTIFICATION
   Test branch only. Demo checkout — no live payments.
   ===================================================== */

(function () {
  "use strict";

  const SHEET_ENDPOINT =
    "https://script.google.com/macros/s/AKfycbwTyVfXtnnS4KIp7mDsCGkzMJfR7B0y-oBO5BJdHH3Bb8KnIFF2vRllz9LworhV1T_X/exec";

  const PRODUCTS = {
    "01": { name: "Foaming Handwash", price: 149 },
    "02": { name: "Floor Cleaner", price: 179 },
    "03": { name: "Toilet Cleaner", price: 179 },
    "04": { name: "Bathroom Cleaner", price: 179 },
    "05": { name: "Glass & Mirror Cleaner", price: 169 },
    "06": { name: "Kitchen Cleaner", price: 179 },
    "07": { name: "Multi-Surface Cleaner", price: 189 },
    "08": { name: "Dishwash", price: 169 },
    "09": { name: "Tap/Limescale Cleaner", price: 199 },
    "10": { name: "Laundry Detergent", price: 229 },
    "11": { name: "Air Freshener", price: 189 },
    "12": { name: "Odour Eliminator", price: 199 },
    "13": { name: "Washing-machine Cleaner", price: 219 },
    "14": { name: "Stain Remover", price: 179 },
    "15": { name: "Vehicle Cleaner", price: 199 }
  };

  const LOCKED_MESSAGE =
    "Pehle Starter Kit se Suru Kare, Product aapke mutabik kaam kr rha he ki nahi vo dekhe fir refill apply kare, Dhanyawad ";


  let cart = [];
  let verified = false;
  let sessionToken = "";
  let customerMobile = "";
  let customerName = "";
  let customerProfile = {};
  let customerType = "Household";
  let starterKitPurchases = {};
  let customerStatus = "";
  let otpSent = false;
  let registrationDetails = null;
  let busy = false;
  let toastTimer = null;

  // ---------------------------------------------------
  // JSONP CONNECTION
  // ---------------------------------------------------

  function jsonp(action, data) {
    return new Promise(function (resolve, reject) {
      const callbackName =
        "aqCallback_" + Date.now() + "_" +
        Math.floor(Math.random() * 100000);

      const script = document.createElement("script");
      const params = new URLSearchParams();

      params.set("action", action);
      params.set("callback", callbackName);

      Object.keys(data || {}).forEach(function (key) {
        const value = data[key];
        params.set(
          key,
          typeof value === "string" ? value : JSON.stringify(value)
        );
      });

      let finished = false;

      const timeout = setTimeout(function () {
        finish();
        reject(new Error("Server did not respond. Please try again."));
      }, 25000);

      function finish() {
        if (finished) return;
        finished = true;
        clearTimeout(timeout);
        delete window[callbackName];
        if (script.parentNode) script.parentNode.removeChild(script);
      }

      window[callbackName] = function (response) {
        finish();

        if (!response || response.success !== true) {
          reject(new Error(
            response && response.message
              ? response.message
              : "Request failed."
          ));
          return;
        }

        resolve(response);
      };

      script.onerror = function () {
        finish();
        reject(new Error(
          "Unable to connect to AQUENIX server. Please try again."
        ));
      };

      script.src = SHEET_ENDPOINT + "?" + params.toString();
      document.body.appendChild(script);
    });
  }

  // ---------------------------------------------------
  // CUSTOMER LOOKUP STATE
  // ---------------------------------------------------

  function cleanPurchaseFlags(flags) {
    const clean = {};

    Object.keys(PRODUCTS).forEach(function (id) {
      clean[id] = !!(flags && flags[id] === true);
    });

    return clean;
  }

  // Customer status and purchase permissions are never restored from
  // browser storage. The backend is the source of truth; OTP verification
  // returns the customer's saved details and Starter Kit purchase history.
  function saveLookupSession() {
    return;
  }

  function restoreLookupSession() {
    customerMobile = "";
    customerStatus = "";
    starterKitPurchases = cleanPurchaseFlags({});
  }

  async function lookupHomepageCustomer() {
    const input = document.getElementById("aq-modal-mobile");
    const message = document.getElementById("aq-modal-message");

    if (!input || !message || busy) return;

    const mobile = input.value.trim();

    if (!/^[6-9][0-9]{9}$/.test(mobile)) {
      message.textContent = "Enter a valid 10-digit Indian mobile number.";
      message.className = "aq-home-message aq-error";
      return;
    }

    busy = true;
    input.disabled = true;

    // Close the welcome popup immediately after the 10th valid digit.
    // The backend lookup continues in the background.
    closeWelcomePanel();
    showHomeToast("Checking your AQUENIX account securely...");

    try {
      // This request goes to the Apps Script backend, which checks Sheet1.
      // The browser receives only existing/new status, never the saved name.
      const response = await jsonp("checkCustomer", {
        mobile: mobile
      });

      customerMobile = mobile;
      customerStatus = response.existing ? "existing" : "new";

      // Purchase permissions and personal details are loaded only after OTP.
      starterKitPurchases = cleanPurchaseFlags({});

      saveLookupSession();
      updateWelcomePanel();
      refreshRefillAccess();

      // Do not reveal a saved customer name before checkout OTP verification.
      const greeting = response.existing
        ? "Namaste! 🙏 Welcome back to AQUENIX!"
        : "Namaste! 🙏 Welcome to AQUENIX!";

      showHomeToast(greeting);

      // If checkout is already open, continue with the customer
      // identified in the homepage popup. Do not ask for mobile again.
      const cartPanel = document.getElementById("aq-cart-panel");
      if (cartPanel && cartPanel.classList.contains("aq-open")) {
        showCustomerForm();
      }

    } catch (error) {
      // If the backend request fails, reopen the popup so the customer
      // can see the error and correct/retry the mobile number.
      openWelcomePanel();
      input.disabled = false;
      input.focus();
      message.textContent = error.message || "Unable to check your number. Please try again.";
      message.className = "aq-home-message aq-error";
    } finally {
      busy = false;
    }
  }

  function updateWelcomePanel() {
    const status = document.getElementById("aq-home-status");
    if (!status) return;
    if (customerMobile && customerStatus === "existing") {
      status.textContent = "Welcome back! Your matching purchased Starter Kit refills are unlocked.";
    } else if (customerMobile && customerStatus === "new") {
      status.textContent = "Welcome to AQUENIX! Starter Kits are available. Refills unlock after a matching Starter Kit purchase.";
    } else {
      status.textContent = "Check your AQUENIX account to see Starter Kit and refill access.";
    }
  }

  function openWelcomePanel() {
    const panel = document.getElementById("aq-home-welcome");
    if (!panel) return;
    panel.hidden = false;
    const mobileInput = document.getElementById("aq-modal-mobile");
    if (mobileInput) mobileInput.focus();
  }

  function closeWelcomePanel() {
    const panel = document.getElementById("aq-home-welcome");
    if (panel) panel.hidden = true;
  }

  function showHomeToast(message) {
    let toast = document.getElementById("aq-home-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "aq-home-toast";
      toast.setAttribute("role", "status");
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("aq-home-toast-visible");
    window.setTimeout(function () {
      toast.classList.remove("aq-home-toast-visible");
    }, 3000);
  }

  // WELCOME PANEL ON HOMEPAGE
  // ---------------------------------------------------

  function createWelcomePanel() {
    if (document.getElementById("aq-home-welcome")) return;
    const productsSection = document.querySelector("#products .wrap");
    if (!productsSection) return;

    const panel = document.createElement("div");
    panel.id = "aq-home-welcome";
    panel.hidden = true;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-labelledby", "aq-home-title");
    panel.innerHTML = `
      <div class="aq-home-modal-backdrop"></div>
      <div class="aq-home-modal-card">
        <div class="aq-home-panel-heading">
          <div><strong id="aq-home-title">Namaste! 🙏 Welcome to AQUENIX</strong><p id="aq-home-status">Enter your mobile number to continue.</p></div>
          <button type="button" id="aq-home-dismiss" aria-label="Close">×</button>
        </div>
        <div id="aq-mobile-check-form">
          <p class="aq-home-question">Enter your 10-digit mobile number. We'll welcome you in.</p>
          <label for="aq-modal-mobile">Mobile Number</label>
          <input id="aq-modal-mobile" type="tel" maxlength="10" inputmode="numeric" autocomplete="tel" placeholder="10-digit mobile number">
        </div>
        <p id="aq-modal-message" class="aq-home-message" role="status"></p>
        <button type="button" id="aq-home-later">Do this later</button>
      </div>`;
    document.body.appendChild(panel);

    document.getElementById("aq-modal-mobile").addEventListener("input", function (event) {
      const field = event.target;
      field.value = field.value.replace(/\\D/g, "").slice(0, 10);
      if (/^[6-9][0-9]{9}$/.test(field.value) && !busy) {
        // Lock the 10-digit number while the backend checks it.
        lookupHomepageCustomer();
      }
    });
    document.getElementById("aq-modal-mobile").addEventListener("keydown", function (event) {
      if (event.key === "Enter") lookupHomepageCustomer();
    });
    document.getElementById("aq-home-dismiss").addEventListener("click", closeWelcomePanel);
    document.getElementById("aq-home-later").addEventListener("click", closeWelcomePanel);
    panel.querySelector(".aq-home-modal-backdrop").addEventListener("click", closeWelcomePanel);
    updateWelcomePanel();
  }

  function addWelcomeStyles() {
    if (document.getElementById("aq-home-welcome-styles")) return;

    const style = document.createElement("style");
    style.id = "aq-home-welcome-styles";

    style.textContent = `
      #aq-home-welcome[hidden] { display:none !important; }
      #aq-home-welcome { position:fixed; inset:0; z-index:1000000; display:grid; place-items:center; padding:16px; }
      .aq-home-modal-backdrop { position:absolute; inset:0; background:rgba(4,25,48,.42); }
      .aq-home-modal-card { position:relative; width:min(360px,100%); max-height:88vh; overflow:auto; background:#fff; border:1px solid #dcebe7; border-radius:13px; padding:18px; box-shadow:0 12px 36px rgba(0,0,0,.16); }
      .aq-home-panel-heading { display:flex; justify-content:space-between; align-items:flex-start; gap:12px; }
      .aq-home-panel-heading strong { color:#073b78; font-size:19px; }
      .aq-home-panel-heading p,.aq-home-selected { color:#647772; font-size:13px; margin:5px 0 14px; }
      #aq-home-dismiss { border:0; background:transparent; color:#53645e; font-size:27px; cursor:pointer; }
      .aq-home-question { color:#142b31; font-weight:700; margin:12px 0; }
      .aq-home-choice { width:100%; margin:6px 0; padding:12px; border:1px solid #087AC0; border-radius:8px; background:#fff; color:#073b78; font-weight:700; cursor:pointer; }
      #aq-mobile-check-form label { display:block; margin:12px 0 6px; color:#36564e; font-size:13px; font-weight:700; }
      #aq-modal-mobile { width:100%; padding:13px; border:1px solid #cbd9d5; border-radius:8px; font-size:17px; letter-spacing:1px; }
      #aq-home-later { margin-top:10px; padding:5px 0; border:0; background:transparent; color:#087AC0; text-decoration:underline; cursor:pointer; }
      .aq-home-message { min-height:0; margin:10px 0 0; font-size:13px; }
      .aq-home-message:empty { display:none; }
      .aq-home-message.aq-success { color:#087443; }
      .aq-home-message.aq-error { color:#b42318; }
      #aq-home-toast { position:fixed; left:50%; bottom:22px; transform:translate(-50%,20px); opacity:0; pointer-events:none; z-index:1000001; max-width:calc(100% - 32px); padding:12px 18px; border-radius:9px; background:#073b78; color:#fff; box-shadow:0 8px 24px rgba(0,0,0,.2); font-size:14px; text-align:center; transition:opacity .2s,transform .2s; }
      #aq-home-toast.aq-home-toast-visible { opacity:1; transform:translate(-50%,0); }
    `;

    document.head.appendChild(style);
  }

  // ---------------------------------------------------
  // LOCKED REFILL MESSAGE
  // ---------------------------------------------------

  function showLockedMessage() {
    let toast = document.getElementById("aq-locked-toast");

    if (!toast) {
      toast = document.createElement("div");
      toast.id = "aq-locked-toast";
      toast.setAttribute("role", "status");
      document.body.appendChild(toast);
    }

    toast.textContent = LOCKED_MESSAGE;
    toast.classList.add("aq-toast-visible");

    if (toastTimer) clearTimeout(toastTimer);

    toastTimer = setTimeout(function () {
      toast.classList.remove("aq-toast-visible");
    }, 4000);
  }

  // ---------------------------------------------------
  // CART FUNCTIONS
  // ---------------------------------------------------

  function getProduct(id) {
    return PRODUCTS[String(id)];
  }

  function getCartTotal() {
    return cart.reduce(function (total, item) {
      const product = getProduct(item.id);
      return total + (product.price * item.qty);
    }, 0);
  }

  function getCartCount() {
    return cart.reduce(function (total, item) {
      return total + item.qty;
    }, 0);
  }

  function hasStarterInCart(id) {
    return cart.some(function (item) {
      return item.id === String(id) && item.kit === "starter";
    });
  }

  function canUseRefill(id) {
    id = String(id);

    return starterKitPurchases[id] === true ||
      hasStarterInCart(id);
  }

  // Cart-level rule: every refill must have its matching Starter Kit
  // either in this cart or in the customer's previously recorded purchases.
  function getMissingStarterKitIds() {
    const missing = [];

    cart.forEach(function (item) {
      if (
        item.kit === "refill" &&
        starterKitPurchases[item.id] !== true &&
        !hasStarterInCart(item.id) &&
        !missing.includes(item.id)
      ) {
        missing.push(item.id);
      }
    });

    return missing;
  }

  function addMissingStarterKits() {
    getMissingStarterKitIds().forEach(function (id) {
      const existing = cart.find(function (item) {
        return item.id === id && item.kit === "starter";
      });

      if (existing) {
        existing.qty = Math.min(existing.qty + 1, 99);
      } else {
        cart.push({ id: id, kit: "starter", qty: 1 });
      }
    });

    renderCart();
    refreshRefillAccess();
    showMessage("Matching Starter Kit(s) added. You can now continue.", false);
  }

  // FIX: Do not call the wrapper through its own public callback.
  // The storefront replaces this callback with its own updater.
  function refreshRefillAccess() {
    const storefrontRefresh = window.aqRefreshDetailRefill;

    if (
      typeof storefrontRefresh === "function" &&
      storefrontRefresh !== refreshRefillAccess
    ) {
      storefrontRefresh();
    }
  }

  function addProduct(id, kit) {
    id = String(id);
    kit = String(kit || "starter").toLowerCase();

    if (!getProduct(id)) {
      alert("Product not found.");
      return;
    }

    if (kit !== "starter" && kit !== "refill") {
      kit = "starter";
    }

    // Refill can be placed in the cart first; checkout validation below
    // requires its matching Starter Kit unless one was previously purchased.

    const existing = cart.find(function (item) {
      return item.id === id && item.kit === kit;
    });

    if (existing) {
      existing.qty = Math.min(existing.qty + 1, 99);
    } else {
      cart.push({
        id: id,
        kit: kit,
        qty: 1
      });
    }

    renderCart();
    refreshRefillAccess();
    openCart();
  }

  function changeQuantity(id, kit, change) {
    const item = cart.find(function (entry) {
      return entry.id === id && entry.kit === kit;
    });

    if (!item) return;

    item.qty += change;

    if (item.qty <= 0) {
      cart = cart.filter(function (entry) {
        return !(entry.id === id && entry.kit === kit);
      });
    }

    if (item.qty > 99) item.qty = 99;

    renderCart();
    refreshRefillAccess();
  }

  function removeItem(id, kit) {
    cart = cart.filter(function (item) {
      return !(item.id === id && item.kit === kit);
    });

    renderCart();
    refreshRefillAccess();
  }

  function clearCart() {
    if (!cart.length) return;

    if (!confirm("Clear all items from your cart?")) return;

    cart = [];
    renderCart();
    refreshRefillAccess();
  }

  // Public storefront functions.
  window.aqAddProduct = addProduct;
  window.aqCanUseRefill = canUseRefill;
  window.aqOpenWelcomePanel = openWelcomePanel;
  window.aqRefreshDetailRefill = refreshRefillAccess;

  // ---------------------------------------------------
  // CART PANEL
  // ---------------------------------------------------

  function createPanel() {
    if (document.getElementById("aq-cart-panel")) return;

    const panel = document.createElement("div");
    panel.id = "aq-cart-panel";

    panel.innerHTML = `
      <div class="aq-cart-overlay"></div>

      <div class="aq-cart-box">
        <div class="aq-cart-heading">
          <strong>AQUENIX Your Cart</strong>
          <button type="button" id="aq-close-cart">×</button>
        </div>

        <div id="aq-cart-items"></div>

        <div class="aq-cart-total">
          <span>Total</span>
          <strong id="aq-cart-total">₹0</strong>
        </div>

        <button type="button" id="aq-clear-cart" class="aq-secondary">
          Clear Cart
        </button>

        <button type="button" id="aq-checkout" class="aq-primary">
          Continue to Checkout
        </button>

        <div id="aq-customer-area"></div>

        <p class="aq-demo-note">
          Demo checkout only. No payment will be collected.
        </p>

        <div id="aq-cart-message" role="status"></div>
      </div>
    `;

    document.body.appendChild(panel);

    panel.querySelector(".aq-cart-overlay").addEventListener(
      "click", closeCart
    );

    document.getElementById("aq-close-cart").addEventListener(
      "click", closeCart
    );

    document.getElementById("aq-clear-cart").addEventListener(
      "click", clearCart
    );

    document.getElementById("aq-checkout").addEventListener(
      "click", beginCustomerProcess
    );
  }

  // ---------------------------------------------------
  // CART STYLES
  // ---------------------------------------------------

  function addCartStyles() {
    if (document.getElementById("aq-cart-styles")) return;

    const style = document.createElement("style");
    style.id = "aq-cart-styles";

    style.textContent = `
      #aq-cart-panel {
        display:none;
        position:fixed;
        inset:0;
        z-index:999999;
        font-family:Arial,sans-serif;
      }

      #aq-cart-panel.aq-open {
        display:block;
      }

      .aq-cart-overlay {
        position:absolute;
        inset:0;
        background:rgba(0,0,0,.55);
      }

      .aq-cart-box {
        position:absolute;
        right:0;
        top:0;
        height:100%;
        width:min(440px,100%);
        box-sizing:border-box;
        background:#fff;
        padding:20px;
        overflow-y:auto;
        box-shadow:-5px 0 25px rgba(0,0,0,.15);
      }

      .aq-cart-heading {
        display:flex;
        justify-content:space-between;
        align-items:center;
        font-size:20px;
        padding-bottom:16px;
        border-bottom:1px solid #ddd;
      }

      #aq-close-cart {
        border:0;
        background:none;
        font-size:30px;
        cursor:pointer;
      }

      .aq-cart-item {
        padding:14px 0;
        border-bottom:1px solid #eee;
      }

      .aq-cart-item-title {
        font-weight:bold;
        margin-bottom:6px;
      }

      .aq-cart-item-meta {
        color:#555;
        font-size:14px;
        margin-bottom:8px;
      }

      .aq-cart-item-actions {
        display:flex;
        justify-content:space-between;
        align-items:center;
        gap:8px;
      }

      .aq-quantity button {
        padding:5px 11px;
        margin:0 4px;
        cursor:pointer;
      }

      .aq-remove {
        border:0;
        background:none;
        color:#b42318;
        cursor:pointer;
      }

      .aq-cart-total {
        display:flex;
        justify-content:space-between;
        font-size:19px;
        padding:18px 0;
      }

      .aq-primary,.aq-secondary {
        width:100%;
        padding:13px;
        margin:7px 0;
        border-radius:6px;
        cursor:pointer;
        font-size:15px;
      }

      .aq-primary {
        background:#087AC0;
        color:#fff;
        border:0;
      }

      .aq-secondary {
        background:#fff;
        color:#333;
        border:1px solid #ccc;
      }

      .aq-form {
        margin-top:18px;
        padding-top:15px;
        border-top:1px solid #ddd;
      }

      .aq-form h3 {
        margin:0 0 12px;
      }

      .aq-form label {
        display:block;
        margin:10px 0 5px;
        font-size:14px;
      }

      .aq-form input {
        width:100%;
        box-sizing:border-box;
        padding:12px;
        border:1px solid #bbb;
        border-radius:5px;
        font-size:15px;
      }

      .aq-form button {
        margin-top:12px;
      }

      .aq-demo-note {
        font-size:12px;
        color:#666;
        text-align:center;
      }

      #aq-cart-message {
        margin-top:12px;
        font-size:14px;
        line-height:1.5;
      }

      .aq-success { color:#087443; }
      .aq-error { color:#b42318; }
      .aq-muted { color:#666; font-size:13px; }

      @media(max-width:480px) {
        .aq-cart-box {
          width:100%;
          padding:16px;
        }
      }
    `;

    document.head.appendChild(style);
  }

  // ---------------------------------------------------
  // CART DISPLAY
  // ---------------------------------------------------

  function renderCart() {
    createPanel();

    const list = document.getElementById("aq-cart-items");
    const total = document.getElementById("aq-cart-total");

    if (!cart.length) {
      list.innerHTML =
        '<p class="aq-muted">Your cart is empty.</p>';
    } else {
      list.innerHTML = cart.map(function (item) {
        const product = getProduct(item.id);
        const kitName =
          item.kit === "starter" ? "Starter Kit" : "Refill";
        const kitDescription =
          item.kit === "starter"
            ? "Reusable bottle + matching tablet"
            : "Matching refill tablet only";

        return `
          <div class="aq-cart-item">
            <div class="aq-cart-item-title">
              ${escapeHtml(product.name)} — ${kitName}
            </div>

            <div class="aq-cart-item-meta">
              ${kitDescription} · ₹${product.price} each
            </div>

            <div class="aq-cart-item-actions">
              <div class="aq-quantity">
                <button type="button"
                  data-action="minus"
                  data-id="${item.id}"
                  data-kit="${item.kit}">−</button>

                ${item.qty}

                <button type="button"
                  data-action="plus"
                  data-id="${item.id}"
                  data-kit="${item.kit}">+</button>
              </div>

              <strong>₹${product.price * item.qty}</strong>

              <button type="button"
                class="aq-remove"
                data-action="remove"
                data-id="${item.id}"
                data-kit="${item.kit}">Remove</button>
            </div>
          </div>
        `;
      }).join("");
    }

    total.textContent = "₹" + getCartTotal();

    list.querySelectorAll("[data-action]").forEach(function (button) {
      button.addEventListener("click", function () {
        const id = button.dataset.id;
        const kit = button.dataset.kit;
        const action = button.dataset.action;

        if (action === "plus") changeQuantity(id, kit, 1);
        if (action === "minus") changeQuantity(id, kit, -1);
        if (action === "remove") removeItem(id, kit);
      });
    });

    const missingStarterIds = getMissingStarterKitIds();
    const warning = document.getElementById("aq-cart-refill-warning");
    if (warning) warning.remove();

    if (missingStarterIds.length) {
      const warningBox = document.createElement("div");
      warningBox.id = "aq-cart-refill-warning";
      warningBox.setAttribute("role", "alert");
      warningBox.style.cssText =
        "margin:14px 0;padding:12px;border:1px solid #e7b45a;" +
        "border-radius:9px;background:#fff8e8;color:#684b12;font-size:13px;";
      const names = missingStarterIds.map(function (id) {
        return getProduct(id).name;
      });
      warningBox.innerHTML =
        "<strong>Matching Starter Kit required</strong>" +
        "<p style='margin:6px 0 10px'>Add a Starter Kit for: " +
        escapeHtml(names.join(", ")) +
        ". A refill cannot be checked out on its own.</p>" +
        "<button type='button' id='aq-add-missing-starters' " +
        "style='padding:9px 12px;border:0;border-radius:6px;" +
        "background:#087AC0;color:#fff;font-weight:700;cursor:pointer'>" +
        "Add Missing Starter Kit(s)</button>";
      list.appendChild(warningBox);

      document.getElementById("aq-add-missing-starters")
        .addEventListener("click", addMissingStarterKits);
    }

    updateCartCount();
  }

  function openCart() {
    createPanel();
    renderCart();

    document.getElementById("aq-cart-panel")
      .classList.add("aq-open");
  }

  function closeCart() {
    const panel = document.getElementById("aq-cart-panel");
    if (panel) panel.classList.remove("aq-open");
  }

  function showMessage(message, isError) {
    const box = document.getElementById("aq-cart-message");
    if (!box) return;

    box.className = isError ? "aq-error" : "aq-success";
    box.textContent = message;
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[char];
    });
  }

  // ---------------------------------------------------
  // CHECKOUT CUSTOMER IDENTIFICATION
  // Existing email OTP flow is preserved.
  // ---------------------------------------------------

  function beginCustomerProcess() {
    if (busy) return;

    if (!cart.length) {
      showMessage("Your cart is empty.", true);
      return;
    }

    const missingStarterIds = getMissingStarterKitIds();
    if (missingStarterIds.length) {
      const names = missingStarterIds.map(function (id) {
        return getProduct(id).name;
      });
      showMessage(
        "Checkout blocked. Add the matching Starter Kit for: " +
        names.join(", ") + ".",
        true
      );
      const warning = document.getElementById("aq-cart-refill-warning");
      if (warning) warning.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    if (verified && sessionToken) {
      saveDemoCheckout();
      return;
    }

    showCustomerForm();
  }

  function showCustomerForm() {
    const area = document.getElementById("aq-customer-area");

    // The homepage customer popup is the single source of the mobile
    // number and customer type. Reuse that result during checkout.
    if (
      customerMobile &&
      /^[6-9][0-9]{9}$/.test(customerMobile) &&
      (customerStatus === "existing" || customerStatus === "new")
    ) {
      area.innerHTML = `
        <div class="aq-form">
          <h3>Customer Details</h3>
          <p class="aq-muted">
            Identified mobile: <strong>${escapeHtml(customerMobile)}</strong>
          </p>
          <div id="aq-registration-area"></div>
        </div>
      `;

      if (customerStatus === "existing") {
        showExistingCustomerForm();
      } else {
        showNewCustomerForm();
      }
      return;
    }

    area.innerHTML = `
      <div class="aq-form">
        <h3>Customer Details</h3>
        <p class="aq-muted">
          First identify yourself using the New Customer / Existing Customer
          window. Your mobile number will then be carried into checkout.
        </p>
        <button type="button" id="aq-open-identification"
          class="aq-primary">
          Identify Customer
        </button>
      </div>
    `;

    document.getElementById("aq-open-identification")
      .addEventListener("click", openWelcomePanel);
  }

  async function identifyCustomer() {
    if (busy) return;

    const mobile = document.getElementById("aq-mobile")
      .value.trim();

    if (!/^[6-9][0-9]{9}$/.test(mobile)) {
      showMessage("Enter a valid 10-digit Indian mobile number.", true);
      return;
    }

    busy = true;
    showMessage("Checking customer details...", false);

    try {
      const response = await jsonp("checkCustomer", {
        mobile: mobile
      });

      customerMobile = mobile;
      customerStatus = response.existing ? "existing" : "new";

      if (response.existing) {
        showExistingCustomerForm();
        showMessage(
          "Namaste! Welcome back to AQUENIX. Please verify your email before checkout.",
          false
        );
      } else {
        showNewCustomerForm();
        showMessage(
          "Welcome to AQUENIX! Please complete your registration.",
          false
        );
      }

    } catch (error) {
      showMessage(error.message, true);
    } finally {
      busy = false;
    }
  }

  // ---------------------------------------------------
  // EXISTING CUSTOMER
  // ---------------------------------------------------

  function showExistingCustomerForm() {
    const area = document.getElementById("aq-registration-area");

    area.innerHTML = `
      <div class="aq-form">
        <h3>Welcome Back!</h3>

        <p class="aq-muted">
          Development testing only. No SMS or email will be sent.
        </p>

        <button type="button" id="aq-send-otp"
          class="aq-primary">
          Start Development Verification
        </button>

        <div id="aq-otp-area"></div>
      </div>
    `;

    document.getElementById("aq-send-otp")
      .addEventListener("click", sendCustomerOtp);
  }

  // ---------------------------------------------------
  // NEW CUSTOMER REGISTRATION
  // ---------------------------------------------------

  function showNewCustomerForm() {
    const area = document.getElementById("aq-registration-area");

    area.innerHTML = `
      <div class="aq-form">
        <h3>New Customer Registration</h3>

        <label for="aq-reg-mobile">Mobile Number</label>
        <input id="aq-reg-mobile" type="tel" value="${escapeHtml(customerMobile)}" disabled aria-disabled="true">

        <label for="aq-name">Full Name</label>
        <input id="aq-name" type="text"
          placeholder="Enter your full name">

        <label for="aq-email">Email Address</label>
        <input id="aq-email" type="email"
          placeholder="Enter your email">

        <label for="aq-address">Full Address</label>
        <textarea id="aq-address" rows="3"
          placeholder="House/flat, building, street, area and landmark"></textarea>

        <label for="aq-pincode">Pincode</label>
        <input id="aq-pincode" type="text" maxlength="6"
          inputmode="numeric" autocomplete="postal-code"
          placeholder="6-digit Indian pincode">

        <p id="aq-pincode-status" class="aq-muted">
          Enter PIN code to fetch City and State automatically.
        </p>

        <label for="aq-city">City / District</label>
        <input id="aq-city" type="text"
          autocomplete="address-level2"
          placeholder="Auto-filled from PIN code — you can edit">

        <label for="aq-state">State</label>
        <input id="aq-state" type="text" readonly
          placeholder="Auto-filled from PIN code">

        <button type="button" id="aq-register-otp"
          class="aq-primary">
          Register and Send OTP
        </button>

        <div id="aq-otp-area"></div>
      </div>
    `;

    const pincodeInput = document.getElementById("aq-pincode");
    pincodeInput.addEventListener("change", lookupRegistrationPincode);
    pincodeInput.addEventListener("blur", lookupRegistrationPincode);

    document.getElementById("aq-register-otp")
      .addEventListener("click", function () {
        const fullName =
          document.getElementById("aq-name").value.trim();

        const email =
          document.getElementById("aq-email").value.trim();

        const fullAddress =
          document.getElementById("aq-address").value.trim();

        const pincode =
          document.getElementById("aq-pincode").value.trim();

        const city =
          document.getElementById("aq-city").value.trim();

        const state =
          document.getElementById("aq-state").value.trim();

        if (!fullName || !email || !fullAddress || !pincode || !city || !state) {
          showMessage("Please complete all registration fields.", true);
          return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          showMessage("Enter a valid email address.", true);
          return;
        }

        if (!/^[1-9][0-9]{5}$/.test(pincode)) {
          showMessage("Enter a valid 6-digit Indian pincode.", true);
          return;
        }

        registrationDetails = {
          fullName: fullName,
          email: email,
          fullAddress: fullAddress,
          pincode: pincode,
          city: city,
          state: state,
          customerType: "Household"
        };

        sendCustomerOtp();
      });
  }

  // ---------------------------------------------------
  // PIN CODE LOOKUP
  // ---------------------------------------------------

  async function lookupRegistrationPincode() {
    const pincode = document.getElementById("aq-pincode").value.trim();
    const status = document.getElementById("aq-pincode-status");
    const cityField = document.getElementById("aq-city");
    const stateField = document.getElementById("aq-state");

    cityField.value = "";
    stateField.value = "";

    if (!pincode) {
      status.textContent = "Enter PIN code to fetch City and State automatically.";
      return;
    }
    if (!/^[1-9][0-9]{5}$/.test(pincode)) {
      status.textContent = "Please enter a valid 6-digit Indian PIN code.";
      showMessage("Enter a valid 6-digit Indian PIN code.", true);
      return;
    }

    status.textContent = "Looking up PIN code...";
    try {
      const result = await jsonp("lookupPincode", { pincode: pincode });
      if (!result.success || !result.city || !result.state) {
        throw new Error(result.message || "PIN code details could not be found.");
      }
      cityField.value = result.city;
      stateField.value = result.state;
      status.textContent = "City and State fetched successfully.";
    } catch (error) {
      status.textContent = error.message;
      showMessage(error.message, true);
    }
  }

  // ---------------------------------------------------
  // SEND DEVELOPMENT OTP
  // ---------------------------------------------------

  async function sendCustomerOtp() {
    if (busy) return;

    busy = true;
    showMessage("Sending verification code...", false);

    try {
      const data = {
        mobile: customerMobile
      };

      if (customerStatus === "new") {
        if (!registrationDetails) {
          throw new Error("Please complete registration first.");
        }

        data.fullName = registrationDetails.fullName;
        data.email = registrationDetails.email;
        data.fullAddress = registrationDetails.fullAddress;
        data.pincode = registrationDetails.pincode;
        data.city = registrationDetails.city;
        data.state = registrationDetails.state;
        data.customerType = "Household";
      }

      const response = await jsonp("sendOtp", data);

      if (!response.success) {
        throw new Error(response.message || "Unable to start development verification.");
      }

      otpSent = true;
      showOtpForm();

      showMessage(
        "Development verification is ready. No SMS or email was sent. Use OTP 123456.",
        false
      );

    } catch (error) {
      showMessage(error.message, true);
    } finally {
      busy = false;
    }
  }

  // ---------------------------------------------------
  // OTP FORM
  // ---------------------------------------------------

  function showOtpForm() {
    const area = document.getElementById("aq-otp-area");

    area.innerHTML = `
      <div class="aq-form">
        <p class="aq-muted">
          DEVELOPMENT TEST ONLY: No code is sent. Enter the fixed test OTP 123456.
        </p>

        <label for="aq-otp">Development OTP</label>
        <input id="aq-otp"
          type="text"
          maxlength="6"
          inputmode="numeric"
          placeholder="Enter 6-digit OTP">

        <button type="button" id="aq-verify-otp"
          class="aq-primary">
          Verify OTP
        </button>
      </div>
    `;

    document.getElementById("aq-verify-otp")
      .addEventListener("click", verifyCustomerOtp);
  }

  // ---------------------------------------------------
  // VERIFY OTP
  // ---------------------------------------------------

  async function verifyCustomerOtp() {
    if (busy) return;

    const otp = document.getElementById("aq-otp")
      .value.trim();

    if (!/^[0-9]{6}$/.test(otp)) {
      showMessage("Enter the 6-digit verification code.", true);
      return;
    }

    busy = true;
    showMessage("Verifying development OTP...", false);

    try {
      const response = await jsonp("verifyOtp", {
        mobile: customerMobile,
        otp: otp
      });

      if (!response.verified || !response.sessionToken) {
        throw new Error("Verification failed. Please try again.");
      }

      verified = true;
      sessionToken = response.sessionToken;
      customerName = response.customerName || "";
      starterKitPurchases = cleanPurchaseFlags(
        response.starterKitPurchases || {}
      );
      const customerDetails = response.customerDetails || {};
      customerName = customerDetails.fullName || customerName;

      customerStatus = response.existing ? "existing" : "new";
      saveLookupSession();
      updateWelcomePanel();

      customerProfile = Object.assign({}, customerDetails);
      showVerifiedCustomerProfile(customerProfile);

      showMessage("Development OTP verified successfully.", false);
      renderCart();
      refreshRefillAccess();

    } catch (error) {
      showMessage(error.message, true);
    } finally {
      busy = false;
    }
  }

  // ---------------------------------------------------
  // CUSTOMER PROFILE EDITING
  // Existing customers can update their saved details after OTP.
  // Mobile is the account identifier and requires a separate
  // verification process to change; it is not edited in this form.
  // ---------------------------------------------------

  function showVerifiedCustomerProfile(profile) {
    const area = document.getElementById("aq-customer-area");
    const categories = Array.isArray(profile.interestedCategories)
      ? profile.interestedCategories.join(", ")
      : (profile.interestedCategories || "");

    area.innerHTML = `
      <div class="aq-form">
        <h3>Your AQUENIX Profile</h3>
        <p class="aq-muted">You can update your details whenever you move or change your contact information.</p>

        <label for="aq-profile-name">Full Name</label>
        <input id="aq-profile-name" type="text" maxlength="120" value="${escapeHtml(profile.fullName || "")}">

        <label for="aq-profile-mobile">Registered Mobile Number</label>
        <input id="aq-profile-mobile" type="tel" value="${escapeHtml(profile.mobile || customerMobile)}" disabled>
        <p class="aq-muted">Changing the registered mobile requires a separate OTP verification.</p>

        <label for="aq-profile-email">Email Address</label>
        <input id="aq-profile-email" type="email" maxlength="160" value="${escapeHtml(profile.email || "")}">

        <label for="aq-profile-type">Customer Type</label>
        <select id="aq-profile-type">
          <option value="Household" ${(profile.customerType || "Household") === "Household" ? "selected" : ""}>Household</option>
          <option value="B2B" ${profile.customerType === "B2B" ? "selected" : ""}>Business (B2B)</option>
        </select>

        <label for="aq-profile-address">Full Address</label>
        <textarea id="aq-profile-address" rows="3" maxlength="500">${escapeHtml(profile.fullAddress || "")}</textarea>

        <label for="aq-profile-pincode">PIN Code</label>
        <input id="aq-profile-pincode" type="text" maxlength="6" inputmode="numeric" value="${escapeHtml(profile.pincode || "")}">

        <label for="aq-profile-city">City / District</label>
        <input id="aq-profile-city" type="text" maxlength="100" value="${escapeHtml(profile.city || "")}">

        <label for="aq-profile-state">State</label>
        <input id="aq-profile-state" type="text" maxlength="100" value="${escapeHtml(profile.state || "")}">

        <label for="aq-profile-categories">Interested Product Categories</label>
        <input id="aq-profile-categories" type="text" maxlength="500" value="${escapeHtml(categories)}" placeholder="Example: Home Care, Kitchen Care">

        <label style="display:flex;align-items:center;gap:9px;margin:12px 0">
          <input id="aq-profile-whatsapp" type="checkbox" ${profile.whatsappConsent === true ? "checked" : ""} style="width:auto">
          I agree to receive AQUENIX updates on WhatsApp
        </label>

        <button type="button" id="aq-save-profile" class="aq-primary">Save Profile Changes</button>
        <button type="button" id="aq-continue-profile" class="aq-secondary">Continue Without Changes</button>
        <p id="aq-profile-message" class="aq-muted" role="status"></p>
      </div>
    `;

    document.getElementById("aq-save-profile").addEventListener("click", saveCustomerProfile);
    document.getElementById("aq-continue-profile").addEventListener("click", function () {
      showMessage("Your customer profile is ready. You can continue to demo checkout.", false);
    });
  }

  async function saveCustomerProfile() {
    if (busy) return;
    const data = {
      sessionToken: sessionToken,
      fullName: document.getElementById("aq-profile-name").value.trim(),
      email: document.getElementById("aq-profile-email").value.trim(),
      customerType: document.getElementById("aq-profile-type").value,
      fullAddress: document.getElementById("aq-profile-address").value.trim(),
      pincode: document.getElementById("aq-profile-pincode").value.trim(),
      city: document.getElementById("aq-profile-city").value.trim(),
      state: document.getElementById("aq-profile-state").value.trim(),
      interestedCategories: document.getElementById("aq-profile-categories").value.trim(),
      whatsappConsent: document.getElementById("aq-profile-whatsapp").checked ? "true" : "false"
    };

    if (!data.fullName || !data.email || !data.fullAddress || !data.city || !data.state) {
      showMessage("Please complete your name, email, full address, city and state.", true);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      showMessage("Enter a valid email address.", true);
      return;
    }
    if (!/^[1-9][0-9]{5}$/.test(data.pincode)) {
      showMessage("Enter a valid 6-digit Indian PIN code.", true);
      return;
    }

    busy = true;
    const button = document.getElementById("aq-save-profile");
    button.disabled = true;
    showMessage("Saving your updated profile...", false);
    try {
      const response = await jsonp("updateProfile", data);
      customerProfile = Object.assign({}, customerProfile, response.customerDetails || {});
      customerName = customerProfile.fullName || data.fullName;
      customerType = data.customerType;
      showVerifiedCustomerProfile(customerProfile);
      showMessage("Your AQUENIX profile has been updated successfully.", false);
    } catch (error) {
      showMessage(error.message, true);
    } finally {
      busy = false;
      const currentButton = document.getElementById("aq-save-profile");
      if (currentButton) currentButton.disabled = false;
    }
  }

  // ---------------------------------------------------
  // SAVE DEMO CHECKOUT
  // ---------------------------------------------------

  async function saveDemoCheckout() {
    if (busy) return;

    if (!verified || !sessionToken) {
      showMessage("Please complete development OTP verification first.", true);
      return;
    }

    if (!cart.length) {
      showMessage("Your cart is empty.", true);
      return;
    }

    busy = true;
    showMessage("Recording your demo checkout...", false);

    const items = cart.map(function (item) {
      return {
        id: item.id,
        kit: item.kit,
        qty: item.qty
      };
    });

    try {
      const response = await jsonp("saveCheckout", {
        sessionToken: sessionToken,
        items: items
      });

      if (!response.success) {
        throw new Error("Unable to record checkout.");
      }

      document.getElementById("aq-customer-area").innerHTML = `
        <div class="aq-form">
          <h3>Demo Checkout Recorded</h3>

          <p class="aq-success">
            Thank you${customerName ? ", " + escapeHtml(customerName) : ""}!
          </p>

          <p>
            Reference: <strong>${escapeHtml(response.checkoutRef || "")}</strong>
          </p>

          <p class="aq-muted">
            Status: Demo Checkout - Not Paid
          </p>

          <p class="aq-muted">
            No payment has been collected. This is a demonstration only.
          </p>
        </div>
      `;

      showMessage(
        "Your demo checkout has been recorded successfully.",
        false
      );

      cart = [];
      renderCart();
      refreshRefillAccess();

      document.getElementById("aq-checkout").disabled = true;
      document.getElementById("aq-checkout").textContent =
        "Demo Checkout Completed";

    } catch (error) {
      showMessage(error.message, true);
    } finally {
      busy = false;
    }
  }

  // ---------------------------------------------------
  // CART BUTTON IN WEBSITE NAVIGATION
  // ---------------------------------------------------

  function addCartButton() {
    if (document.getElementById("aq-open-cart")) return;

    const button = document.createElement("button");
    button.id = "aq-open-cart";
    button.type = "button";
    button.innerHTML = "Cart (<span id='aq-cart-count'>0</span>)";

    button.style.cssText =
      "border:1px solid #087AC0;background:#087AC0;color:white;" +
      "padding:9px 14px;border-radius:6px;cursor:pointer;" +
      "font-size:14px;margin-left:10px;";

    button.addEventListener("click", openCart);

    const nav = document.querySelector("header nav") ||
      document.querySelector("nav");

    if (nav) {
      nav.appendChild(button);
    } else {
      document.body.appendChild(button);
    }
  }

  function updateCartCount() {
    const count = document.getElementById("aq-cart-count");
    if (count) count.textContent = getCartCount();
  }

  // ---------------------------------------------------
  // INITIALISE
  // ---------------------------------------------------

  function init() {
    addWelcomeStyles();
    addCartStyles();
    createPanel();
    createWelcomePanel();
    restoreLookupSession();
    addCartButton();
    renderCart();
    if (!customerMobile) {
      window.setTimeout(openWelcomePanel, 500);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

})();
