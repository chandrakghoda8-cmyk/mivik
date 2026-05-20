/* ==========================================================================
   ELORA Gifting - Interactive Dashboard & Wizard JS
   Handles: Dual preview rendering, view switching, and escrow multi-step flow
   ========================================================================== */

// --- App State ---
const state = {
  currentView: 'desktop', // desktop, mobile, brand
  wizardStep: 1,
  selectedVoucher: {
    price: 95,
    name: 'The Crimson Garden (Bouquet)'
  },
  contactMode: 'sms', // sms, email, social, address
  recipientName: '',
  recipientContact: '',
  senderName: '',
  giftNote: '',
  // Direct Address state
  shippingAddress: {
    street: '',
    city: '',
    state: '',
    postcode: ''
  }
};

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
  renderMockupContent();
  
  // Listen for ESC key to close wizard modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeGiftingWizard();
    }
  });
});

/**
 * Clones the single source-of-truth HTML template and injects it
 * into both the Desktop container and the simulated iPhone Screen container.
 */
function renderMockupContent() {
  const template = document.getElementById('elora-site-template');
  const desktopTarget = document.getElementById('desktop-site-target');
  const mobileTarget = document.getElementById('mobile-site-target');
  
  if (template && desktopTarget && mobileTarget) {
    // Clear targets first to support re-rendering if needed
    desktopTarget.innerHTML = '';
    mobileTarget.innerHTML = '';

    // Clone and inject for Desktop View
    const desktopClone = template.content.cloneNode(true);
    desktopTarget.appendChild(desktopClone);
    
    // Clone and inject for Mobile Frame View
    const mobileClone = template.content.cloneNode(true);
    mobileTarget.appendChild(mobileClone);
  }
}

/**
 * Handles presentation view switching (Desktop Frame, iPhone Frame, Brand Board)
 */
function switchView(viewName) {
  // Update state
  state.currentView = viewName;
  
  // Toggle Active Button Styles
  const buttons = ['desktop', 'mobile', 'brand'];
  buttons.forEach(btn => {
    const el = document.getElementById(`btn-${btn}`);
    if (el) {
      if (btn === viewName) {
        el.classList.add('active');
      } else {
        el.classList.remove('active');
      }
    }
  });
  
  // Toggle Active View Panel Styles
  buttons.forEach(panel => {
    const el = document.getElementById(`panel-${panel}`);
    if (el) {
      if (panel === viewName) {
        el.classList.add('active');
      } else {
        el.classList.remove('active');
      }
    }
  });
}

/* ==========================================================================
   GIFTING WIZARD INTERACTIVE FLOW
   ========================================================================== */

/**
 * Opens the gifting wizard overlay. Optionally pre-selects a specific bouquet
 */
function openGiftingWizard(productData = null) {
  const modal = document.getElementById('gifting-wizard');
  if (modal) {
    modal.classList.add('active');
    resetWizard();
    
    if (productData) {
      // Set chosen product in state
      state.selectedVoucher.price = productData.price;
      state.selectedVoucher.name = productData.name + " (Bouquet)";
      
      // Update Step 1 active card visually
      const cards = document.querySelectorAll('.voucher-select-card');
      cards.forEach(card => {
        card.classList.remove('active');
        // Match by price since prices are unique in our curated showcase
        if (card.querySelector('.voucher-card-price').innerText === `$${productData.price}`) {
          card.classList.add('active');
          // Scroll the select grid to show this item if it's lower down
          card.scrollIntoView({ block: 'nearest' });
        }
      });

      // Advanced direct checkout flow:
      // Skip Step 1 (Voucher selection) and go straight to Step 2 (Delivery details),
      // defaulting to "Direct Address" delivery so the user can directly input address and purchase.
      state.wizardStep = 2;
      setContactMode('address');
      updateWizardUI();
    }
  }
}

/**
 * Closes the gifting wizard overlay
 */
function closeGiftingWizard() {
  const modal = document.getElementById('gifting-wizard');
  if (modal) {
    modal.classList.remove('active');
  }
}

/**
 * Resets the wizard variables and fields back to step 1
 */
function resetWizard() {
  state.wizardStep = 1;
  updateWizardUI();
  
  // Clear input fields
  document.getElementById('contact-input-field').value = '';
  document.getElementById('sender-name-field').value = '';
  document.getElementById('gift-note-field').value = '';
  document.getElementById('address-recipient-name').value = '';
  document.getElementById('address-street').value = '';
  document.getElementById('address-city').value = '';
  document.getElementById('address-state').value = '';
  document.getElementById('address-postcode').value = '';
  
  // Reset voucher styling cards to first selection (The Crimson Garden)
  const cards = document.querySelectorAll('.voucher-select-card');
  cards.forEach((card, index) => {
    if (index === 0) {
      card.classList.add('active');
    } else {
      card.classList.remove('active');
    }
  });
  
  // Reset contact mode bar to SMS
  setContactMode('sms');
  state.selectedVoucher = { price: 95, name: 'The Crimson Garden (Bouquet)' };
}

/**
 * Invoked when sender selects a voucher/bouquet card in Step 1
 */
function selectVoucher(price, name, cardElement) {
  // Update state
  state.selectedVoucher.price = price;
  state.selectedVoucher.name = name;
  
  // Toggle UI active styling
  const cards = document.querySelectorAll('.voucher-select-card');
  cards.forEach(card => card.classList.remove('active'));
  cardElement.classList.add('active');
}

/**
 * Toggles the delivery channel types (SMS, Email, Instagram DM, or Physical Address) in Step 2
 */
function setContactMode(mode) {
  state.contactMode = mode;
  
  const smsBtn = document.getElementById('mode-btn-sms');
  const emailBtn = document.getElementById('mode-btn-email');
  const socialBtn = document.getElementById('mode-btn-social');
  const addressBtn = document.getElementById('mode-btn-address');
  
  const contactGroup = document.getElementById('contact-input-group');
  const addressGroup = document.getElementById('address-form-fields');
  
  const label = document.getElementById('contact-input-label');
  const field = document.getElementById('contact-input-field');
  
  // Reset buttons active class
  smsBtn.classList.remove('active');
  emailBtn.classList.remove('active');
  socialBtn.classList.remove('active');
  addressBtn.classList.remove('active');
  
  // Show/Hide input forms based on direct address vs escrow link channels
  if (mode === 'address') {
    addressBtn.classList.add('active');
    contactGroup.style.display = 'none';
    addressGroup.classList.add('active');
  } else {
    contactGroup.style.display = 'flex';
    addressGroup.classList.remove('active');
    
    if (mode === 'sms') {
      smsBtn.classList.add('active');
      label.innerText = "Recipient's Mobile Number";
      field.placeholder = "e.g. +61 400 000 000";
      field.type = "tel";
    } else if (mode === 'email') {
      emailBtn.classList.add('active');
      label.innerText = "Recipient's Email Address";
      field.placeholder = "e.g. emily.smith@gmail.com";
      field.type = "email";
    } else if (mode === 'social') {
      socialBtn.classList.add('active');
      label.innerText = "Recipient's Instagram Handle";
      field.placeholder = "e.g. @emily_smith";
      field.type = "text";
    }
  }
}

/**
 * Handles transition to the next step (Wizard Step validation included)
 */
function wizardNext() {
  if (state.wizardStep === 1) {
    state.wizardStep = 2;
    updateWizardUI();
  } else if (state.wizardStep === 2) {
    // Validate inputs based on mode
    const senderInput = document.getElementById('sender-name-field').value.trim();
    if (!senderInput) {
      alert("Please enter your name so the recipient knows who the flowers are from.");
      return;
    }
    state.senderName = senderInput;
    state.giftNote = document.getElementById('gift-note-field').value.trim();

    if (state.contactMode === 'address') {
      // Validate direct physical address fields
      const recipientName = document.getElementById('address-recipient-name').value.trim();
      const street = document.getElementById('address-street').value.trim();
      const city = document.getElementById('address-city').value.trim();
      const st = document.getElementById('address-state').value.trim();
      const post = document.getElementById('address-postcode').value.trim();
      
      if (!recipientName || !street || !city || !st || !post) {
        alert("Please enter a complete physical delivery address (Recipient's Name, Street, Suburb/City, State, and Postcode).");
        return;
      }
      
      state.recipientName = recipientName;
      state.shippingAddress.street = street;
      state.shippingAddress.city = city;
      state.shippingAddress.state = st;
      state.shippingAddress.postcode = post;
      state.recipientContact = `${street}, ${city}, ${st} ${post}`;
    } else {
      // Validate escrow contact input handles
      const contactInput = document.getElementById('contact-input-field').value.trim();
      if (!contactInput) {
        alert(`Please enter a valid ${state.contactMode === 'sms' ? 'mobile number' : state.contactMode === 'email' ? 'email address' : 'Instagram handle'}.`);
        return;
      }
      state.recipientContact = contactInput;
      
      // Parse simulated names for SMS mock
      if (state.contactMode === 'social' && contactInput.startsWith('@')) {
        state.recipientName = contactInput.substring(1).charAt(0).toUpperCase() + contactInput.substring(2);
      } else if (state.contactMode === 'email') {
        const parts = contactInput.split('@')[0].split('.');
        state.recipientName = parts[0].charAt(0).toUpperCase() + parts[0].slice(1);
      } else {
        state.recipientName = "Amelia"; // fallback placeholder
      }
    }
    
    // Move to checkout summary step
    state.wizardStep = 3;
    populateSummaryUI();
    updateWizardUI();
    
  } else if (state.wizardStep === 3) {
    // Process "escrow purchase" or "direct payment" - proceed to success simulation
    state.wizardStep = 4;
    populateSuccessUI();
    updateWizardUI();
  }
}

/**
 * Moves back one step in the wizard modal
 */
function wizardBack() {
  if (state.wizardStep > 1 && state.wizardStep < 4) {
    state.wizardStep--;
    updateWizardUI();
  }
}

/**
 * Updates text content, visual state indicators, progress lines, and buttons
 */
function updateWizardUI() {
  // Update wizard forms active state
  for (let i = 1; i <= 4; i++) {
    const panel = document.getElementById(`form-step-${i}`);
    if (panel) {
      if (i === state.wizardStep) {
        panel.classList.add('active');
      } else {
        panel.classList.remove('active');
      }
    }
  }
  
  // Update step circular indicators
  for (let i = 1; i <= 4; i++) {
    const indicator = document.getElementById(`ind-step-${i}`);
    if (indicator) {
      if (i < state.wizardStep) {
        indicator.className = 'wizard-step-indicator completed';
        indicator.innerHTML = '✓';
      } else if (i === state.wizardStep) {
        indicator.className = 'wizard-step-indicator active';
        indicator.innerHTML = i;
      } else {
        indicator.className = 'wizard-step-indicator';
        indicator.innerHTML = i;
      }
    }
  }
  
  // Update wizard horizontal progress line width
  const progressLine = document.getElementById('wizard-progress-line');
  if (progressLine) {
    const widthPercentage = ((state.wizardStep - 1) / 3) * 100;
    progressLine.style.width = `${widthPercentage}%`;
  }
  
  // Manage Button states
  const btnBack = document.getElementById('btn-wizard-back');
  const btnNext = document.getElementById('btn-wizard-next');
  const buttonsBar = document.getElementById('wizard-buttons-container');
  
  if (state.wizardStep === 4) {
    // Hide footer buttons entirely on Success Step
    buttonsBar.style.display = 'none';
  } else {
    buttonsBar.style.display = 'flex';
    
    // Back Button visibility
    if (state.wizardStep === 1) {
      btnBack.style.display = 'none';
    } else {
      btnBack.style.display = 'block';
    }
    
    // Next Button text
    if (state.wizardStep === 3) {
      btnNext.innerText = state.contactMode === 'address' ? "Purchase & Ship Direct" : "Authorize & Hold Escrow";
    } else {
      btnNext.innerText = "Continue";
    }
  }
}

/**
 * Fills out checkout details in Step 3
 */
function populateSummaryUI() {
  document.getElementById('summary-voucher-name').innerText = state.selectedVoucher.name;
  document.getElementById('summary-voucher-price').innerText = `$${state.selectedVoucher.price}.00`;
  
  let channelText = "SMS Notification Link";
  if (state.contactMode === 'email') channelText = "Email Notification Link";
  if (state.contactMode === 'social') channelText = "Instagram DM Notification Link";
  if (state.contactMode === 'address') channelText = "Direct Courier Shipping (Mr Roses)";
  
  document.getElementById('summary-channel-type').innerText = channelText;
  document.getElementById('summary-channel-val').innerText = state.recipientContact;
  document.getElementById('summary-total-price').innerText = `$${state.selectedVoucher.price}.00`;

  // Dynamically customize the Trust Guarantee note in Step 3
  const guaranteeNote = document.querySelector('.escrow-guarantee-note');
  if (guaranteeNote) {
    const textDiv = guaranteeNote.querySelector('div');
    if (state.contactMode === 'address') {
      textDiv.innerHTML = `<strong>Priority Cold-Chain Shipping Backed by Mr Roses</strong><br>Your order is processed immediately. Flowers are picked fresh and shipped in prioritized climate-controlled distribution fleets. Real-time courier tracking details will be sent to your email.`;
    } else {
      textDiv.innerHTML = `<strong>The Elora Escrow Guarantee</strong><br>Funds are locked in secure escrow. They will receive the link instantly. You are only charged once they accept. If they reject or do not claim their bouquet within 7 days, your $${state.selectedVoucher.price}.00 will be instantly returned to your card.`;
    }
  }
}

/**
 * Fills out variables and formats notification/courier tracking templates in Step 4
 */
function populateSuccessUI() {
  const smsSim = document.getElementById('success-sms-simulation');
  const deliverySim = document.getElementById('success-delivery-timeline');
  const titleText = document.getElementById('success-title-text');
  const introText = document.getElementById('success-intro-text');

  if (state.contactMode === 'address') {
    // Show Courier Tracking timeline, Hide SMS mock
    smsSim.style.display = 'none';
    deliverySim.style.display = 'block';
    
    titleText.innerText = "Order Successfully Placed!";
    introText.innerText = "Your premium rose order has been registered for prioritized shipping. Below is your cold-chain shipment tracker:";
    
    // Fill out courier tracking details
    document.getElementById('track-bouquet-name').innerText = state.selectedVoucher.name.replace(' (Bouquet)', '');
    document.getElementById('track-bouquet-price').innerText = state.selectedVoucher.price;
    document.getElementById('track-recipient-val').innerText = state.recipientName;
    document.getElementById('track-address-val').innerText = `${state.shippingAddress.street}, ${state.shippingAddress.city}, ${state.shippingAddress.state}`;
  } else {
    // Show SMS mock, Hide Courier Tracking timeline
    smsSim.style.display = 'block';
    deliverySim.style.display = 'none';
    
    titleText.innerText = "Voucher Locked in Escrow!";
    introText.innerText = "The secure escrow has been established. Let's see what your recipient receives on their phone:";
    
    // SMS Notification simulation formatting
    const smsRecName = document.getElementById('success-sms-rec-name');
    const smsSenName = document.getElementById('success-sms-sen-name');
    
    if (smsRecName) smsRecName.innerText = state.recipientName;
    if (smsSenName) smsSenName.innerText = state.senderName;
    
    // Customization of SMS/Email preview based on channel
    const simHeader = smsSim.querySelector('.sms-header');
    const simBubble = smsSim.querySelector('.sms-bubble');
    
    if (state.contactMode === 'sms') {
      simHeader.innerText = "SMS Notification • Just Now";
      simBubble.innerHTML = `✨ <strong>Elora Gifting</strong>: ${state.recipientName}, a gorgeous floral gesture is waiting for you from ${state.senderName}. Click the link to choose your rose styling & enter where you'd like them delivered: <span class="sms-link">elora.co/claim?id=8C32</span>`;
    } else if (state.contactMode === 'email') {
      simHeader.innerText = "Elora Gifting • Invitation Email Inbox";
      simBubble.innerHTML = `✉️ <strong>Subject</strong>: Aman has sent you fresh flowers from Elora!<br><br>Hi ${state.recipientName},<br>A premium selection of farm-fresh roses is held for you in secure escrow. Click to select your bouquet design: <span class="sms-link">elora.co/claim?id=8C32</span>`;
    } else {
      simHeader.innerText = "Instagram Direct Message • Just Now";
      simBubble.innerHTML = `💬 <strong>Elora Gifting</strong>: Hi ${state.recipientName}, ${state.senderName} has sent you a premium rose voucher. Click below to claim and enter your delivery address: <span class="sms-link">elora.co/claim?id=8C32</span>`;
    }
  }
}

/**
 * Toggles the visibility of extra product cards in the curated collection grid
 */
function toggleMoreFlowers(buttonEl) {
  const section = buttonEl.closest('.elora-collection-section');
  if (section) {
    // Find collapsible cards that are hidden or visible
    const hiddenCards = section.querySelectorAll('.product-card.hidden-product, .product-card.visible-product');
    const isExpanding = buttonEl.innerText.toLowerCase().includes('see more') || buttonEl.innerText.toLowerCase().includes('more');
    
    hiddenCards.forEach(card => {
      if (isExpanding) {
        card.classList.remove('hidden-product');
        card.classList.add('visible-product');
      } else {
        card.classList.add('hidden-product');
        card.classList.remove('visible-product');
      }
    });
    
    // If collapsing, smoothly scroll back to the collection header
    if (!isExpanding) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    
    buttonEl.innerText = isExpanding ? 'See Less Collection' : 'See More Collection';
  }
}
