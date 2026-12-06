
import { isValidElement } from 'react';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';

import RootLayout, { metadata } from '../app/layout';
import HomePage from '../app/page';

function collectText(node: ReactNode): string[] {
  if (
    node === null ||
    node === undefined ||
    typeof node === 'boolean'
  ) {
    return [];
  }

  if (typeof node === 'string') return [node];
  if (typeof node === 'number') return [String(node)];

  if (Array.isArray(node)) {
    return node.flatMap(collectText);
  }

  if (isValidElement(node)) {
    const props = node.props as { children?: ReactNode };
    return collectText(props.children);
  }

  return [];
}

describe('Moodify AI application', () => {
  it('renders the home page as a React element', () => {
    expect(typeof HomePage).toBe('function');
    expect(isValidElement(HomePage())).toBe(true);
  });

  it('displays the Moodify AI application name', () => {
    const text = collectText(HomePage()).join(' ');

    expect(text).toContain('Moodify AI');
  });

  it('describes the mood-based music recommendation concept', () => {
    const text = collectText(HomePage()).join(' ');

    expect(text).toMatch(/настрій|почуваєшся|відчуваєш/i);
  });

  it('displays the music discovery section', () => {
    const text = collectText(HomePage()).join(' ');

    expect(text).toContain('Знайди своє звучання');
  });

  it('explains how Moodify AI helps users find music', () => {
    const text = collectText(HomePage()).join(' ');

    expect(text).toContain(
      'Кілька слів про твій стан — і ми подбаємо про саундтрек.'
    );
  });
});

describe('Application layout', () => {
  it('declares Ukrainian locale', () => {
    const tree = RootLayout({ children: null });
    const props = tree.props as { lang?: string };

    expect(props.lang).toBe('uk');
  });

  it('provides non-empty page metadata', () => {
    expect(metadata.title).toBeTruthy();
    expect(String(metadata.title).length).toBeGreaterThan(0);
  });
});

