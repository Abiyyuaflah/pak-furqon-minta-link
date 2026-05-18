import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';

interface TiptapEditorProps {
  content: string;
  onChange: (content: string) => void;
}

export default function TiptapEditor({ content, onChange }: TiptapEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({
        openOnClick: false,
      }),
    ],
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  if (!editor) return null;

  const MenuButton = ({ onClick, isActive, icon, title }: any) => (
    <button
      onClick={(e) => { e.preventDefault(); onClick(); }}
      className={`p-2 rounded-md transition-all ${
        isActive ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-zinc-700 text-gray-700 dark:text-zinc-300 hover:bg-gray-200 dark:hover:bg-zinc-600'
      }`}
      title={title}
    >
      <span className="text-sm">{icon}</span>
    </button>
  );

  return (
    <div className="w-full border border-gray-300 dark:border-zinc-700 rounded-lg overflow-hidden bg-white dark:bg-zinc-950">
      <div className="flex flex-wrap gap-1 p-2 bg-gray-50 dark:bg-zinc-800 border-b border-gray-200 dark:border-zinc-700">
        <MenuButton 
          onClick={() => editor.chain().focus().toggleBold().run()} 
          isActive={editor.isActive('bold')} 
          icon="B" 
          title="Bold"
        />
        <MenuButton 
          onClick={() => editor.chain().focus().toggleItalic().run()} 
          isActive={editor.isActive('italic')} 
          icon="I" 
          title="Italic"
        />
        <MenuButton 
          onClick={() => editor.chain().focus().toggleStrike().run()} 
          isActive={editor.isActive('strikethrough')} 
          icon="S" 
          title="Strikethrough"
        />
        <div className="w-px h-6 bg-gray-300 dark:bg-zinc-600 mx-1" />
        <MenuButton 
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} 
          isActive={editor.isActive('heading', { level: 1 })} 
          icon="H1" 
          title="Heading 1"
        />
        <MenuButton 
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} 
          isActive={editor.isActive('heading', { level: 2 })} 
          icon="H2" 
          title="Heading 2"
        />
        <MenuButton 
          onClick={() => editor.chain().focus().setParagraph().run()} 
          isActive={editor.isActive('paragraph')} 
          icon="P" 
          title="Paragraph"
        />
        <div className="w-px h-6 bg-gray-300 dark:bg-zinc-600 mx-1" />
        <MenuButton 
          onClick={() => editor.chain().focus().toggleBulletList().run()} 
          isActive={editor.isActive('bulletList')} 
          icon="•" 
          title="Bullet List"
        />
        <MenuButton 
          onClick={() => editor.chain().focus().toggleOrderedList().run()} 
          isActive={editor.isActive('orderedList')} 
          icon="1." 
          title="Ordered List"
        />
        <div className="w-px h-6 bg-gray-300 dark:bg-zinc-600 mx-1" />
        <MenuButton 
          onClick={() => editor.chain().focus().toggleBlockquote().run()} 
          isActive={editor.isActive('blockquote')} 
          icon="❝" 
          title="Blockquote"
        />
        <MenuButton 
          onClick={() => editor.chain().focus().undo().run()} 
          icon="↶" 
          title="Undo"
        />
        <MenuButton 
          onClick={() => editor.chain().focus().redo().run()} 
          icon="↷" 
          title="Redo"
        />
      </div>
      <div className="p-4 min-h-[150px] dark:text-zinc-200">
        <EditorContent editor={editor} />
      </div>
      <style>{`
        .ProseMirror:focus { outline: none; }
        .dark .ProseMirror { color: #e4e4e7; }
        .ProseMirror p.is-editor-empty:first-child::before {
          content: attr(data-placeholder);
          float: left;
          color: #adb5bd;
          pointer-events: none;
          height: 0;
        }
        .dark .ProseMirror p.is-editor-empty:first-child::before {
          color: #71717a;
        }
      `}</style>
    </div>
  );
}
