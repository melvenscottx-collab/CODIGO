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
    // Set default mocks for the new service structure
    mockedGeminiService.executeAction.mockResolvedValue('Mocked response');
    mockedGeminiService.testApiKey.mockResolvedValue(true);
  });

  it('renders the header and main components correctly', () => {
    render(<App />);
    expect(screen.getByText('Revisor de Código Gemini')).toBeInTheDocument();
    // FIX: Replaced getByPlaceholderText with getByRole('textbox') to correctly select the CodeMirror editor instance, which doesn't have a placeholder.
    expect(screen.getByRole('textbox')).toBeInTheDocument();
    expect(screen.getByText('Asistente de Código IA')).toBeInTheDocument();
  });

  it('should call executeAction with "review" when the default action is submitted', async () => {
    render(<App />);
    const codeInput = screen.getByRole('textbox');
    const submitButton = screen.getByRole('button', { name: 'Revisar' });

    fireEvent.change(codeInput, { target: { value: 'const x = 1;' } });
    fireEvent.click(submitButton);

    expect(submitButton).toBeDisabled();
    expect(screen.getByText('Procesando...')).toBeInTheDocument();

    await waitFor(() => {
      expect(mockedGeminiService.executeAction).toHaveBeenCalledWith('review', 'const x = 1;', 'JavaScript', expect.any(Object));
    });

    await waitFor(() => {
        expect(screen.getByText('Mocked response')).toBeInTheDocument();
    });
  });
  
  it('should call executeAction with "explain" when that action is selected and submitted', async () => {
    render(<App />);
    const codeInput = screen.getByRole('textbox');
    const explainButton = screen.getByRole('button', { name: 'Explicar' });
    
    fireEvent.click(explainButton);
    
    const submitButton = screen.getByRole('button', { name: 'Explicar' });

    fireEvent.change(codeInput, { target: { value: 'function hello() {}' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
        expect(mockedGeminiService.executeAction).toHaveBeenCalledWith('explain', 'function hello() {}', 'JavaScript', expect.any(Object));
    });

    await waitFor(() => {
        expect(screen.getByText('Mocked response')).toBeInTheDocument();
    });
  });

  it('should call executeAction with "translate" and correct targetLanguage', async () => {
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
        expect(mockedGeminiService.executeAction).toHaveBeenCalledWith('translate', 'print("hello")', 'JavaScript', { targetLanguage: 'Ruby' });
    });
  });

  it('should display an error message if the API call fails', async () => {
    mockedGeminiService.executeAction.mockRejectedValue(new Error('API Error'));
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
