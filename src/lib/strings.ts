/**
 * Text that plugin-ui renders on its own: button labels, tooltips, prompts and toolbar options.
 *
 * The toolkit is shared by several plugins, so it cannot own a text domain. Each plugin calls
 * `setStrings()` once with its own translations; any string it leaves out stays in English.
 */
export const DEFAULT_STRINGS = {
    // Media upload
    uploadImage: 'Upload Image',
    addImages: 'Add Images',
    change: 'Change',
    remove: 'Remove',
    select: 'Select',
    selectImages: 'Select Images',
    add: 'Add',

    // Rich text editor
    startTyping: 'Start typing...',
    aiAssist: 'AI Assist',
    paragraph: 'Paragraph',
    heading1: 'Heading 1',
    heading2: 'Heading 2',
    heading3: 'Heading 3',
    sansSerif: 'Sans Serif',
    serif: 'Serif',
    monospace: 'Monospace',
    bold: 'Bold',
    italic: 'Italic',
    underline: 'Underline',
    strikethrough: 'Strikethrough',
    link: 'Link',
    quote: 'Quote',
    bulletList: 'Bullet List',
    numberedList: 'Numbered List',
    alignLeft: 'Align Left',
    image: 'Image',
    redo: 'Redo',
    undo: 'Undo',
    more: 'More',
    enterUrl: 'Enter URL:',
    enterImageUrl: 'Enter image URL:',
};

export type PluginUIStrings = typeof DEFAULT_STRINGS;

let strings: PluginUIStrings = { ...DEFAULT_STRINGS };

/**
 * Replace some or all of plugin-ui's built-in text, e.g. with `__( 'Change', 'my-plugin' )`.
 */
export function setStrings( overrides: Partial< PluginUIStrings > ): void {
    strings = { ...strings, ...overrides };
}

export function getStrings(): PluginUIStrings {
    return strings;
}
