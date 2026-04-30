import { useEffect, useRef, useState } from 'react';

import { CodeEditorRef } from '@openshift-console/dynamic-plugin-sdk';

import { createSelection, getLinesToHighlight } from './utils';

export const useEditorHighlighter = (
  editableYAML: string,
  pathsToHighlight: string[],
  showEditor: boolean,
) => {
  const [editor, setEditor] = useState<CodeEditorRef['editor']>();
  const isHighlighed = useRef(false);

  useEffect(() => {
    isHighlighed.current = false;
  }, [pathsToHighlight, showEditor]);

  useEffect(() => {
    const highlightPaths = async () => {
      if (editor && editableYAML && pathsToHighlight?.length && !isHighlighed.current) {
        const ranges = getLinesToHighlight(editableYAML, pathsToHighlight);
        if (!ranges.length) {
          return;
        }
        isHighlighed.current = true;

        await editor.getAction('editor.foldAll').run();

        // Unfold each range in order; a single unfoldRecursively with multiple selections
        // only expands one region in Monaco, so labels and annotations would not both open.
        const sortedRanges = [...ranges].sort((a, b) => a.start - b.start);
        for (const range of sortedRanges) {
          editor.setSelection(createSelection(range));
          await editor.getAction('editor.unfoldRecursively').run();
        }

        setTimeout(() => editor.revealLineInCenter(sortedRanges.at(-1).start), 500);
      }
    };

    highlightPaths();
  }, [editableYAML, editor, pathsToHighlight]);

  return (ref: CodeEditorRef) => setEditor(ref?.editor);
};
