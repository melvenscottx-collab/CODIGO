
import { GoogleGenAI } from "@google/genai";

let ai: GoogleGenAI | null = null;

/**
 * Gets the singleton instance of the GoogleGenAI client.
 * Throws an error if the API key is not configured.
 * @returns The GoogleGenAI client instance.
 */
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

export const reviewCode = async (code: string, language: string): Promise<string> => {
  if (!code.trim()) {
    throw new Error("El fragmento de código no puede estar vacío.");
  }

  const prompt = `
    You are an expert code reviewer, acting as a senior principal engineer on a top-tier software team. Your standards are extremely high.
    Your task is to provide a comprehensive, constructive, and meticulous review of the following ${language} code snippet.

    Structure your review in Markdown format with the following sections. For each point, provide a clear explanation and an actionable code suggestion if applicable.

    ### 1. Bugs and Potential Errors
    Identify subtle logical flaws, potential runtime errors, and unhandled edge cases. Look specifically for:
    - Off-by-one errors.
    - Null reference exceptions or \`undefined\` errors.
    - Race conditions or concurrency issues.
    - Improper error handling (e.g., catching broad exceptions, swallowing errors).
    - Resource leaks (e.g., unclosed file handles or network connections).

    ### 2. Code Quality and Best Practices
    Assess adherence to language-specific idioms and established software engineering principles.
    - **SOLID, DRY, KISS principles:** Is the code simple, reusable, and well-structured?
    - **Design Patterns:** Does the code miss an opportunity to use a relevant design pattern, or does it use one incorrectly?
    - **Naming Conventions:** Are variables, functions, and classes named clearly and consistently?
    - **Magic Numbers/Strings:** Are there hardcoded values that should be constants?

    ### 3. Performance
    Analyze the code for potential performance bottlenecks.
    - **Algorithmic Complexity:** Is the most efficient algorithm being used (e.g., O(n log n) vs O(n^2))?
    - **Resource Usage:** Are there inefficient loops, unnecessary computations, or suboptimal data structures?
    - **I/O Operations:** Are there redundant database queries or file system calls inside loops?

    ### 4. Security
    Perform a security audit based on OWASP Top 10 principles.
    - **Injection Flaws:** Check for SQL, NoSQL, or command injection.
    - **Broken Authentication/Authorization:** Look for insecure handling of credentials or permissions.
    - **Sensitive Data Exposure:** Is sensitive information logged, stored, or transmitted insecurely?
    - **Cross-Site Scripting (XSS):** Are inputs properly sanitized before being rendered?

    ### 5. Readability and Maintainability
    Evaluate how easy it would be for another developer to understand and modify this code.
    - **Complexity:** Is any function or method overly complex (high cyclomatic complexity)?
    - **Comments:** Is the code self-documenting? Are there comments explaining the "why," not just the "what," for complex logic?
    - **Modularity:** Are components tightly coupled? Could the code be broken down into smaller, more focused functions?

    If the code is exemplary, state it clearly and explain why. Your feedback should be professional, precise, and aimed at elevating the code quality to production-ready standards.

    **Code to review:**
    \`\`\`${language.toLowerCase()}
    ${code}
    \`\`\`
  `;
  return callGemini(prompt);
};

export const explainCode = async (code: string, language: string): Promise<string> => {
  if (!code.trim()) throw new Error("El fragmento de código no puede estar vacío.");
  const prompt = `
    You are an expert software engineer. Your task is to provide a clear and concise explanation of the following ${language} code snippet.
    Break down the code into its main components and explain the purpose of each part.
    Describe the overall logic and functionality.
    Provide your explanation in Markdown format, using headings and code blocks for clarity.

    **Code to explain:**
    \`\`\`${language.toLowerCase()}
    ${code}
    \`\`\`
  `;
  return callGemini(prompt);
};

export const generateTests = async (code: string, language: string): Promise<string> => {
  if (!code.trim()) throw new Error("El fragmento de código no puede estar vacío.");
  const prompt = `
    You are an expert in software testing and quality assurance.
    Your task is to generate unit tests for the following ${language} code snippet.
    Use a common testing framework for the language (e.g., Jest for JavaScript/TypeScript, pytest for Python, JUnit for Java).
    The tests should cover the main functionality, edge cases, and potential error conditions.
    Provide the complete test code in a single Markdown code block.

    **Code to test:**
    \`\`\`${language.toLowerCase()}
    ${code}
    \`\`\`
  `;
  return callGemini(prompt);
};

export const translateCode = async (code: string, sourceLanguage: string, targetLanguage: string): Promise<string> => {
  if (!code.trim()) throw new Error("El fragmento de código no puede estar vacío.");
  if (sourceLanguage === targetLanguage) throw new Error("Los lenguajes de origen y destino no pueden ser los mismos.");
  const prompt = `
    You are an expert polyglot programmer. Your task is to translate a code snippet from ${sourceLanguage} to ${targetLanguage}.

    IMPORTANT: Your response MUST be ONLY the translated code inside a single Markdown code block.
    Do not include any text, explanations, introductions, or notes before or after the code block.
    The output should be just the raw code, ready to be copied and pasted directly into a file.

    **Code to translate from ${sourceLanguage}:**
    \`\`\`${sourceLanguage.toLowerCase()}
    ${code}
    \`\`\`
  `;
  return callGemini(prompt);
};

export const formatCode = async (code: string, language: string): Promise<string> => {
    if (!code.trim()) throw new Error("El fragmento de código no puede estar vacío.");
    const prompt = `
        You are an expert code formatter. Your task is to format the following ${language} code snippet according to the most widely accepted style guide for that language (e.g., Prettier for JavaScript, PEP 8 for Python, Google Style Guide for Java/C++).

        IMPORTANT: Your response MUST be ONLY the formatted code inside a single Markdown code block.
        Do not include any explanations.

        **Code to format:**
        \`\`\`${language.toLowerCase()}
        ${code}
        \`\`\`
    `;
    return callGemini(prompt);
};

export const lintCode = async (code: string, language: string): Promise<string> => {
    if (!code.trim()) throw new Error("El fragmento de código no puede estar vacío.");
    const prompt = `
        You are an advanced, AI-powered static analysis tool, a "super-linter." Your task is to analyze the following ${language} code snippet and report any and all issues, from simple style violations to complex code smells.

        Emulate the strictest rulesets available for the given language:
        - **JavaScript/TypeScript:** Act as a combination of ESLint (with \`eslint-config-airbnb-base\`), Prettier, and SonarJS rules.
        - **Python:** Act as a combination of Flake8, Pylint, Black, and Mypy for type-checking issues.
        - **Java:** Emulate Checkstyle and PMD with the strictest Google Style Guide rules.
        - **Other languages:** Use the most comprehensive and pedantic linter and style checker available.

        Your analysis MUST cover:
        1.  **Style and Formatting:** Indentation, spacing, line length, naming conventions (camelCase, snake_case, etc.).
        2.  **Potential Bugs:** Unused variables, unreachable code, potential null pointer errors, infinite loops.
        3.  **Code Smells:** Overly complex functions (high cyclomatic complexity), long methods, duplicated code, "magic" numbers or strings.
        4.  **Best Practices:** Use of deprecated language features, non-idiomatic patterns, missing error handling.

        Provide your feedback as a Markdown table with the following columns:
        | Line | Severity | Rule ID | Message |
        | :--- | :--- | :--- | :--- |
        | ...  | ...    | ...     | ...     |

        - **Line:** The line number where the issue occurs.
        - **Severity:** \`ERROR\` (likely to cause a bug) or \`WARNING\` (style or maintainability concern).
        - **Rule ID:** The conventional name of the rule violated (e.g., \`no-unused-vars\`, \`E302\`, \`complexity\`).
        - **Message:** A clear, concise description of the issue and how to fix it.

        If no issues are found after a thorough analysis, respond with the single sentence: "No linting issues found. The code is clean."

        **Code to lint:**
        \`\`\`${language.toLowerCase()}
        ${code}
        \`\`\`
    `;
    return callGemini(prompt);
};

export const refactorCode = async (code: string, language: string): Promise<string> => {
    if (!code.trim()) throw new Error("El fragmento de código no puede estar vacío.");
    const prompt = `
        Eres un programador experto que escribe código excepcionalmente claro. Tu tarea es refactorizar el siguiente fragmento de código ${language} para mejorar drásticamente su legibilidad y mantenibilidad. Enfócate en nombres de variables más descriptivos, simplificación de la lógica compleja, y la aplicación de principios como DRY y KISS. Proporciona el código refactorizado y una breve explicación en Markdown de los cambios clave y su razonamiento.

        **Código para mejorar la legibilidad:**
        \`\`\`${language.toLowerCase()}
        ${code}
        \`\`\`
    `;
    return callGemini(prompt);
};

export const analyzePerformance = async (code: string, language: string): Promise<string> => {
    if (!code.trim()) throw new Error("El fragmento de código no puede estar vacío.");
    const prompt = `
        You are a performance optimization expert. Analyze the following ${language} code snippet for performance bottlenecks.
        Identify any inefficient algorithms, unnecessary computations, or memory issues.
        Provide a detailed analysis in Markdown format, explaining the identified issues and suggesting specific, optimized code alternatives.

        **Code to analyze:**
        \`\`\`${language.toLowerCase()}
        ${code}
        \`\`\`
    `;
    return callGemini(prompt);
};

export const addComments = async (code: string, language: string): Promise<string> => {
    if (!code.trim()) throw new Error("El fragmento de código no puede estar vacío.");
    const prompt = `
        You are an expert programmer who writes exceptionally clear code.
        Your task is to add concise, helpful comments to the following ${language} code snippet to explain its logic and functionality.
        Focus on explaining the 'why' behind the code, not just the 'what'.

        IMPORTANT: Your response MUST be ONLY the commented code inside a single Markdown code block.

        **Code to comment:**
        \`\`\`${language.toLowerCase()}
        ${code}
        \`\`\`
    `;
    return callGemini(prompt);
};

export const generateDocs = async (code: string, language: string): Promise<string> => {
    if (!code.trim()) throw new Error("El fragmento de código no puede estar vacío.");
    const prompt = `
        You are an expert in writing technical documentation.
        Generate documentation for the following ${language} code snippet. Use the standard documentation format for the language (e.g., JSDoc for JavaScript/TypeScript, Python Docstrings for Python, XML comments for C#).
        The documentation should cover the purpose of the code, its parameters, and what it returns.

        IMPORTANT: Your response MUST be ONLY the code with documentation added, inside a single Markdown code block.

        **Code for documentation generation:**
        \`\`\`${language.toLowerCase()}
        ${code}
        \`\`\`
    `;
    return callGemini(prompt);
};

export const findBugs = async (code: string, language: string): Promise<string> => {
    if (!code.trim()) throw new Error("El fragmento de código no puede estar vacío.");
    const prompt = `
        You are a world-class debugging expert and Principal Quality Assurance engineer. Your mission is to find every single bug, logical flaw, and potential runtime error in the following ${language} code snippet. Think like an adversary trying to break the code.

        Perform a step-by-step, line-by-line analysis. Consider the following categories of bugs:

        1.  **Logical Errors:** Does the code do what it intends to do? Are there flawed assumptions in the logic? (e.g., incorrect boolean conditions, flawed mathematical calculations).
        2.  **Edge Cases:** How does the code handle unexpected or extreme inputs?
            -   Empty arrays, empty strings, nulls, or \`undefined\` inputs.
            -   Zero, negative numbers, or very large numbers (integer overflow).
            -   Inputs with special characters or different encodings.
        3.  **Resource Management:** Check for leaks or improper handling of resources.
            -   Are file handles, database connections, or network sockets always closed, even if an error occurs?
        4.  **Concurrency Issues:** If applicable, look for race conditions, deadlocks, or incorrect synchronization.
        5.  **Error Handling:** Are exceptions properly caught and handled? Does the code fail gracefully or crash? Is sensitive information leaked in error messages?

        For each bug you identify, provide a report in the following Markdown format:

        ---

        **Bug Summary:** A brief, one-sentence description of the bug.
        - **Location:** Line number(s) where the bug is located.
        - **Severity:** \`Critical\`, \`High\`, \`Medium\`, or \`Low\`.
        - **Detailed Explanation:** A thorough explanation of why it is a bug and under what conditions it will occur.
        - **Example Scenario:** Provide a concrete example of an input or state that will trigger the bug.
        - **Suggested Fix:** Provide the corrected code snippet.

        If you find no bugs, respond with: "No critical bugs found. The code appears robust."

        **Code to debug:**
        \`\`\`${language.toLowerCase()}
        ${code}
        \`\`\`
    `;
    return callGemini(prompt);
};

export const analyzeComplexity = async (code: string, language: string): Promise<string> => {
    if (!code.trim()) throw new Error("El fragmento de código no puede estar vacío.");
    const prompt = `
        You are a computer science professor specializing in algorithm analysis.
        Analyze the time and space complexity of the following ${language} code snippet.
        Provide the Big O notation for both time and space.
        Explain your analysis in a clear, step-by-step manner in Markdown format.

        **Code to analyze:**
        \`\`\`${language.toLowerCase()}
        ${code}
        \`\`\`
    `;
    return callGemini(prompt);
};

export const convertToSimpleLanguage = async (code: string, language: string): Promise<string> => {
    if (!code.trim()) throw new Error("El fragmento de código no puede estar vacío.");
    const prompt = `
        You are an expert at explaining complex topics simply.
        Your task is to explain the following ${language} code snippet in plain, simple language that a non-technical person can understand.
        Use analogies and avoid jargon. Structure the explanation in Markdown.

        **Code to explain simply:**
        \`\`\`${language.toLowerCase()}
        ${code}
        \`\`\`
    `;
    return callGemini(prompt);
};

export const scanForSecurity = async (code: string, language: string): Promise<string> => {
    if (!code.trim()) throw new Error("El fragmento de código no puede estar vacío.");
    const prompt = `
        You are a cybersecurity expert with deep knowledge of secure coding practices.
        Scan the following ${language} code snippet for common security vulnerabilities (e.g., SQL Injection, Cross-Site Scripting (XSS), insecure direct object references, etc., based on OWASP Top 10).
        Provide a security report in Markdown format, detailing any vulnerabilities found, their potential impact, and recommendations for mitigation.

        **Code to scan:**
        \`\`\`${language.toLowerCase()}
        ${code}
        \`\`\`
    `;
    return callGemini(prompt);
};

export const suggestNames = async (code: string, language: string): Promise<string> => {
    if (!code.trim()) throw new Error("El fragmento de código no puede estar vacío.");
    const prompt = `
        You are an expert programmer focused on writing clean, readable code.
        Analyze the following ${language} code snippet and suggest more descriptive and conventional names for variables, functions, and/or classes.
        Provide your suggestions in a Markdown table with three columns: "Original Name", "Suggested Name", and "Reason".

        **Code for name suggestions:**
        \`\`\`${language.toLowerCase()}
        ${code}
        \`\`\`
    `;
    return callGemini(prompt);
};

export const generateReadme = async (code: string, language: string): Promise<string> => {
    if (!code.trim()) throw new Error("El fragmento de código no puede estar vacío.");
    const prompt = `
        You are a technical writer specializing in open-source project documentation.
        Based on the following ${language} code snippet, generate a complete README.md file in Markdown format.
        The README should include sections for:
        - Project Title (infer a suitable title)
        - Description (what the code does)
        - Installation
        - Usage (with a code example)
        - API (if applicable)
        - Contributing

        **Code to generate README for:**
        \`\`\`${language.toLowerCase()}
        ${code}
        \`\`\`
    `;
    return callGemini(prompt);
};

export const addTypings = async (code: string, language: string): Promise<string> => {
    if (!code.trim()) throw new Error("El fragmento de código no puede estar vacío.");
    const prompt = `
        You are an expert in statically-typed languages. Your task is to add type annotations to the following ${language} code snippet.
        Use the standard type system for the language (e.g., TypeScript for JavaScript, Python type hints).
        Ensure all variables, function parameters, and return values are correctly typed.

        IMPORTANT: Your response MUST be ONLY the code with types added, inside a single Markdown code block.

        **Code to add typings to:**
        \`\`\`${language.toLowerCase()}
        ${code}
        \`\`\`
    `;
    return callGemini(prompt);
};

export const createInterface = async (code: string, language: string): Promise<string> => {
    if (!code.trim()) throw new Error("El fragmento de código no puede estar vacío.");
    const prompt = `
        You are a software architect who champions the SOLID principles.
        Analyze the following ${language} class or object and extract a well-defined interface or abstract class from it.
        Provide the generated interface/abstract class and the modified original class that implements it.

        IMPORTANT: Your response MUST be ONLY the new code inside a single Markdown code block.

        **Code to extract interface from:**
        \`\`\`${language.toLowerCase()}
        ${code}
        \`\`\`
    `;
    return callGemini(prompt);
};

export const optimizeImports = async (code: string, language: string): Promise<string> => {
    if (!code.trim()) throw new Error("El fragmento de código no puede estar vacío.");
    const prompt = `
        You are a code organization tool. Your task is to analyze the import statements in the following ${language} code snippet.
        Remove any unused imports and sort the remaining imports according to the standard conventions for ${language}.

        IMPORTANT: Your response MUST be ONLY the code with optimized imports, inside a single Markdown code block.

        **Code to optimize imports for:**
        \`\`\`${language.toLowerCase()}
        ${code}
        \`\`\`
    `;
    return callGemini(prompt);
};

export const modernizeCode = async (code: string, language: string): Promise<string> => {
    if (!code.trim()) throw new Error("El fragmento de código no puede estar vacío.");
    const prompt = `
        You are a senior developer who is an expert on the latest language features.
        Update the following ${language} code snippet to use modern syntax and best practices (e.g., for JavaScript, convert var to let/const, use arrow functions, async/await instead of promises, etc.).

        IMPORTANT: Your response MUST be ONLY the modernized code inside a single Markdown code block.

        **Code to modernize:**
        \`\`\`${language.toLowerCase()}
        ${code}
        \`\`\`
    `;
    return callGemini(prompt);
};

export const generateApiDocs = async (code: string, language: string): Promise<string> => {
    if (!code.trim()) throw new Error("El fragmento de código no puede estar vacío.");
    const prompt = `
        Eres un especialista en documentación de API.
        Analiza el siguiente fragmento de código ${language} que define los puntos finales de la API o funciones públicas.
        Genera la documentación de la API en formato OpenAPI 3.0 (YAML) o un formato estándar similar.
        La documentación debe describir los puntos finales/funciones, sus parámetros y sus valores de retorno.
        Proporciona la salida en un bloque de código YAML Markdown.

        **Código para generar documentación de API para:**
        \`\`\`${language.toLowerCase()}
        ${code}
        \`\`\`
    `;
    return callGemini(prompt);
};

export const convertToFunctional = async (code: string, language: string): Promise<string> => {
    if (!code.trim()) throw new Error("El fragmento de código no puede estar vacío.");
    const prompt = `
        You are an advocate for functional programming.
        Refactor the following imperative or object-oriented ${language} code to use a more functional style.
        Employ techniques like pure functions, immutability, and higher-order functions. Avoid side effects where possible.
        Provide the refactored code and a brief explanation of the functional principles applied.

        **Code to convert to functional style:**
        \`\`\`${language.toLowerCase()}
        ${code}
        \`\`\`
    `;
    return callGemini(prompt);
};

export const checkAccessibility = async (code: string, language: string): Promise<string> => {
    if (!['HTML', 'JavaScript', 'TypeScript'].includes(language)) {
        return "La revisión de accesibilidad solo está disponible para código de frontend (HTML, JavaScript, TypeScript).";
    }
    if (!code.trim()) throw new Error("El fragmento de código no puede estar vacío.");
    const prompt = `
        You are a web accessibility (a11y) expert.
        Analyze the following ${language} code snippet for WCAG 2.1 AA compliance issues.
        Identify issues related to semantic HTML, ARIA attributes, color contrast (if inferable), keyboard navigation, and screen reader support.
        Provide a report in Markdown format, listing each issue, its impact, and a suggested code fix.

        **Code to check for accessibility:**
        \`\`\`${language.toLowerCase()}
        ${code}
        \`\`\`
    `;
    return callGemini(prompt);
};

export const internationalize = async (code: string, language: string): Promise<string> => {
    if (!code.trim()) throw new Error("El fragmento de código no puede estar vacío.");
    const prompt = `
        You are a software internationalization (i18n) expert.
        Analyze the following ${language} code snippet and identify hard-coded strings that should be extracted for translation.
        Suggest a refactoring strategy, such as moving strings to a resource file (e.g., JSON) and replacing them with function calls to a translation utility.
        Provide the refactored code and an example JSON resource file.

        **Code to internationalize:**
        \`\`\`${language.toLowerCase()}
        ${code}
        \`\`\`
    `;
    return callGemini(prompt);
};

export const suggestArchitecture = async (code: string, language: string): Promise<string> => {
    if (!code.trim()) throw new Error("El fragmento de código no puede estar vacío.");
    const prompt = `
        Como arquitecto de software experimentado, analiza el siguiente fragmento de código ${language} y proporciona sugerencias de alto nivel para la arquitectura de la aplicación.
        Considera aspectos como escalabilidad, mantenibilidad y patrones de diseño.
        Explica el razonamiento detrás de tus sugerencias en formato Markdown.

        **Código para analizar para sugerencias de arquitectura:**
        \`\`\`${language.toLowerCase()}
        ${code}
        \`\`\`
    `;
    return callGemini(prompt);
};

export const analyzeDependencies = async (code: string, language: string): Promise<string> => {
    if (!code.trim()) throw new Error("El fragmento de código no puede estar vacío.");
    const prompt = `
        You are an expert software engineer and dependency management specialist. Your task is to analyze the following ${language} code snippet to identify all its external dependencies and suggest how to manage them.

        Your analysis must be structured in Markdown format as follows:

        ### 1. Identified Dependencies
        List all detected external libraries, packages, or modules. For each dependency, provide:
        - The package name.
        - The likely required version (if inferable, otherwise state "latest").
        - A brief description of what the package does.

        Provide this information in a table:
        | Package Name | Version | Description |
        | :--- | :--- | :--- |
        | ... | ... | ... |

        If no external dependencies are found, state "No external dependencies identified."

        ### 2. Installation Commands
        Provide the full command(s) needed to install these dependencies using the standard package manager for ${language} (e.g., \`npm install ...\` for JavaScript, \`pip install ...\` for Python, \`go get ...\` for Go).

        ### 3. Prerequisite Check & Potential Issues
        - **System Prerequisites:** Mention if the code requires any specific system-level tools or runtimes (e.g., Node.js v18+, Python 3.9+, a running database).
        - **Compatibility:** Note any potential version conflicts or compatibility issues between the identified dependencies.
        - **Security:** Briefly mention if any of the common versions of these packages have known critical security vulnerabilities (you don't need to access real-time data, just use your general knowledge).

        **Code to analyze:**
        \`\`\`${language.toLowerCase()}
        ${code}
        \`\`\`
    `;
    return callGemini(prompt);
};

export const estimateStoryPoints = async (code: string, language: string): Promise<string> => {
    if (!code.trim()) throw new Error("La descripción de la funcionalidad o el código no puede estar vacía.");
    const prompt = `
        Actúas como un Scrum Master experto con años de experiencia en la estimación de proyectos de software ágiles. Tu tarea es analizar la siguiente descripción de funcionalidad o fragmento de código ${language} y proporcionar una estimación de Puntos de Historia (Story Points) utilizando la secuencia de Fibonacci (1, 2, 3, 5, 8, 13, 21...).

        Tu respuesta debe estar en formato Markdown y estructurada de la siguiente manera:

        ### Estimación de Puntos de Historia: [Tu estimación de Fibonacci aquí]

        ### Justificación Detallada
        Proporciona un desglose claro de tu razonamiento basado en los siguientes factores:
        - **Complejidad:** ¿Cuán complejo es el problema a resolver? ¿Hay complejidad algorítmica, lógica de negocio intrincada o interacciones complejas con el sistema?
        - **Esfuerzo:** ¿Cuánto trabajo de codificación, pruebas y configuración se requiere? Considera la cantidad de código a escribir o modificar.
        - **Riesgo e Incertidumbre:** ¿Qué tan bien se entiende el requisito? ¿Existen dependencias externas, tecnologías desconocidas o posibles obstáculos que podrían complicar la tarea?

        Proporciona una justificación sólida que ayude al equipo a comprender por qué se eligió ese número de puntos.

        **Descripción o Código a estimar:**
        \`\`\`${language.toLowerCase()}
        ${code}
        \`\`\`
    `;
    return callGemini(prompt);
};

export const createRegex = async (code: string, language: string): Promise<string> => {
    if (!code.trim()) throw new Error("La descripción del patrón no puede estar vacía.");
    const prompt = `
        Actúas como un experto mundial en expresiones regulares. Tu tarea es crear una expresión regular (Regex) a partir de una descripción en lenguaje natural.

        Tu respuesta debe estar en formato Markdown y estructurada de la siguiente manera:

        ### Expresión Regular
        \`\`\`
        [La expresión regular generada aquí]
        \`\`\`

        ### Explicación
        Proporciona un desglose detallado de cómo funciona la expresión regular.

        ### Ejemplos de Coincidencia
        - Proporciona 2-3 ejemplos de cadenas que coincidirían.

        ### Ejemplos que NO Coinciden
        - Proporciona 2-3 ejemplos de cadenas que NO coincidirían.

        **Descripción del patrón a crear:**
        \`\`\`
        ${code}
        \`\`\`
    `;
    return callGemini(prompt);
};

export const explainRegex = async (code: string, language: string): Promise<string> => {
    if (!code.trim()) throw new Error("La expresión regular no puede estar vacía.");
    const prompt = `
        Eres un experto en expresiones regulares. Tu tarea es proporcionar una explicación detallada y paso a paso de la siguiente expresión regular.

        Estructura tu explicación en Markdown con estas secciones:
        ### 1. Resumen
        Un breve resumen de una oración sobre lo que coincide con el patrón de la expresión regular.

        ### 2. Desglose
        Una explicación token por token de cada parte de la expresión regular. Usa una tabla para mayor claridad:
        | Token | Descripción |
        | :--- | :--- |
        | ... | ... |

        ### 3. Ejemplos
        - **Ejemplos de Coincidencia:** Proporciona 3-5 ejemplos de cadenas que coincidirían exitosamente con este patrón.
        - **Ejemplos que NO Coinciden:** Proporciona 3-5 ejemplos de cadenas que NO coincidirían con este patrón.

        **Regex a explicar:**
        \`\`\`
        ${code}
        \`\`\`
    `;
    return callGemini(prompt);
};

export const generateMockData = async (code: string, language: string): Promise<string> => {
    if (!code.trim()) throw new Error("La definición de tipo, interfaz o esquema no puede estar vacía.");
    const prompt = `
        Eres un experto en generar datos de prueba realistas. Basado en la siguiente definición de tipo, interfaz o esquema de ${language}, crea un objeto JSON realista (o un array de 3 objetos) que se ajuste a la estructura.

        - Rellena los campos con datos creíbles y de alta calidad. Por ejemplo, usa nombres, direcciones de correo electrónico y fechas realistas.
        - Presta atención a los tipos de datos especificados.

        IMPORTANTE: Tu respuesta DEBE SER ÚNICAMENTE los datos JSON dentro de un único bloque de código JSON Markdown. No incluyas ninguna explicación.

        **Esquema/Interfaz para generar datos:**
        \`\`\`${language.toLowerCase()}
        ${code}
        \`\`\`
    `;
    return callGemini(prompt);
};

export const createCronJob = async (code: string, language: string): Promise<string> => {
    if (!code.trim()) throw new Error("La descripción del horario no puede estar vacía.");
    const prompt = `
        Eres un experto en administración de servidores y trabajos cron. Tu tarea es convertir una descripción en lenguaje natural de un horario a la sintaxis cron correcta.

        Proporciona tu respuesta en Markdown con la siguiente estructura:

        ### Expresión Cron
        \`\`\`
        [La expresión cron generada]
        \`\`\`

        ### Explicación
        Un desglose de lo que representa cada campo en la expresión:
        - **Minuto:** ...
        - **Hora:** ...
        - **Día del Mes:** ...
        - **Mes:** ...
        - **Día de la Semana:** ...

        ### Comando de Ejemplo
        Muestra un ejemplo de cómo se usaría esto en un archivo crontab para ejecutar un script.
        \`\`\`
        [expresión cron] /ruta/a/tu/comando_o_script.sh
        \`\`\`

        **Descripción del horario:**
        ${code}
    `;
    return callGemini(prompt);
};
