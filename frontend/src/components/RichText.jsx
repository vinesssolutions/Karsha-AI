import React from 'react';

function renderInline(text) {
  // Split by URLs, bold (**...**), italic (*...*), inline code (`...`)
  const tokenRegex = /(https?:\/\/[^\s)]+)|(\*\*[^*]+\*\*)|(\*[^*]+\*)|(`[^`]+`)/g;
  const parts = [];
  let lastIndex = 0;
  let match;
  let key = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (match[1]) {
      parts.push(
        <a
          key={key++}
          href={token}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-link"
        >
          {token.replace(/^https?:\/\/(www\.)?/, '').slice(0, 48)}
          {token.replace(/^https?:\/\/(www\.)?/, '').length > 48 ? '…' : ''} ↗
        </a>,
      );
    } else if (match[2]) {
      parts.push(<strong key={key++}>{token.slice(2, -2)}</strong>);
    } else if (match[3]) {
      parts.push(<em key={key++}>{token.slice(1, -1)}</em>);
    } else if (match[4]) {
      parts.push(<code key={key++}>{token.slice(1, -1)}</code>);
    }
    lastIndex = tokenRegex.lastIndex;
  }
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

export default function RichText({ text }) {
  if (!text) return null;
  const lines = String(text).split('\n');
  return (
    <div className="richtext">
      {lines.map((line, i) => {
        if (!line.trim()) return <div key={i} className="rt-gap" />;
        const trimmed = line.trim();
        if (trimmed.startsWith('• ') || trimmed.startsWith('- ')) {
          return (
            <div key={i} className="rt-bullet">
              <span>•</span>
              <div>{renderInline(trimmed.slice(2))}</div>
            </div>
          );
        }
        return <p key={i}>{renderInline(line)}</p>;
      })}
    </div>
  );
}
