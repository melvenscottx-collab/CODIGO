// FIX: Removed 'expect' from import to use the globally available version augmented by '@testing-library/jest-dom'.
// This resolves TypeScript errors for custom matchers like 'toBeInTheDocument' and 'toBeDisabled'.
import { describe, it, beforeEach, jest } from '@jest/globals';
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import App from './App';
import * as geminiService from './services/geminiService';

jest.mock('./services/geminiService');

(window as any).marked = { parse: jest.fn((text) => text) };

const mockedGeminiService = geminiService as jest.Mocked<typeof geminiService>;

describe('App', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    Object.keys(mockedGeminiService).forEach(key => {
        (mockedGeminiService as any)[key].mockResolvedValue('Mocked response');
    });
  });

  it('renders the header and main components correctly', () => {
    render(<App />);
    expect(screen.getByText('Revisor de Código Gemini')).toBeInTheDocument();
    // FIX: Replaced getByPlaceholderText with getByRole('textbox') to correctly select the CodeMirror editor instance, which doesn't have a placeholder.
    expect(screen.getByRole('textbox')).toBeInTheDocument();
    expect(screen.getByText('Asistente de Código IA')).toBeInTheDocument();
  });

  it('should call reviewCode when the default "Revisar" action is submitted', async () => {
    render(<App />);
    const codeInput = screen.getByRole('textbox');
    const submitButton = screen.getByRole('button', { name: 'Revisar' });

    fireEvent.change(codeInput, { target: { value: 'const x = 1;' } });
    fireEvent.click(submitButton);

    expect(submitButton).toBeDisabled();
    expect(screen.getByText('Procesando...')).toBeInTheDocument();

    await waitFor(() => {
      expect(mockedGeminiService.reviewCode).toHaveBeenCalledWith('const x = 1;', 'JavaScript');
    });

    await waitFor(() => {
        expect(screen.getByText('Mocked response')).toBeInTheDocument();
    });
  });
  
  it('should call explainCode when "Explicar" action is selected and submitted', async () => {
    render(<App />);
    const codeInput = screen.getByRole('textbox');
    const explainButton = screen.getByRole('button', { name: 'Explicar' });
    
    fireEvent.click(explainButton);
    
    const submitButton = screen.getByRole('button', { name: 'Explicar' });

    fireEvent.change(codeInput, { target: { value: 'function hello() {}' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
        expect(mockedGeminiService.explainCode).toHaveBeenCalledWith('function hello() {}', 'JavaScript');
    });

    await waitFor(() => {
        expect(screen.getByText('Mocked response')).toBeInTheDocument();
    });
  });

  it('should call translateCode and show target language dropdown', async () => {
    render(<App />);
    const codeInput = screen.getByRole('textbox');
    const translateButton = screen.getByRole('button', { name: 'Traducir' });
    
    fireEvent.click(translateButton);
    
    expect(screen.getByLabelText('Traducir a:')).toBeInTheDocument();
    const targetLanguageSelect = screen.getByRole('combobox', { name: 'Traducir a:'});
    expect(targetLanguageSelect).toHaveValue('Python'); // Default value

    const submitButton = screen.getByRole('button', { name: 'Traducir' });

    fireEvent.change(codeInput, { target: { value: 'print("hello")' } });
    fireEvent.change(targetLanguageSelect, { target: { value: 'Ruby' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
        expect(mockedGeminiService.translateCode).toHaveBeenCalledWith('print("hello")', 'JavaScript', 'Ruby');
    });
  });

  it('should display an error message if the API call fails', async () => {
    mockedGeminiService.reviewCode.mockRejectedValue(new Error('API Error'));
    render(<App />);

    const codeInput = screen.getByRole('textbox');
    const submitButton = screen.getByRole('button', { name: 'Revisar' });
    
    fireEvent.change(codeInput, { target: { value: 'some code' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
        expect(screen.getByText('Error:')).toBeInTheDocument();
        expect(screen.getByText('API Error')).toBeInTheDocument();
    });
  });

  it('submit button should be disabled for empty code input', () => {
    render(<App />);
    const codeInput = screen.getByRole('textbox');
    const submitButton = screen.getByRole('button', { name: 'Revisar' });

    expect(submitButton).toBeDisabled();
    fireEvent.change(codeInput, { target: { value: '  ' } }); // whitespace
    expect(submitButton).toBeDisabled();
    fireEvent.change(codeInput, { target: { value: 'not empty' } });
    expect(submitButton).not.toBeDisabled();
  });
});