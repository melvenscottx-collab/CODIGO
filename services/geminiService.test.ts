
import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import {
  reviewCode,
  explainCode,
  generateTests,
  translateCode,
  lintCode,
  addTypings,
  analyzeDependencies
} from './geminiService';
import { GoogleGenAI } from '@google/genai';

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

  describe('reviewCode', () => {
    it('should throw an error for empty code', async () => {
      await expect(reviewCode('', 'JavaScript')).rejects.toThrow('El fragmento de código no puede estar vacío.');
    });

    it('should call Gemini API with the correct prompt for reviewing code', async () => {
      // FIX: Replaced `mockResolvedValue` with `mockImplementation` to fix TypeScript error where the resolved value's type was inferred as `never`.
      mockGenerateContent.mockImplementation(() => Promise.resolve({ text: 'Great code!' }));
      const code = 'const x = 1;';
      const language = 'JavaScript';
      await reviewCode(code, language);
      expect(mockGenerateContent).toHaveBeenCalledTimes(1);
      // FIX: Cast the argument to access its properties safely.
      const prompt = (mockGenerateContent.mock.calls[0][0] as { contents: string }).contents;
      expect(prompt).toContain('You are an expert code reviewer');
      expect(prompt).toContain(code);
      expect(prompt).toContain(language);
    });
  });
  
  describe('explainCode', () => {
    it('should throw an error for empty code', async () => {
      await expect(explainCode('', 'Python')).rejects.toThrow('El fragmento de código no puede estar vacío.');
    });

    it('should call Gemini API with the correct prompt for explaining code', async () => {
        // FIX: Replaced `mockResolvedValue` with `mockImplementation` to fix TypeScript error where the resolved value's type was inferred as `never`.
        mockGenerateContent.mockImplementation(() => Promise.resolve({ text: 'This code declares a variable.' }));
        const code = 'let a = 5;';
        const language = 'TypeScript';
        await explainCode(code, language);
        expect(mockGenerateContent).toHaveBeenCalledTimes(1);
        // FIX: Cast the argument to access its properties safely.
        const prompt = (mockGenerateContent.mock.calls[0][0] as { contents: string }).contents;
        expect(prompt).toContain('You are an expert software engineer');
        expect(prompt).toContain('explain');
        expect(prompt).toContain(code);
    });
  });

  describe('generateTests', () => {
    it('should throw an error for empty code', async () => {
      await expect(generateTests('', 'Python')).rejects.toThrow('El fragmento de código no puede estar vacío.');
    });

    it('should call Gemini API with the correct prompt for generating tests', async () => {
        // FIX: Replaced `mockResolvedValue` with `mockImplementation` to fix TypeScript error where the resolved value's type was inferred as `never`.
        mockGenerateContent.mockImplementation(() => Promise.resolve({ text: 'Test code here' }));
        const code = 'function add(a, b) { return a + b; }';
        const language = 'JavaScript';
        await generateTests(code, language);
        expect(mockGenerateContent).toHaveBeenCalledTimes(1);
        // FIX: Cast the argument to access its properties safely.
        const prompt = (mockGenerateContent.mock.calls[0][0] as { contents: string }).contents;
        expect(prompt).toContain('You are an expert in software testing');
        expect(prompt).toContain('generate unit tests');
        expect(prompt).toContain(code);
    });
  });

  describe('translateCode', () => {
    it('should throw an error for empty code', async () => {
      await expect(translateCode('', 'JavaScript', 'Python')).rejects.toThrow('El fragmento de código no puede estar vacío.');
    });

    it('should throw an error if source and target languages are the same', async () => {
      await expect(translateCode('console.log("hi")', 'JavaScript', 'JavaScript')).rejects.toThrow('Los lenguajes de origen y destino no pueden ser los mismos.');
    });

    it('should call Gemini API with the correct prompt for translating code', async () => {
        // FIX: Replaced `mockResolvedValue` with `mockImplementation` to fix TypeScript error where the resolved value's type was inferred as `never`.
        mockGenerateContent.mockImplementation(() => Promise.resolve({ text: 'print("hi")' }));
        const code = 'console.log("hi")';
        const sourceLanguage = 'JavaScript';
        const targetLanguage = 'Python';
        await translateCode(code, sourceLanguage, targetLanguage);
        expect(mockGenerateContent).toHaveBeenCalledTimes(1);
        // FIX: Cast the argument to access its properties safely.
        const prompt = (mockGenerateContent.mock.calls[0][0] as { contents: string }).contents;
        expect(prompt).toContain('translate a code snippet from JavaScript to Python');
        expect(prompt).toContain(code);
    });
  });

  describe('lintCode', () => {
    it('should throw an error for empty code', async () => {
      await expect(lintCode('', 'JavaScript')).rejects.toThrow('El fragmento de código no puede estar vacío.');
    });

    it('should call Gemini API with the correct prompt for linting code', async () => {
      // FIX: Replaced `mockResolvedValue` with `mockImplementation` to fix TypeScript error where the resolved value's type was inferred as `never`.
      mockGenerateContent.mockImplementation(() => Promise.resolve({ text: 'No linting issues found.' }));
      const code = 'var x=1';
      const language = 'JavaScript';
      await lintCode(code, language);
      expect(mockGenerateContent).toHaveBeenCalledTimes(1);
      // FIX: Cast the argument to access its properties safely.
      const prompt = (mockGenerateContent.mock.calls[0][0] as { contents: string }).contents;
      expect(prompt).toContain('You are an advanced, AI-powered static analysis tool');
      expect(prompt).toContain('Emulate the strictest rulesets');
      expect(prompt).toContain(code);
    });
  });

  describe('addTypings', () => {
    it('should throw an error for empty code', async () => {
      await expect(addTypings('', 'TypeScript')).rejects.toThrow('El fragmento de código no puede estar vacío.');
    });

    it('should call Gemini API with the correct prompt for adding typings', async () => {
      // FIX: Replaced `mockResolvedValue` with `mockImplementation` to fix TypeScript error where the resolved value's type was inferred as `never`.
      mockGenerateContent.mockImplementation(() => Promise.resolve({ text: 'function add(a: number, b: number): number { return a + b; }' }));
      const code = 'function add(a, b) { return a + b; }';
      const language = 'TypeScript';
      await addTypings(code, language);
      expect(mockGenerateContent).toHaveBeenCalledTimes(1);
      // FIX: Cast the argument to access its properties safely.
      const prompt = (mockGenerateContent.mock.calls[0][0] as { contents: string }).contents;
      expect(prompt).toContain('add type annotations');
      expect(prompt).toContain(code);
    });
  });

  describe('analyzeDependencies', () => {
    it('should throw an error for empty code', async () => {
      await expect(analyzeDependencies('', 'Python')).rejects.toThrow('El fragmento de código no puede estar vacío.');
    });

    it('should call Gemini API with the correct prompt for analyzing dependencies', async () => {
      mockGenerateContent.mockImplementation(() => Promise.resolve({ text: 'Dependencies found.' }));
      const code = 'import pandas as pd';
      const language = 'Python';
      await analyzeDependencies(code, language);
      expect(mockGenerateContent).toHaveBeenCalledTimes(1);
      const prompt = (mockGenerateContent.mock.calls[0][0] as { contents: string }).contents;
      expect(prompt).toContain('You are an expert software engineer and dependency management specialist');
      expect(prompt).toContain('Installation Commands');
      expect(prompt).toContain('Prerequisite Check');
      expect(prompt).toContain(code);
    });
  });

});