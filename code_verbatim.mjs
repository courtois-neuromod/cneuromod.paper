// MyST plugin: `{code-verbatim}` renders a code block whose hyphens survive the PDF export.
// mystmd 2.2 escapes code blocks for LaTeX as math, which inserts a space before every `-`
// (`--participant-label` prints as `- -participant -label`). This directive emits the usual
// code block for the web, skipped in LaTeX via a `no-tex` block, plus a raw LaTeX `verbatim`
// copy of the same text, which the web build ignores. Drop it once mystmd fixes the escaping.

const codeVerbatim = {
  name: 'code-verbatim',
  doc: 'Code block exported to LaTeX as a plain verbatim environment.',
  arg: { type: String, doc: 'Language of the code block (optional).' },
  body: { type: String, required: true },
  run(data) {
    const value = data.body.replace(/\s+$/, '');
    if (value.includes('\\end{verbatim}')) {
      throw new Error('code-verbatim: body cannot contain \\end{verbatim}');
    }
    return [
      {
        type: 'block',
        data: { tags: ['no-tex'] },
        children: [{ type: 'code', lang: data.arg || undefined, value }],
      },
      { type: 'raw', lang: 'latex', tex: `\\begin{verbatim}\n${value}\n\\end{verbatim}` },
    ];
  },
};

export default { name: 'Code verbatim', directives: [codeVerbatim] };
