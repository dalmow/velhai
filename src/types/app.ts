export type Theme = 'light' | 'dark'
export type Language = 'en' | 'es' | 'pt-BR'
export type Screen = 'choose' | 'local' | 'create' | 'join' | 'online'

export type TranslationLabels = Readonly<Record<string, string>>
export type Translations = Readonly<Record<Language, TranslationLabels>>
