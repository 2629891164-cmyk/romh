import React from 'react';
import { BreakfastScene } from './components/BreakfastScene';
import './style.css';

export function TablePage() {
  const view = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('view') || 'table' : 'table';
  return <BreakfastScene initialView={view} />;
}

export default TablePage;
