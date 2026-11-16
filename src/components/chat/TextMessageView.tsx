import React from 'react';

export interface TextMessageViewProps {
  text: string;
}

export default function TextMessageView({ text }: TextMessageViewProps) {
  return (
    <p dir="auto" className="whitespace-pre-wrap">{text}</p>
  );
}
