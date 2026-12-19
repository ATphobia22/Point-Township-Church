'use strict';

const announce = (message) => {
  const liveRegion = document.getElementById('interaction-status');
  if (liveRegion) liveRegion.textContent = message;
};

const menuToggle = document.getElementById('menu-toggle');
const primaryNav = document.getElementById('primary-nav');

if (menuToggle && primaryNav) {
  const closeMenu = () => {
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation menu');
    primaryNav.classList.remove('is-open');
  };
  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation menu' : 'Close navigation menu');
    primaryNav.classList.toggle('is-open', !isOpen);
  });
  primaryNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && primaryNav.classList.contains('is-open')) {
      closeMenu();
      menuToggle.focus();
    }
  });
  document.addEventListener('click', (event) => {
    if (!primaryNav.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
  });
}

const root = document.documentElement;
let fontScale = 1;
const applyFontScale = () => root.style.setProperty('--font-scale', fontScale.toFixed(2));
const smallerText = document.getElementById('text-smaller');
const largerText = document.getElementById('text-larger');
if (smallerText) smallerText.addEventListener('click', () => {
  fontScale = Math.max(0.9, Number((fontScale - 0.05).toFixed(2)));
  applyFontScale();
  announce('Text size ' + Math.round(fontScale * 100) + ' percent.');
});
if (largerText) largerText.addEventListener('click', () => {
  fontScale = Math.min(1.2, Number((fontScale + 0.05).toFixed(2)));
  applyFontScale();
  announce('Text size ' + Math.round(fontScale * 100) + ' percent.');
});

const locations = {
  main: {
    name: 'Point Township Church',
    address: '12611 Bonebank Rd., Mount Vernon, IN 47620',
    directions: 'https://www.google.com/maps/search/?api=1&query=12611+Bonebank+Rd%2C+Mount+Vernon%2C+IN+47620'
  },
  beyond: {
    name: 'Beyond The Walls',
    address: '424 Vine St., Mount Vernon, IN 47620',
    directions: 'https://www.google.com/maps/search/?api=1&query=424+Vine+St%2C+Mount+Vernon%2C+IN+47620'
  }
};
const locationSelect = document.getElementById('location-select');
const selectedLocation = document.getElementById('selected-location');
const selectedAddress = document.getElementById('selected-address');
const directionsLink = document.getElementById('directions-link');
if (locationSelect && selectedLocation && selectedAddress && directionsLink) {
  locationSelect.addEventListener('change', () => {
    const chosen = locations[locationSelect.value];
    if (!chosen) return;
    selectedLocation.textContent = chosen.name;
    selectedAddress.textContent = chosen.address;
    directionsLink.href = chosen.directions;
    announce(chosen.name + ' selected. ' + chosen.address + '.');
  });
}

document.querySelectorAll('[data-copy]').forEach((button) => {
  button.addEventListener('click', async () => {
    const address = button.getAttribute('data-copy');
    if (!address) return;
    try {
      await navigator.clipboard.writeText(address);
      announce('Copied ' + address + ' to clipboard.');
      const originalText = button.textContent;
      button.textContent = 'Copied';
      window.setTimeout(() => { button.textContent = originalText || 'Copy address'; }, 1600);
    } catch (error) {
      announce('Clipboard access is unavailable. Address: ' + address);
    }
  });
});

const verses = [
  { text: '“God is our refuge and strength, a very present help in trouble.”', reference: 'Psalm 46:1 · King James Version' },
  { text: '“Let all that you do be done in love.”', reference: '1 Corinthians 16:14 · King James Version' },
  { text: '“The Lord is my shepherd; I shall not want.”', reference: 'Psalm 23:1 · King James Version' },
  { text: '“Be strong and of a good courage; be not afraid, neither be thou dismayed: for the Lord thy God is with thee whithersoever thou goest.”', reference: 'Joshua 1:9 · King James Version' },
  { text: '“Come unto me, all ye that labour and are heavy laden, and I will give you rest.”', reference: 'Matthew 11:28 · King James Version' }
];
const nextVerse = document.getElementById('scripture-next');
const verseText = document.getElementById('scripture-text');
const verseReference = document.getElementById('scripture-reference');
let verseIndex = 0;
if (nextVerse && verseText && verseReference) {
  nextVerse.addEventListener('click', () => {
    verseIndex = (verseIndex + 1) % verses.length;
    verseText.textContent = verses[verseIndex].text;
    verseReference.textContent = verses[verseIndex].reference;
    announce('Scripture changed to ' + verses[verseIndex].reference + '.');
  });
}
const year = document.getElementById('current-year');
if (year) year.textContent = String(new Date().getFullYear());