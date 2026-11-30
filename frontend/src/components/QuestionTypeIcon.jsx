import React from 'react';
import { FiImage, FiCode, FiActivity, FiTarget, FiSearch, FiLayers } from 'react-icons/fi';

const TYPE_LABELS = {
  'ui-generation': 'UI Generation',
  debugging: 'Debugging',
  testing: 'Testing',
  optimization: 'Optimization',
  'code-review': 'Code Review',
  'system-scaling': 'System Scaling',
};

export function normalizeQuestionType(type) {
  if (!type) return 'ui-generation';
  return String(type).trim().toLowerCase().replace(/[\s_]+/g, '-');
}

export default function QuestionTypeIcon({ type, size = 18 }) {
  switch (normalizeQuestionType(type)) {
    case 'debugging': return <FiCode size={size} />;
    case 'testing': return <FiActivity size={size} />;
    case 'optimization': return <FiTarget size={size} />;
    case 'code-review': return <FiSearch size={size} />;
    case 'system-scaling': return <FiLayers size={size} />;
    case 'ui-generation':
    default:
      return <FiImage size={size} />;
  }
}

export function formatQuestionType(type) {
  const normalized = normalizeQuestionType(type);
  if (TYPE_LABELS[normalized]) return TYPE_LABELS[normalized];
  return normalized.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}
