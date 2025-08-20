import React, { createContext, useContext } from 'react';

export const LanguageContext = createContext({ language: 'fr', setLanguage: () => {}, t: (k) => k });

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within a LanguageContext.Provider');
  return ctx;
};