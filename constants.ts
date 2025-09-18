
export const SUPPORTED_LANGUAGES = [
  'JavaScript',
  'TypeScript',
  'Python',
  'Java',
  'C++',
  'C#',
  'Go',
  'Rust',
  'HTML',
  'CSS',
  'SQL',
  'Ruby',
  'PHP'
];

export type CodeAction = 'review' | 'explain' | 'test' | 'translate' | 'format' | 'lint' | 'refactor' | 'performance' | 'comments' | 'docs' | 'debug' | 'complexity' | 'simple' | 'security' | 'naming' | 'generateReadme' | 'addTypings' | 'createInterface' | 'optimizeImports' | 'modernizeCode' | 'generateApiDocs' | 'convertToFunctional' | 'checkAccessibility' | 'internationalize' | 'suggestArchitecture' | 'analyzeDependencies' | 'estimateStoryPoints' | 'createRegex' | 'explainRegex' | 'generateMockData' | 'createCronJob';

export const ACTIONS: { id: CodeAction; name: string }[] = [
    { id: 'review', name: 'Revisar' },
    { id: 'explain', name: 'Explicar' },
    { id: 'test', name: 'Generar Pruebas' },
    { id: 'translate', name: 'Traducir' },
    { id: 'format', name: 'Formatear' },
    { id: 'lint', name: 'Lint' },
    { id: 'refactor', name: 'Refactorizar' },
    { id: 'performance', name: 'Analizar Rendimiento' },
    { id: 'comments', name: 'Añadir Comentarios' },
    { id: 'docs', name: 'Generar Docs' },
    { id: 'debug', name: 'Buscar Bugs' },
    { id: 'complexity', name: 'Análisis de Complejidad' },
    { id: 'simple', name: 'Lenguaje Sencillo' },
    { id: 'security', name: 'Escanear Seguridad' },
    { id: 'naming', name: 'Sugerir Nombres' },
    { id: 'generateReadme', name: 'Generar README' },
    { id: 'addTypings', name: 'Añadir Tipos' },
    { id: 'createInterface', name: 'Crear Interfaz' },
    { id: 'optimizeImports', name: 'Optimizar Imports' },
    { id: 'modernizeCode', name: 'Modernizar Código' },
    { id: 'generateApiDocs', name: 'Generar Docs API' },
    { id: 'convertToFunctional', name: 'Convertir a Funcional' },
    { id: 'checkAccessibility', name: 'Revisar Accesibilidad' },
    { id: 'internationalize', name: 'Internacionalizar' },
    { id: 'suggestArchitecture', name: 'Sugerir Arquitectura' },
    { id: 'analyzeDependencies', name: 'Analizar Dependencias' },
    { id: 'estimateStoryPoints', name: 'Estimar Puntos' },
    { id: 'createRegex', name: 'Crear Regex' },
    { id: 'explainRegex', name: 'Explicar Regex' },
    { id: 'generateMockData', name: 'Generar Datos Mock' },
    { id: 'createCronJob', name: 'Crear Cron Job' },
];

export const LANGUAGE_MODE_MAP: { [key: string]: string | object } = {
  'JavaScript': 'javascript',
  'TypeScript': { name: 'javascript', typescript: true },
  'Python': 'python',
  'Java': 'text/x-java',
  'C++': 'text/x-c++src',
  'C#': 'text/x-csharp',
  'Go': 'go',
  'Rust': 'rust',
  'HTML': 'htmlmixed',
  'CSS': 'css',
  'SQL': 'sql',
  'Ruby': 'ruby',
  'PHP': 'php'
};
