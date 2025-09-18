
const CACHE_PREFIX = 'gemini-code-reviewer-';

const createKeyString = (
    code: string, 
    language: string, 
    action: string, 
    targetLanguage?: string | null
): string => {
    return JSON.stringify({ code, language, action, targetLanguage });
};

const digest = async (message: string): Promise<string> => {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

export const generateCacheKey = async (
    code: string, 
    language: string, 
    action: string, 
    targetLanguage?: string | null
): Promise<string> => {
    const keyString = createKeyString(code, language, action, targetLanguage);
    const hashedKey = await digest(keyString);
    return `${CACHE_PREFIX}${hashedKey}`;
};


export const getFromCache = (key: string): string | null => {
  try {
    return sessionStorage.getItem(key);
  } catch (error) {
    console.warn('Could not read from session storage', error);
    return null;
  }
};

export const setToCache = (key: string, value: string): void => {
  try {
    sessionStorage.setItem(key, value);
  } catch (error) {
    console.warn('Could not write to session storage', error);
  }
};
