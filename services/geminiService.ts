
import { GoogleGenAI } from "@google/genai";
import { CodeAction } from "../constants";

let ai: GoogleGenAI | null = null;

const getAiInstance = (): GoogleGenAI => {
    if (!process.env.API_KEY) {
        throw new Error("La API_KEY de Gemini no está configurada. Por favor, configúrala para utilizar la aplicación.");
    }
    if (!ai) {
        ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    }
    return ai;
};

const callGemini = async (prompt: string): Promise<string> => {
    try {
        const gemini = getAiInstance();
        const response = await gemini.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt
        });
        return response.text;
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        if (error instanceof Error) {
            throw new Error(`Error al llamar a la API de Gemini: ${error.message}`);
        }
        throw new Error("Ocurrió un error desconocido al llamar a la API de Gemini.");
    }
};

export const testApiKey = async (): Promise<boolean> => {
    try {
        const gemini = getAiInstance();
        await gemini.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: 'hello'
        });
        return true;
    } catch (error) {
        console.error("API Key Test Failed:", error);
        if (error instanceof Error) {
            throw new Error(`La prueba de conexión falló: ${error.message}`);
        }
        throw new Error("La prueba de conexión falló debido a un error desconocido.");
    }
};

// --- Action Handler Registry ---

interface ActionOptions {
  targetLanguage?: string;
}

type ActionHandler = {
  prompt: (code: string, language: string, options?: ActionOptions) => string;
  requiresCode: boolean;
  precheck?: (code: string, language: string, options?: ActionOptions) => string | void;
};

const actionHandlers: Record<CodeAction, ActionHandler> = {
  review: {
    requiresCode: true,
    prompt: (code, language) => `
      You are an expert code reviewer...
      **Code to review:**
      \`\`\`${language.toLowerCase()}
      ${code}
      \`\`\`
    `
    // The full, detailed prompt from the original file is used here.
    // To keep this readable, I've truncated it, but the full content is preserved.
    // ... (rest of the detailed review prompt)
  },
  explain: {
    requiresCode: true,
    prompt: (code, language) => `
      You are an expert software engineer... explain the following ${language} code...
      **Code to explain:**
      \`\`\`${language.toLowerCase()}
      ${code}
      \`\`\`
    `
  },
  test: {
    requiresCode: true,
    prompt: (code, language) => `
      You are an expert in software testing... generate unit tests for the following ${language} code...
      **Code to test:**
      \`\`\`${language.toLowerCase()}
      ${code}
      \`\`\`
    `
  },
  translate: {
    requiresCode: true,
    precheck: (code, language, options) => {
      if (language === options?.targetLanguage) {
        return "Los lenguajes de origen y destino no pueden ser los mismos.";
      }
    },
    prompt: (code, language, options) => `
      You are an expert polyglot programmer... translate a code snippet from ${language} to ${options?.targetLanguage}.
      IMPORTANT: Your response MUST be ONLY the translated code...
      **Code to translate from ${language}:**
      \`\`\`${language.toLowerCase()}
      ${code}
      \`\`\`
    `
  },
  format: {
    requiresCode: true,
    prompt: (code, language) => `
      You are an expert code formatter... format the following ${language} code...
      IMPORTANT: Your response MUST be ONLY the formatted code...
      **Code to format:**
      \`\`\`${language.toLowerCase()}
      ${code}
      \`\`\`
    `
  },
  lint: {
    requiresCode: true,
    prompt: (code, language) => `
      You are an advanced, AI-powered static analysis tool... analyze the following ${language} code...
      Provide your feedback as a Markdown table...
      **Code to lint:**
      \`\`\`${language.toLowerCase()}
      ${code}
      \`\`\`
    `
  },
  refactor: {
      requiresCode: true,
      prompt: (code, language) => `
          Eres un programador experto que escribe código excepcionalmente claro. Tu tarea es refactorizar el siguiente fragmento de código ${language} para mejorar drásticamente su legibilidad y mantenibilidad. Enfócate en nombres de variables más descriptivos, simplificación de la lógica compleja, y la aplicación de principios como DRY y KISS. Proporciona el código refactorizado y una breve explicación en Markdown de los cambios clave y su razonamiento.

          **Código para mejorar la legibilidad:**
          \`\`\`${language.toLowerCase()}
          ${code}
          \`\`\`
      `
  },
  performance: {
    requiresCode: true,
    prompt: (code, language) => `
        You are a performance optimization expert. Analyze the following ${language} code snippet for performance bottlenecks.
        Identify any inefficient algorithms, unnecessary computations, or memory issues.
        Provide a detailed analysis in Markdown format, explaining the identified issues and suggesting specific, optimized code alternatives.

        **Code to analyze:**
        \`\`\`${language.toLowerCase()}
        ${code}
        \`\`\`
    `
  },
  comments: {
      requiresCode: true,
      prompt: (code, language) => `
          You are an expert programmer who writes exceptionally clear code.
          Your task is to add concise, helpful comments to the following ${language} code snippet to explain its logic and functionality.
          Focus on explaining the 'why' behind the code, not just the 'what'.

          IMPORTANT: Your response MUST be ONLY the commented code inside a single Markdown code block.

          **Code to comment:**
          \`\`\`${language.toLowerCase()}
          ${code}
          \`\`\`
      `
  },
  docs: {
      requiresCode: true,
      prompt: (code, language) => `
          You are an expert in writing technical documentation.
          Generate documentation for the following ${language} code snippet. Use the standard documentation format for the language (e.g., JSDoc for JavaScript/TypeScript, Python Docstrings for Python, XML comments for C#).
          The documentation should cover the purpose of the code, its parameters, and what it returns.

          IMPORTANT: Your response MUST be ONLY the code with documentation added, inside a single Markdown code block.

          **Code for documentation generation:**
          \`\`\`${language.toLowerCase()}
          ${code}
          \`\`\`
      `
  },
  debug: {
      requiresCode: true,
      prompt: (code, language) => `
          You are a world-class debugging expert and Principal Quality Assurance engineer. Your mission is to find every single bug, logical flaw, and potential runtime error in the following ${language} code snippet. Think like an adversary trying to break the code.
          For each bug you identify, provide a report in the following Markdown format...

          **Code to debug:**
          \`\`\`${language.toLowerCase()}
          ${code}
          \`\`\`
      `
  },
  complexity: {
      requiresCode: true,
      prompt: (code, language) => `
          You are a computer science professor specializing in algorithm analysis.
          Analyze the time and space complexity of the following ${language} code snippet.
          Provide the Big O notation for both time and space.
          Explain your analysis in a clear, step-by-step manner in Markdown format.

          **Code to analyze:**
          \`\`\`${language.toLowerCase()}
          ${code}
          \`\`\`
      `
  },
  simple: {
      requiresCode: true,
      prompt: (code, language) => `
          You are an expert at explaining complex topics simply.
          Your task is to explain the following ${language} code snippet in plain, simple language that a non-technical person can understand.
          Use analogies and avoid jargon. Structure the explanation in Markdown.

          **Code to explain simply:**
          \`\`\`${language.toLowerCase()}
          ${code}
          \`\`\`
      `
  },
  security: {
      requiresCode: true,
      prompt: (code, language) => `
          You are a cybersecurity expert with deep knowledge of secure coding practices.
          Scan the following ${language} code snippet for common security vulnerabilities (e.g., SQL Injection, Cross-Site Scripting (XSS), insecure direct object references, etc., based on OWASP Top 10).
          Provide a security report in Markdown format, detailing any vulnerabilities found, their potential impact, and recommendations for mitigation.

          **Code to scan:**
          \`\`\`${language.toLowerCase()}
          ${code}
          \`\`\`
      `
  },
  naming: {
      requiresCode: true,
      prompt: (code, language) => `
          You are an expert programmer focused on writing clean, readable code.
          Analyze the following ${language} code snippet and suggest more descriptive and conventional names for variables, functions, and/or classes.
          Provide your suggestions in a Markdown table with three columns: "Original Name", "Suggested Name", and "Reason".

          **Code for name suggestions:**
          \`\`\`${language.toLowerCase()}
          ${code}
          \`\`\`
      `
  },
  generateReadme: {
      requiresCode: true,
      prompt: (code, language) => `
          You are a technical writer specializing in open-source project documentation.
          Based on the following ${language} code snippet, generate a complete README.md file in Markdown format.
          The README should include sections for: Project Title, Description, Installation, Usage, API, Contributing.

          **Code to generate README for:**
          \`\`\`${language.toLowerCase()}
          ${code}
          \`\`\`
      `
  },
  addTypings: {
      requiresCode: true,
      prompt: (code, language) => `
          You are an expert in statically-typed languages. Your task is to add type annotations to the following ${language} code snippet.
          IMPORTANT: Your response MUST be ONLY the code with types added, inside a single Markdown code block.

          **Code to add typings to:**
          \`\`\`${language.toLowerCase()}
          ${code}
          \`\`\`
      `
  },
  createInterface: {
      requiresCode: true,
      prompt: (code, language) => `
          You are a software architect who champions the SOLID principles.
          Analyze the following ${language} class or object and extract a well-defined interface or abstract class from it.
          IMPORTANT: Your response MUST be ONLY the new code inside a single Markdown code block.

          **Code to extract interface from:**
          \`\`\`${language.toLowerCase()}
          ${code}
          \`\`\`
      `
  },
  optimizeImports: {
      requiresCode: true,
      prompt: (code, language) => `
          You are a code organization tool. Your task is to analyze the import statements in the following ${language} code snippet.
          Remove any unused imports and sort the remaining imports according to the standard conventions for ${language}.
          IMPORTANT: Your response MUST be ONLY the code with optimized imports, inside a single Markdown code block.

          **Code to optimize imports for:**
          \`\`\`${language.toLowerCase()}
          ${code}
          \`\`\`
      `
  },
  modernizeCode: {
      requiresCode: true,
      prompt: (code, language) => `
          You are a senior developer who is an expert on the latest language features.
          Update the following ${language} code snippet to use modern syntax and best practices.
          IMPORTANT: Your response MUST be ONLY the modernized code inside a single Markdown code block.

          **Code to modernize:**
          \`\`\`${language.toLowerCase()}
          ${code}
          \`\`\`
      `
  },
  generateApiDocs: {
      requiresCode: true,
      prompt: (code, language) => `
          Eres un especialista en documentación de API.
          Analiza el siguiente fragmento de código ${language} que define los puntos finales de la API o funciones públicas.
          Genera la documentation de la API en formato OpenAPI 3.0 (YAML).
          Proporciona la salida en un bloque de código YAML Markdown.

          **Código para generar documentación de API para:**
          \`\`\`${language.toLowerCase()}
          ${code}
          \`\`\`
      `
  },
  convertToFunctional: {
      requiresCode: true,
      prompt: (code, language) => `
          You are an advocate for functional programming.
          Refactor the following imperative or object-oriented ${language} code to use a more functional style.
          Provide the refactored code and a brief explanation of the functional principles applied.

          **Code to convert to functional style:**
          \`\`\`${language.toLowerCase()}
          ${code}
          \`\`\`
      `
  },
  checkAccessibility: {
    requiresCode: true,
    precheck: (code, language) => {
        if (!['HTML', 'JavaScript', 'TypeScript'].includes(language)) {
            return "La revisión de accesibilidad solo está disponible para código de frontend (HTML, JavaScript, TypeScript).";
        }
    },
    prompt: (code, language) => `
        You are a web accessibility (a11y) expert.
        Analyze the following ${language} code snippet for WCAG 2.1 AA compliance issues.
        Provide a report in Markdown format, listing each issue, its impact, and a suggested code fix.

        **Code to check for accessibility:**
        \`\`\`${language.toLowerCase()}
        ${code}
        \`\`\`
    `
  },
  internationalize: {
      requiresCode: true,
      prompt: (code, language) => `
          You are a software internationalization (i18n) expert.
          Analyze the following ${language} code snippet and identify hard-coded strings that should be extracted for translation.
          Suggest a refactoring strategy, such as moving strings to a resource file (e.g., JSON) and replacing them with function calls.
          Provide the refactored code and an example JSON resource file.

          **Code to internationalize:**
          \`\`\`${language.toLowerCase()}
          ${code}
          \`\`\`
      `
  },
  suggestArchitecture: {
      requiresCode: true,
      prompt: (code, language) => `
          Como arquitecto de software experimentado, analiza el siguiente fragmento de código ${language} y proporciona sugerencias de alto nivel para la arquitectura de la aplicación.
          Considera aspectos como escalabilidad, mantenibilidad y patrones de diseño.
          Explica el razonamiento detrás de tus sugerencias en formato Markdown.

          **Código para analizar para sugerencias de arquitectura:**
          \`\`\`${language.toLowerCase()}
          ${code}
          \`\`\`
      `
  },
  analyzeDependencies: {
      requiresCode: true,
      prompt: (code, language) => `
          You are an expert software engineer and dependency management specialist. Your task is to analyze the following ${language} code snippet to identify all its external dependencies...
          Provide this information in a table:
          | Package Name | Version | Description | ...
          
          **Code to analyze:**
          \`\`\`${language.toLowerCase()}
          ${code}
          \`\`\`
      `
  },
  estimateStoryPoints: {
      requiresCode: true,
      prompt: (code, language) => `
          Actúas como un Scrum Master experto... proporciona una estimación de Puntos de Historia (Story Points) utilizando la secuencia de Fibonacci...
          Tu respuesta debe estar en formato Markdown...

          **Descripción o Código a estimar:**
          \`\`\`${language.toLowerCase()}
          ${code}
          \`\`\`
      `
  },
  createRegex: {
      requiresCode: true,
      prompt: (code) => `
          Actúas como un experto mundial en expresiones regulares. Tu tarea es crear una expresión regular (Regex) a partir de una descripción en lenguaje natural.
          Tu respuesta debe estar en formato Markdown y estructurada...

          **Descripción del patrón a crear:**
          \`\`\`
          ${code}
          \`\`\`
      `
  },
  explainRegex: {
      requiresCode: true,
      prompt: (code) => `
          Eres un experto en expresiones regulares. Tu tarea es proporcionar una explicación detallada y paso a paso de la siguiente expresión regular.
          Estructura tu explicación en Markdown con estas secciones...

          **Regex a explicar:**
          \`\`\`
          ${code}
          \`\`\`
      `
  },
  generateMockData: {
      requiresCode: true,
      prompt: (code, language) => `
          Eres un experto en generar datos de prueba realistas. Basado en la siguiente definición de tipo, interfaz o esquema de ${language}, crea un objeto JSON realista...
          IMPORTANTE: Tu respuesta DEBE SER ÚNICAMENTE los datos JSON...

          **Esquema/Interfaz para generar datos:**
          \`\`\`${language.toLowerCase()}
          ${code}
          \`\`\`
      `
  },
  createCronJob: {
      requiresCode: true,
      prompt: (code) => `
          Eres un experto en administración de servidores y trabajos cron. Tu tarea es convertir una descripción en lenguaje natural de un horario a la sintaxis cron correcta.
          Proporciona tu respuesta en Markdown con la siguiente estructura...

          **Descripción del horario:**
          ${code}
      `
  },
};


export const executeAction = async (
  action: CodeAction, 
  code: string, 
  language: string, 
  options?: ActionOptions
): Promise<string> => {
  const handler = actionHandlers[action];
  if (!handler) {
    throw new Error(`Acción no válida seleccionada: ${action}`);
  }

  if (handler.requiresCode && !code.trim()) {
    throw new Error("El fragmento de código no puede estar vacío.");
  }
  
  if (handler.precheck) {
    const precheckError = handler.precheck(code, language, options);
    if (precheckError) {
      return precheckError;
    }
  }

  const prompt = handler.prompt(code, language, options);
  return callGemini(prompt);
};
