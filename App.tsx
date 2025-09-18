
import React, { useState, useCallback } from 'react';
import Header from './components/Header';
import CodeEditor from './components/CodeEditor';
import ReviewDisplay from './components/ReviewDisplay';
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
  analyzeDependencies
} from './services/geminiService';
import { SUPPORTED_LANGUAGES, CodeAction, ACTIONS } from './constants';

const App: React.FC = () => {
  const [code, setCode] = useState<string>('');
  const [language, setLanguage] = useState<string>(SUPPORTED_LANGUAGES[0]);
  const [targetLanguage, setTargetLanguage] = useState<string>(SUPPORTED_LANGUAGES[2]); // Default to Python
  const [result, setResult] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [activeAction, setActiveAction] = useState<CodeAction>('review');

  const handleSubmit = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setResult('');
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
        default:
          throw new Error('Invalid action selected');
      }
      setResult(response);
    } catch (e) {
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError('An unexpected error occurred.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [code, language, activeAction, targetLanguage]);

  const resultTitle = ACTIONS.find(a => a.id === activeAction)?.name || 'Resultado';

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 flex flex-col">
      <Header />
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
          />
          <ReviewDisplay
            result={result}
            isLoading={isLoading}
            error={error}
            title={resultTitle}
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