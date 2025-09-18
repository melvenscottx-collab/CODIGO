
import React, { useEffect, useRef } from 'react';
import { LANGUAGE_MODE_MAP } from '../constants';

// CodeMirror se carga globalmente desde una etiqueta de script en index.html
declare const CodeMirror: any;

interface AdvancedCodeEditorProps {
  code: string;
  setCode: (code: string) => void;
  language: string;
}

const AdvancedCodeEditor: React.FC<AdvancedCodeEditorProps> = ({ code, setCode, language }) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const codeMirrorInstance = useRef<any>(null);

  useEffect(() => {
    if (editorRef.current && !codeMirrorInstance.current) {
      const editor = CodeMirror(editorRef.current, {
        value: code,
        mode: LANGUAGE_MODE_MAP[language] || 'javascript',
        theme: 'material-darker',
        lineNumbers: true,
        autoCloseBrackets: true,
        matchBrackets: true,
        foldGutter: true,
        gutters: ["CodeMirror-linenumbers", "CodeMirror-foldgutter"],
      });
      codeMirrorInstance.current = editor;

      editor.on('change', (instance: any) => {
        const currentCode = instance.getValue();
        // Evita un bucle infinito de actualizaciones comprobando si el código realmente ha cambiado
        if (currentCode !== code) {
          setCode(currentCode);
        }
      });
    }
  }, []); // Se ejecuta solo una vez al montar

  // Maneja cambios de código externos (p. ej., si el código se borra)
  useEffect(() => {
    if (codeMirrorInstance.current && codeMirrorInstance.current.getValue() !== code) {
      // Guarda la posición del cursor
      const cursor = codeMirrorInstance.current.getCursor();
      codeMirrorInstance.current.setValue(code);
      // Restaura la posición del cursor
      codeMirrorInstance.current.setCursor(cursor);
    }
  }, [code]);
  
  // Maneja cambios de lenguaje
  useEffect(() => {
    if (codeMirrorInstance.current) {
      codeMirrorInstance.current.setOption('mode', LANGUAGE_MODE_MAP[language] || 'javascript');
    }
  }, [language]);


  return <div ref={editorRef} className="h-full w-full" />;
};

export default AdvancedCodeEditor;
