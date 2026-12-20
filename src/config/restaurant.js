// Day keys run from Sunday (0) through Saturday (6).
export const restaurantConfig = {
  "id": "sunday-coffee",
  "logo": new URL('../assets/images/sunrise.svg', import.meta.url).href,
  "heroImage": new URL('../assets/images/hero.webp', import.meta.url).href,
  "name": {
    "en": "Sunday Coffee",
    "ar": "صنداي كوفي"
  },
  "tagline": {
    "en": "Good coffee. Better days.",
    "ar": "قهوة طيّبة. أيام أحلى."
  },
  "description": {
    "en": "A sunny Beirut café for espresso, iced matcha, fresh pastries and breakfast.",
    "ar": "مقهى مشرق في بيروت يقدّم الإسبريسو والماتشا المثلّجة والمخبوزات الطازجة والفطور."
  },
  "highlights": [
    {
      "id": "coffee",
      "icon": "Leaf",
      "label": {
        "en": "Specialty Coffee",
        "ar": "قهوة مختصّة"
      }
    },
    {
      "id": "bakery",
      "icon": "ChefHat",
      "label": {
        "en": "Fresh Bakery",
        "ar": "مخبوزات طازجة"
      }
    }
  ],
  "location": {
    "en": "Beirut, Lebanon",
    "ar": "بيروت، لبنان"
  },
  "timezone": "Asia/Beirut",
  "openingHours": {
    "timezoneLabel": {
      "en": "Beirut Time (EET/EEST)",
      "ar": "بتوقيت بيروت"
    },
    "rulesByDay": {
      "0": {
        "openHour": 7,
        "openMinute": 0,
        "closeHour": 22,
        "closeMinute": 0
      },
      "1": {
        "openHour": 7,
        "openMinute": 0,
        "closeHour": 22,
        "closeMinute": 0
      },
      "2": {
        "openHour": 7,
        "openMinute": 0,
        "closeHour": 22,
        "closeMinute": 0
      },
      "3": {
        "openHour": 7,
        "openMinute": 0,
        "closeHour": 22,
        "closeMinute": 0
      },
      "4": {
        "openHour": 7,
        "openMinute": 0,
        "closeHour": 22,
        "closeMinute": 0
      },
      "5": {
        "openHour": 7,
        "openMinute": 0,
        "closeHour": 22,
        "closeMinute": 0
      },
      "6": {
        "openHour": 7,
        "openMinute": 0,
        "closeHour": 22,
        "closeMinute": 0
      }
    }
  },
  "contact": {
    "whatsappNumber": "96181718414",
    "phoneNumber": "96181718414",
    "instagramUrl": "",
    "googleMapsUrl": ""
  },
  "isDemo": false,
  "attribution": {
    "studioName": "Safhatech",
    "studioNameAr": "صفحتك"
  }
};
