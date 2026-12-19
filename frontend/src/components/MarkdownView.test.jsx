import { render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import MarkdownView from './MarkdownView.jsx';

// Note bodies are user content: the Markdown must render, but never run code.
describe('MarkdownView', () => {
  test('renders Markdown', () => {
    render(<MarkdownView text={'# Axhenda\n\n- **Lansimi** në janar'} />);
    expect(screen.getByRole('heading', { level: 1, name: 'Axhenda' })).toBeInTheDocument();
    expect(screen.getByRole('listitem')).toHaveTextContent('Lansimi në janar');
    expect(screen.getByText('Lansimi').tagName).toBe('STRONG');
  });

  test('raw HTML is shown as text, not added to the page', () => {
    const { container } = render(
      <MarkdownView text={'<script>alert(1)</script>\n\n<img src=x onerror="alert(1)">'} />,
    );
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('[onerror]')).toBeNull();
    expect(container).toHaveTextContent('<script>alert(1)</script>');
  });

  test('javascript: links lose their URL', () => {
    render(<MarkdownView text={'[kliko](javascript:alert(1))'} />);
    const link = screen.getByText('kliko').closest('a');
    expect(link?.getAttribute('href') ?? '').not.toMatch(/javascript:/i);
  });

  test('links open in a new tab without access to the app', () => {
    render(<MarkdownView text={'[Dokumenti](https://example.com/doc)'} />);
    const link = screen.getByRole('link', { name: 'Dokumenti' });
    expect(link).toHaveAttribute('href', 'https://example.com/doc');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  test('an image with a blocked URL is not rendered at all', () => {
    const { container } = render(<MarkdownView text={'![x](javascript:alert(1))'} />);
    expect(container.querySelector('img')).toBeNull();
  });

  test('an empty note says so', () => {
    render(<MarkdownView text={'  \n '} />);
    expect(screen.getByText('Ky shënim është bosh.')).toBeInTheDocument();
  });
});
