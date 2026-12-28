import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from '@/locales/en/translation.json'
import si from '@/locales/si/translation.json'

const STORAGE_KEY = 'classlink.language'

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, si: { translation: si } },
  lng: localStorage.getItem(STORAGE_KEY) ?? 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
})

function remember(language) {
  localStorage.setItem(STORAGE_KEY, language)
  document.documentElement.lang = language
}

document.documentElement.lang = i18n.language
i18n.on('languageChanged', remember)

export default i18n
