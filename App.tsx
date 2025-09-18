
import React, { useState, useCallback, useEffect } from 'react';
import Header from './components/Header';
import CodeEditor from './components/CodeEditor';
import ReviewDisplay from './components/ReviewDisplay';
import Toast from './components/Toast';
import Modal from './components/Modal';
import { 
  reviewCode, 
  explainCode, 
  generateTests, 
  translateCode,
  formatCode,
  refactorCode,
  analyzePerformance,
  addComments,
  generateDocs,
  findBugs,
  analyzeComplexity,
  convertToSimpleLanguage,
  scanForSecurity,
  suggestNames,
  generateReadme,
  addTypings,
  createInterface,
  optimizeImports,
  modernizeCode,
  generateApiDocs,
  convertToFunctional,
  checkAccessibility,
  internationalize,
  suggestArchitecture,
  lintCode,
  analyzeDependencies,
  testApiKey,
  estimateStoryPoints,
  createRegex,
  explainRegex,
  generateMockData,
  createCronJob
} from './services/geminiService';
import { generateCacheKey, getFromCache, setToCache } from './services/cacheService';
import { SUPPORTED_LANGUAGES, CodeAction, ACTIONS } from './constants';

const App: React.FC = () => {
  const [code, setCode] = useState<string>('');
  const [language, setLanguage] = useState<string>(SUPPORTED_LANGUAGES[0]);
  const [targetLanguage, setTargetLanguage] = useState<string>(SUPPORTED_LANGUAGES[2]); // Default to Python
  const [result, setResult] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [activeAction, setActiveAction] = useState<CodeAction>('review');
  const [isApiKeyConfigured, setIsApiKeyConfigured] = useState<boolean>(false);
  const [toast, setToast] = useState<{message: string; type: 'success' | 'error'} | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [apiLatency, setApiLatency] = useState<number | null>(null);
  const [isCachedResult, setIsCachedResult] = useState<boolean>(false);

  useEffect(() => {
    const keyConfigured = process.env.API_KEY && process.env.API_KEY.trim() !== '';
    setIsApiKeyConfigured(keyConfigured);
    if (!keyConfigured) {
        setIsModalOpen(true);
    }
  }, []);

  const handleTestConnection = useCallback(async () => {
    if (!isApiKeyConfigured) return;
    setToast(null);
    try {
        await testApiKey();
        setToast({ message: 'Conexión con la API de Gemini exitosa.', type: 'success' });
    } catch (e) {
        const errorMessage = e instanceof Error ? e.message : 'Ocurrió un error desconocido.';
        setToast({ message: errorMessage, type: 'error' });
    }
  }, [isApiKeyConfigured]);

  const handleSubmit = useCallback(async () => {
    if (!isApiKeyConfigured) {
      setError("La API_KEY de Gemini no está configurada. Por favor, configúrala para utilizar la aplicación.");
      return;
    }

    // Reset states for new request
    setIsLoading(true);
    setError(null);
    setResult('');
    setApiLatency(null);
    setIsCachedResult(false);

    // Caching logic
    try {
        const cacheKey = await generateCacheKey(code, language, activeAction, activeAction === 'translate' ? targetLanguage : null);
        const cachedResult = getFromCache(cacheKey);

        if (cachedResult) {
            setResult(cachedResult);
            setIsCachedResult(true);
            setIsLoading(false);
            return;
        }
    } catch (e) {
        console.error("Cache key generation failed, proceeding with API call", e);
    }
    
    const startTime = performance.now();
    try {
      let response: string;
      switch (activeAction) {
        case 'review':
          response = await reviewCode(code, language);
          break;
        case 'explain':
          response = await explainCode(code, language);
          break;
        case 'test':
          response = await generateTests(code, language);
          break;
        case 'translate':
          response = await translateCode(code, language, targetLanguage);
          break;
        case 'format':
          response = await formatCode(code, language);
          break;
        case 'lint':
          response = await lintCode(code, language);
          break;
        case 'refactor':
          response = await refactorCode(code, language);
          break;
        case 'performance':
          response = await analyzePerformance(code, language);
          break;
        case 'comments':
          response = await addComments(code, language);
          break;
        case 'docs':
          response = await generateDocs(code, language);
          break;
        case 'debug':
          response = await findBugs(code, language);
          break;
        case 'complexity':
          response = await analyzeComplexity(code, language);
          break;
        case 'simple':
          response = await convertToSimpleLanguage(code, language);
          break;
        case 'security':
          response = await scanForSecurity(code, language);
          break;
        case 'naming':
          response = await suggestNames(code, language);
          break;
        case 'generateReadme':
          response = await generateReadme(code, language);
          break;
        case 'addTypings':
          response = await addTypings(code, language);
          break;
        case 'createInterface':
          response = await createInterface(code, language);
          break;
        case 'optimizeImports':
          response = await optimizeImports(code, language);
          break;
        case 'modernizeCode':
          response = await modernizeCode(code, language);
          break;
        case 'generateApiDocs':
          response = await generateApiDocs(code, language);
          break;
        case 'convertToFunctional':
          response = await convertToFunctional(code, language);
          break;
        case 'checkAccessibility':
          response = await checkAccessibility(code, language);
          break;
        case 'internationalize':
          response = await internationalize(code, language);
          break;
        case 'suggestArchitecture':
          response = await suggestArchitecture(code, language);
          break;
        case 'analyzeDependencies':
          response = await analyzeDependencies(code, language);
          break;
        case 'estimateStoryPoints':
          response = await estimateStoryPoints(code, language);
          break;
        case 'createRegex':
          response = await createRegex(code, language);
          break;
        case 'explainRegex':
          response = await explainRegex(code, language);
          break;
        case 'generateMockData':
          response = await generateMockData(code, language);
          break;
        case 'createCronJob':
          response = await createCronJob(code, language);
          break;
        default:
          throw new Error('Invalid action selected');
      }
      const endTime = performance.now();
      setApiLatency(endTime - startTime);
      setResult(response);
      
      try {
        const cacheKey = await generateCacheKey(code, language, activeAction, activeAction === 'translate' ? targetLanguage : null);
        setToCache(cacheKey, response);
      } catch (e) {
        console.error("Failed to set cache", e);
      }

    } catch (e) {
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError('An unexpected error occurred.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [code, language, activeAction, targetLanguage, isApiKeyConfigured]);

  const resultTitle = ACTIONS.find(a => a.id === activeAction)?.name || 'Resultado';

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 flex flex-col">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Configuración de API Key Requerida"
      >
        <div className="space-y-4 text-gray-300">
          <p>
            Para utilizar esta aplicación, necesitas configurar tu propia API Key de Gemini.
          </p>
          <p>
            Puedes obtener tu clave desde Google AI Studio. Una vez que la tengas, debes configurarla como una variable de entorno en este entorno de desarrollo.
          </p>
          <div className="bg-gray-900 p-3 rounded-md">
            <code className="text-sm text-cyan-400">process.env.API_KEY = "TU_API_KEY_AQUI"</code>
          </div>
          <p>
            Asegúrate de reemplazar <code className="text-xs bg-gray-700 p-1 rounded">"TU_API_KEY_AQUI"</code> con tu clave real.
          </p>
          <a
            href="https://aistudio.google.com/app/apikey"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block w-full text-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-md transition-colors"
          >
            Obtener una API Key de Gemini
          </a>
        </div>
      </Modal>

      <Header 
        onTestConnection={handleTestConnection} 
        isApiKeyConfigured={isApiKeyConfigured}
        onHelpClick={() => setIsModalOpen(true)}
      />
      <main className="flex-grow container mx-auto p-4 lg:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full min-h-[calc(100vh-150px)]">
          <CodeEditor
            code={code}
            setCode={setCode}
            language={language}
            setLanguage={setLanguage}
            targetLanguage={targetLanguage}
            setTargetLanguage={setTargetLanguage}
            onSubmit={handleSubmit}
            isLoading={isLoading}
            activeAction={activeAction}
            setActiveAction={setActiveAction}
            isApiKeyConfigured={isApiKeyConfigured}
          />
          <ReviewDisplay
            result={result}
            isLoading={isLoading}
            error={error}
            title={resultTitle}
            apiLatency={apiLatency}
            isCachedResult={isCachedResult}
          />
        </div>
      </main>
      <footer className="text-center p-4 text-gray-500 text-sm">
        Desarrollado con la API de Gemini.
      </footer>
    </div>
  );
};

export default App;
