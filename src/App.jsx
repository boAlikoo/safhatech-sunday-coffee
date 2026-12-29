import { useEffect, useMemo, useState } from 'react';
import { restaurantConfig } from './config/restaurant.js';
import { featuresConfig } from './config/features.js';
import { currencyConfig } from './config/currency.js';
import { categories } from './data/categories.js';
import { menuItems } from './data/menu.js';
import { translations } from './data/translations.js';
import { buildCartEntry, validateRestoredCart } from './utils/cart.js';
import { calculateCartSubtotalCents } from './utils/currency.js';
import {
  formatRestaurantLocalTime,
  getOpeningHoursRows,
  getZonedDateParts,
  isRestaurantOpen,
} from './utils/openingHours.js';
import {
  getStorageKeys,
  readRestaurantStorage,
  writeStorageJson,
} from './utils/storage.js';
import { Header } from './components/Header.jsx';
import { HeroBanner } from './components/HeroBanner.jsx';
import { MenuControls } from './components/MenuControls.jsx';
import { FeaturedSection } from './components/FeaturedSection.jsx';
import { MenuSection } from './components/MenuSection.jsx';
import { ProductDetailModal } from './components/ProductDetailModal.jsx';
import { CartDrawer } from './components/CartDrawer.jsx';
import { WhatsAppOrderModal } from './components/WhatsAppOrderModal.jsx';
import { RestaurantInfoSection } from './components/RestaurantInfoSection.jsx';
import { MobileBottomNav } from './components/MobileBottomNav.jsx';
import { Footer } from './components/Footer.jsx';
import { useScrollReveal } from './hooks/useScrollReveal.js';

const storageKeys = getStorageKeys(restaurantConfig.id);

function normalizeSearchText(value) {
  return value.toLowerCase().normalize('NFC')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .trim();
}

function getInitialLanguage() {
  const saved = readRestaurantStorage(restaurantConfig.id, 'language', 'en');
  return saved === 'ar' ? 'ar' : 'en';
}

function getInitialCurrency() {
  const saved = readRestaurantStorage(restaurantConfig.id, 'currency', currencyConfig.defaultCurrency);
  return currencyConfig.supportedCurrencies.includes(saved)
    ? saved
    : currencyConfig.defaultCurrency;
}

function getInitialCart() {
  const saved = readRestaurantStorage(restaurantConfig.id, 'cart', []);
  return validateRestoredCart(saved, menuItems);
}

export default function App() {
  const features = featuresConfig;

  const [language, setLanguage] = useState(getInitialLanguage);
  const [currency, setCurrency] = useState(getInitialCurrency);
  const [cartItems, setCartItems] = useState(getInitialCart);

  const [selectedCategoryId, setSelectedCategoryId] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [activeDish, setActiveDish] = useState(null);
  const [editingCartEntry, setEditingCartEntry] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(() => new Date());

  const t = translations[language] || translations.en;

  // Keep document language & RTL/LTR direction synchronized
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.title = `${restaurantConfig.name[language]} | ${restaurantConfig.tagline[language]}`;
    writeStorageJson(storageKeys.language, language);
  }, [language]);

  // Persist currency choice
  useEffect(() => {
    writeStorageJson(storageKeys.currency, currency);
  }, [currency]);

  // Persist minimal cart payload (no personal customer data stored)
  useEffect(() => {
    const compactPayload = cartItems.map((entry) => ({
      itemId: entry.itemId,
      portionId: entry.portionId,
      extraIds: entry.extraIds,
      specialInstructions: entry.specialInstructions,
      quantity: entry.quantity,
    }));
    writeStorageJson(storageKeys.cart, compactPayload);
  }, [cartItems]);

  // Refresh Beirut opening status every minute
  useEffect(() => {
    let timerId;

    function refreshClock() {
      clearTimeout(timerId);
      const now = new Date();
      setCurrentTime(now);
      timerId = setTimeout(refreshClock, 60000 - (now.getTime() % 60000));
    }

    refreshClock();
    document.addEventListener('visibilitychange', refreshClock);
    return () => {
      clearTimeout(timerId);
      document.removeEventListener('visibilitychange', refreshClock);
    };
  }, []);

  const isOpen = useMemo(
    () =>
      isRestaurantOpen(
        currentTime,
        restaurantConfig.openingHours,
        restaurantConfig.timezone
      ),
    [currentTime]
  );

  const localTimeLabel = useMemo(
    () => formatRestaurantLocalTime(currentTime, language, restaurantConfig.timezone),
    [currentTime, language]
  );

  const openingHoursRows = useMemo(
    () => getOpeningHoursRows(restaurantConfig.openingHours, language, t.status.closed),
    [language, t.status.closed]
  );

  const { dayIndex } = getZonedDateParts(currentTime, restaurantConfig.timezone);
  const todayHours = openingHoursRows.find((row, index) => {
    const day = dayIndex || 7;
    return row.id <= day && day < (openingHoursRows[index + 1]?.id ?? 8);
  })?.hoursLabel ?? t.status.closed;

  const filteredItems = useMemo(() => {
    const normalizedQuery = features.enableSearch
      ? normalizeSearchText(searchQuery)
      : '';

    return menuItems.filter((item) => {
      const matchesCategory =
        selectedCategoryId === 'all' || item.categoryId === selectedCategoryId;

      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;

      return (
        normalizeSearchText(item.name.en).includes(normalizedQuery) ||
        normalizeSearchText(item.name.ar).includes(normalizedQuery) ||
        normalizeSearchText(item.description.en).includes(normalizedQuery) ||
        normalizeSearchText(item.description.ar).includes(normalizedQuery)
      );
    });
  }, [selectedCategoryId, searchQuery, features.enableSearch]);

  const popularItems = useMemo(
    () => menuItems.filter((item) => item.isPopular).sort((a, b) =>
      categories.findIndex((category) => category.id === a.categoryId) -
      categories.findIndex((category) => category.id === b.categoryId)
    ),
    []
  );

  const specialOfferItem = useMemo(
    () => menuItems.find((item) => item.isSpecialOffer) || null,
    []
  );

  const cartCount = useMemo(
    () => cartItems.reduce((sum, entry) => sum + entry.quantity, 0),
    [cartItems]
  );

  function upsertCartEntry(newEntry, replacingSignature = null) {
    if (!newEntry) return;
    setCartItems((prev) => {
      const baseList = replacingSignature
        ? prev.filter((entry) => entry.signature !== replacingSignature)
        : prev;

      const existingIndex = baseList.findIndex(
        (entry) => entry.signature === newEntry.signature
      );

      if (existingIndex === -1) {
        return [...baseList, newEntry];
      }

      return baseList.map((entry, idx) =>
        idx === existingIndex
          ? {
              ...entry,
              quantity: Math.min(99, entry.quantity + newEntry.quantity),
            }
          : entry
      );
    });
  }

  function handleQuickAdd(item) {
    if (!features.enableCart) return;
    const entry = buildCartEntry(item);
    upsertCartEntry(entry);
  }

  function handleSaveFromModal({
    item,
    portionId,
    extraIds,
    specialInstructions,
    quantity,
    replacingSignature,
  }) {
    const entry = buildCartEntry(item, {
      portionId,
      extraIds,
      specialInstructions,
      quantity,
    });
    upsertCartEntry(entry, replacingSignature);
    setActiveDish(null);
    setEditingCartEntry(null);
    if (replacingSignature) {
      setIsCartOpen(true);
    }
  }

  function handleUpdateQuantity(signature, nextQuantity) {
    if (nextQuantity < 1) {
      setCartItems((prev) => prev.filter((entry) => entry.signature !== signature));
      return;
    }

    setCartItems((prev) =>
      prev.map((entry) =>
        entry.signature === signature
          ? { ...entry, quantity: Math.min(99, nextQuantity) }
          : entry
      )
    );
  }

  function handleEditCartItem(entry) {
    const item = menuItems.find((dish) => dish.id === entry.itemId);
    if (!item) return;
    setIsCartOpen(false);
    setEditingCartEntry(entry);
    setActiveDish(item);
  }

  function handleRemoveCartItem(signature) {
    setCartItems((prev) => prev.filter((entry) => entry.signature !== signature));
  }

  function handleClearCart() {
    setCartItems([]);
  }

  function scrollToMenuResults() {
    requestAnimationFrame(() => {
      const results = document.getElementById('menu-results');
      const controls = document.getElementById('menu');
      if (results && controls) {
        results.style.scrollMarginTop = getComputedStyle(controls).position === 'sticky'
          ? `${controls.offsetHeight}px`
          : '';
        results.scrollIntoView({ block: 'start' });
      }
    });
  }

  function handleSelectCategory(categoryId) {
    setSelectedCategoryId(categoryId);
    if (categoryId === 'all' && !searchQuery.trim()) {
      document.getElementById('menu')?.scrollIntoView();
    } else {
      scrollToMenuResults();
    }
  }

  function handleResetFilters() {
    setSelectedCategoryId('all');
    setSearchQuery('');
  }

  function handleOpenDish(item) {
    if (!features.enableCustomization) return;
    setEditingCartEntry(null);
    setActiveDish(item);
  }

  // Re-observe newly rendered products whenever the visible list changes.
  useScrollReveal(`${language}|${selectedCategoryId}|${searchQuery}`);

  const showFeaturedSection =
    features.enablePopularAndOffers &&
    selectedCategoryId === 'all' &&
    searchQuery.trim() === '';

  return (
    <div className="min-h-screen bg-white text-charcoal">
      <div id="menu-page" className="flex min-h-screen flex-col pb-[calc(4rem+env(safe-area-inset-bottom))] sm:pb-0">
        <Header
          restaurant={restaurantConfig}
          language={language}
          onLanguageChange={setLanguage}
          currency={currency}
          onCurrencyChange={setCurrency}
          features={features}
          cartCount={cartCount}
          onOpenCart={() => setIsCartOpen(true)}
          t={t}
        />

        <main className="flex-1">
          <HeroBanner
            restaurant={restaurantConfig}
            language={language}
            isOpen={isOpen}
            todayHours={todayHours}
            t={t}
          />

          <div>
            <MenuControls
              categories={categories}
              selectedCategoryId={selectedCategoryId}
              onSelectCategory={handleSelectCategory}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              enableSearch={features.enableSearch}
              language={language}
              t={t}
            />

            {showFeaturedSection && (
              <FeaturedSection
                popularItems={popularItems}
                specialOfferItem={specialOfferItem}
                language={language}
                currency={currency}
                lbpRate={currencyConfig.lbpRate}
                features={features}
                onSelectDish={handleOpenDish}
                onQuickAdd={handleQuickAdd}
                t={t}
              />
            )}

            <div id="menu-results">
              <MenuSection
                categories={categories}
                filteredItems={filteredItems}
                selectedCategoryId={selectedCategoryId}
                language={language}
                currency={currency}
                lbpRate={currencyConfig.lbpRate}
                features={features}
                onSelectDish={handleOpenDish}
                onQuickAdd={handleQuickAdd}
                onResetFilters={() => {
                  handleResetFilters();
                  document.getElementById('menu')?.scrollIntoView();
                }}
                t={t}
              />
            </div>
          </div>

          <RestaurantInfoSection
            restaurant={restaurantConfig}
            language={language}
            isOpen={isOpen}
            localTimeLabel={localTimeLabel}
            openingHoursRows={openingHoursRows}
            t={t}
          />
        </main>

        <Footer restaurant={restaurantConfig} language={language} openingHoursRows={openingHoursRows} t={t} />

        <MobileBottomNav
          features={features}
          cartCount={cartCount}
          totalCents={calculateCartSubtotalCents(cartItems)}
          currency={currency}
          lbpRate={currencyConfig.lbpRate}
          language={language}
          onOpenCart={() => setIsCartOpen(true)}
          t={t}
        />
      </div>

      {features.enableCustomization && activeDish && (
        <ProductDetailModal
          key={`${activeDish.id}-${editingCartEntry?.signature || 'new'}`}
          item={activeDish}
          editingCartEntry={editingCartEntry}
          language={language}
          currency={currency}
          lbpRate={currencyConfig.lbpRate}
          enableCart={features.enableCart}
          onSaveToCart={handleSaveFromModal}
          onClose={() => {
            setActiveDish(null);
            if (editingCartEntry) setIsCartOpen(true);
            setEditingCartEntry(null);
          }}
          t={t}
        />
      )}

      {features.enableCart && isCartOpen && (
        <CartDrawer
          cartItems={cartItems}
          language={language}
          currency={currency}
          lbpRate={currencyConfig.lbpRate}
          enableWhatsAppOrdering={features.enableWhatsAppOrdering}
          onUpdateQuantity={handleUpdateQuantity}
          onEditItem={handleEditCartItem}
          onRemoveItem={handleRemoveCartItem}
          onClearCart={handleClearCart}
          onProceedToCheckout={() => {
            setIsCartOpen(false);
            setIsCheckoutOpen(true);
          }}
          onClose={() => setIsCartOpen(false)}
          t={t}
        />
      )}

      {features.enableCart && features.enableWhatsAppOrdering && (
        <WhatsAppOrderModal
          isOpen={isCheckoutOpen}
          cartItems={cartItems}
          language={language}
          currency={currency}
          lbpRate={currencyConfig.lbpRate}
          restaurant={restaurantConfig}
          onBackToCart={() => {
            setIsCheckoutOpen(false);
            setIsCartOpen(true);
          }}
          onClose={() => setIsCheckoutOpen(false)}
          t={t}
        />
      )}
    </div>
  );
}
