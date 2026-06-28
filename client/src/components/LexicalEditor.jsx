import React, { useCallback, useEffect, useState } from 'react';
import { $getRoot, $getSelection } from 'lexical';
import { LexicalComposer } from '@lexical/react/LexicalComposer';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin';
import { AutoFocusPlugin } from '@lexical/react/LexicalAutoFocusPlugin';
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary';
import { HeadingNode, QuoteNode } from '@lexical/rich-text';
import { TableCellNode, TableNode, TableRowNode } from '@lexical/table';
import { ListItemNode, ListNode } from '@lexical/list';
import { CodeHighlightNode, CodeNode } from '@lexical/code';
import { AutoLinkNode, LinkNode } from '@lexical/link';
import { TRANSFORMERS } from '@lexical/markdown';
import { MarkdownShortcutPlugin } from '@lexical/react/LexicalMarkdownShortcutPlugin';
import { ListPlugin } from '@lexical/react/LexicalListPlugin';
import { LinkPlugin } from '@lexical/react/LexicalLinkPlugin';
import { OnChangePlugin } from '@lexical/react/LexicalOnChangePlugin';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { $generateHtmlFromNodes, $generateNodesFromDOM } from '@lexical/html';
import { $insertNodes } from 'lexical';

// Toolbar Components
import ToolbarPlugin from './LexicalToolbar';
import Placeholder from './LexicalPlaceholder';

// Theme
const theme = {
  ltr: 'ltr',
  rtl: 'rtl',
  placeholder: 'editor-placeholder',
  paragraph: 'editor-paragraph',
  quote: 'editor-quote',
  heading: {
    h1: 'editor-heading-h1',
    h2: 'editor-heading-h2',
    h3: 'editor-heading-h3',
    h4: 'editor-heading-h4',
    h5: 'editor-heading-h5',
  },
  list: {
    nested: {
      listitem: 'editor-nested-listitem',
    },
    ol: 'editor-list-ol',
    ul: 'editor-list-ul',
    listitem: 'editor-listitem',
  },
  image: 'editor-image',
  link: 'editor-link',
  text: {
    bold: 'editor-text-bold',
    italic: 'editor-text-italic',
    overflowed: 'editor-text-overflowed',
    hashtag: 'editor-text-hashtag',
    underline: 'editor-text-underline',
    strikethrough: 'editor-text-strikethrough',
    underlineStrikethrough: 'editor-text-underlineStrikethrough',
    code: 'editor-text-code',
  },
  code: 'editor-code',
  codeHighlight: {
    atrule: 'editor-tokenAttr',
    attr: 'editor-tokenAttr',
    boolean: 'editor-tokenBoolean',
    builtin: 'editor-tokenBuiltin',
    cdata: 'editor-tokenCdata',
    char: 'editor-tokenChar',
    class: 'editor-tokenClass',
    'class-name': 'editor-tokenClassName',
    comment: 'editor-tokenComment',
    constant: 'editor-tokenConstant',
    deleted: 'editor-tokenDeleted',
    doctype: 'editor-tokenDoctype',
    entity: 'editor-tokenEntity',
    function: 'editor-tokenFunction',
    important: 'editor-tokenImportant',
    inserted: 'editor-tokenInserted',
    keyword: 'editor-tokenKeyword',
    namespace: 'editor-tokenNamespace',
    number: 'editor-tokenNumber',
    operator: 'editor-tokenOperator',
    prolog: 'editor-tokenProlog',
    property: 'editor-tokenProperty',
    punctuation: 'editor-tokenPunctuation',
    regex: 'editor-tokenRegex',
    selector: 'editor-tokenSelector',
    string: 'editor-tokenString',
    symbol: 'editor-tokenSymbol',
    tag: 'editor-tokenTag',
    url: 'editor-tokenUrl',
    variable: 'editor-tokenVariable',
  },
};

// Error handling
function onError(error) {
  console.error(error);
}

// Plugin to handle HTML generation
function HTMLPlugin({ onChange }) {
  const [editor] = useLexicalComposerContext();

  const handleChange = useCallback(
    (editorState) => {
      editorState.read(() => {
        const htmlString = $generateHtmlFromNodes(editor, null);
        onChange && onChange(htmlString);
      });
    },
    [editor, onChange]
  );

  return <OnChangePlugin onChange={handleChange} />;
}

// Main Editor Component
function LexicalEditor({ 
  initialHtml = '', 
  onChange, 
  placeholder = 'Start writing your offer letter template...',
  readOnly = false,
  className = ''
}) {
  const [htmlContent, setHtmlContent] = useState(initialHtml);

  const handleHtmlChange = useCallback((html) => {
    setHtmlContent(html);
    if (onChange) {
      onChange(html);
    }
  }, [onChange]);

  const initialConfig = {
    namespace: 'OfferLetterEditor',
    theme,
    onError,
    editable: !readOnly,
    nodes: [
      HeadingNode,
      ListNode,
      ListItemNode,
      QuoteNode,
      CodeNode,
      CodeHighlightNode,
      TableNode,
      TableCellNode,
      TableRowNode,
      AutoLinkNode,
      LinkNode,
    ],
  };

  return (
    <div className={`border border-gray-200 rounded-lg bg-white min-h-[400px] ${className}`}>
      <LexicalComposer initialConfig={initialConfig}>
        <div className="relative">
          {!readOnly && <ToolbarPlugin />}
          <div className="bg-white relative">
            <RichTextPlugin
              contentEditable={
                <ContentEditable
                  className="min-h-[400px] resize-none cursor-text caret-gray-900 block relative tab-size-1 outline-0 p-4 text-gray-900 text-sm leading-6"
                  aria-label="Rich text editor"
                  spellCheck={!readOnly}
                />
              }
              placeholder={<Placeholder>{placeholder}</Placeholder>}
              ErrorBoundary={LexicalErrorBoundary}
            />
            <HistoryPlugin />
            <AutoFocusPlugin />
            <ListPlugin />
            <LinkPlugin />
            {/* AutoLinkPlugin removed to avoid runtime findFirstMatch error without matchers */}
            <MarkdownShortcutPlugin transformers={TRANSFORMERS} />
            <HTMLPlugin onChange={handleHtmlChange} />
          </div>
        </div>
      </LexicalComposer>
    </div>
  );
}

export default LexicalEditor;

