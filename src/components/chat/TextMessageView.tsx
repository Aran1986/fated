import React from 'react';

export interface TextMessageViewProps {
  text: string;
}

export default function TextMessageView({ text }: TextMessageViewProps) {
  return (
    <p className="whitespace-pre-wrap">{text}</p>
  );
}
