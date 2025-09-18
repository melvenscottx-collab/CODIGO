
import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { executeAction } from './geminiService';
import { GoogleGenAI } from '@google/genai';
import { CodeAction } from '../constants';

// FIX: Initialize the mock to return a promise. This helps TS infer the correct types for subsequent mock calls.
jest.mock('@google/genai', () => {
  // FIX: Use mockImplementation with Promise.resolve to help TypeScript correctly infer the mock's return type.
  // This resolves issues where subsequent calls to mockResolvedValue would fail due to incorrect type inference.
  const mockGenerateContent = jest.fn().mockImplementation(() => Promise.resolve({ text: 'Default mock response' }));
  return {
    GoogleGenAI: jest.fn().mockImplementation(() => ({
      models: {
        generateContent: mockGenerateContent,
      },
    })),
  };
});

const getMockedGenerateContent = () => {
  const ai = new GoogleGenAI({apiKey: 'mock_key'});
  return ai.models.generateContent as jest.Mock;
}

describe('geminiService', () => {
  let mockGenerateContent: jest.Mock;

  beforeEach(() => {
    mockGenerateContent = getMockedGenerateContent();
    mockGenerateContent.mockClear();
    // Set a default implementation for each test to avoid test pollution
    // FIX: Replaced `mockResolvedValue` with `mockImplementation` to fix TypeScript error where the resolved value's type was inferred as `never`.
    mockGenerateContent.mockImplementation(() => Promise.resolve({ text: 'Default mock response' }));
  });

  describe('executeAction', () => {
    it('should throw an error for actions that require code when code is empty', async () => {
      // Test a few actions that require code
      await expect(executeAction('review', '', 'JavaScript')).rejects.toThrow('El fragmento de código no puede estar vacío.');
      await expect(executeAction('explain', '   ', 'Python')).rejects.toThrow('El fragmento de código no puede estar vacío.');
      await expect(executeAction('test', '\n\t', 'Java')).rejects.toThrow('El fragmento de código no puede estar vacío.');
    });

    it('should NOT throw an error for actions that do not require code', async () => {
        // This test case is a placeholder for when we add actions that don't need code.
        // For now, all actions require code. If an action like `createRegex` is changed
        // to not require the language field, its `requiresCode` flag would be false.
        expect(true).toBe(true);
    });

    it('should call Gemini API with the correct prompt for the "review" action', async () => {
      mockGenerateContent.mockImplementation(() => Promise.resolve({ text: 'Great code!' }));
      const code = 'const x = 1;';
      const language = 'JavaScript';
      await executeAction('review', code, language);
      expect(mockGenerateContent).toHaveBeenCalledTimes(1);
      const prompt = (mockGenerateContent.mock.calls[0][0] as { contents: string }).contents;
      expect(prompt).toContain('You are an expert code reviewer');
      expect(prompt).toContain(code);
      expect(prompt).toContain(language);
    });

    it('should call Gemini API with the correct prompt for the "translate" action', async () => {
        mockGenerateContent.mockImplementation(() => Promise.resolve({ text: 'print("hi")' }));
        const code = 'console.log("hi")';
        const sourceLanguage = 'JavaScript';
        const targetLanguage = 'Python';
        await executeAction('translate', code, sourceLanguage, { targetLanguage });
        expect(mockGenerateContent).toHaveBeenCalledTimes(1);
        const prompt = (mockGenerateContent.mock.calls[0][0] as { contents: string }).contents;
        expect(prompt).toContain('translate a code snippet from JavaScript to Python');
        expect(prompt).toContain(code);
    });

    it('should handle precheck failure for "translate" action', async () => {
      const code = 'console.log("hi")';
      const language = 'JavaScript';
      const result = await executeAction('translate', code, language, { targetLanguage: 'JavaScript' });
      expect(result).toBe('Los lenguajes de origen y destino no pueden ser los mismos.');
      expect(mockGenerateContent).not.toHaveBeenCalled();
    });
    
    it('should handle precheck failure for "checkAccessibility" action', async () => {
        const code = '<html></html>';
        const language = 'Python'; // Not a frontend language
        const result = await executeAction('checkAccessibility', code, language);
        expect(result).toBe("La revisión de accesibilidad solo está disponible para código de frontend (HTML, JavaScript, TypeScript).");
        expect(mockGenerateContent).not.toHaveBeenCalled();
    });

    it('should handle precheck success for "checkAccessibility" action', async () => {
        const code = '<html></html>';
        const language = 'HTML';
        await executeAction('checkAccessibility', code, language);
        expect(mockGenerateContent).toHaveBeenCalledTimes(1);
        const prompt = (mockGenerateContent.mock.calls[0][0] as { contents: string }).contents;
        expect(prompt).toContain('You are a web accessibility (a11y) expert');
    });

    it('should throw an error for an invalid action', async () => {
        const invalidAction = 'invalidAction' as CodeAction;
        await expect(executeAction(invalidAction, 'some code', 'JavaScript')).rejects.toThrow(`Acción no válida seleccionada: ${invalidAction}`);
    });
  });
});
