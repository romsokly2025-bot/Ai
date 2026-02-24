import { Document, Packer, Paragraph, TextRun, HeadingLevel } from "docx";
import { saveAs } from "file-saver";

export async function exportToWord(content: string, fileName: string) {
  // Simple markdown-to-docx logic
  // For a more robust solution, we'd parse headings etc.
  // Here we'll split by newlines and create paragraphs.
  
  const lines = content.split('\n');
  const children = lines.map(line => {
    if (line.startsWith('# ')) {
      return new Paragraph({
        text: line.replace('# ', ''),
        heading: HeadingLevel.HEADING_1,
      });
    } else if (line.startsWith('## ')) {
      return new Paragraph({
        text: line.replace('## ', ''),
        heading: HeadingLevel.HEADING_2,
      });
    } else {
      return new Paragraph({
        children: [new TextRun(line)],
      });
    }
  });

  const doc = new Document({
    sections: [{
      properties: {},
      children: children,
    }],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `${fileName.split('.')[0] || 'converted'}.docx`);
}
