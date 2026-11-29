import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';
import { config } from './config';

beforeEach(() => localStorage.clear());

async function startQuestionnaire() {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: 'Inizia' }));
  expect(screen.getByRole('heading', { level: 1, name: 'Consegna' })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Comincia il questionario' }));
  return user;
}

describe('administration flow', () => {
  it('shows the disclaimer on the intro', () => {
    render(<App />);
    expect(screen.getByText(/non ha valore clinico o diagnostico/i)).toBeInTheDocument();
  });

  it('answers by click, auto-advances, goes back with the answer kept', async () => {
    const user = await startQuestionnaire();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Mi preoccupo spesso');
    expect(screen.getByText('1/120')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Avanti/ })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: /Abbastanza vero per me/ }));
    expect(
      await screen.findByRole('heading', { level: 1, name: /Faccio amicizia facilmente/ }),
    ).toBeInTheDocument();
    expect(screen.getByText('2/120')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Indietro/ }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Mi preoccupo spesso');
    expect(screen.getByRole('button', { name: /Abbastanza vero per me/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: /Avanti/ })).toBeEnabled();
  });

  it('answers with keys 1–5 and saves progress with response times', async () => {
    const user = await startQuestionnaire();
    await user.keyboard('5');
    await screen.findByText('2/120');
    await user.keyboard('2');
    await screen.findByText('3/120');
    const saved = JSON.parse(localStorage.getItem(config.storageKey)!);
    expect(saved.responses).toEqual({ 1: 5, 2: 2 });
    expect(typeof saved.timesMs[1]).toBe('number');
    expect(saved.index).toBe(2);
  });

  it('shows the display fix for item 34 while data stays as in the source', async () => {
    const saved = {
      schema: 1,
      instrumentId: 'ipip-neo-120-it',
      instrumentVersion: '1.0.0',
      omitFacetO6: false,
      screen: 'questions',
      index: 33,
      responses: {},
      timesMs: {},
      answerCount: {},
      startedAt: null,
      completedAt: null,
    };
    localStorage.setItem(config.storageKey, JSON.stringify(saved));
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Credo che gli altri abbiano buone intenzioni',
    );
    expect(screen.getByText('34/120')).toBeInTheDocument();
  });

  it('omitting O6 administers 116 items', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('checkbox', { name: /orientamenti politici/ }));
    await user.click(screen.getByRole('button', { name: 'Inizia' }));
    await user.click(screen.getByRole('button', { name: 'Comincia il questionario' }));
    expect(screen.getByText('1/116')).toBeInTheDocument();
  });
});

describe('data erasure', () => {
  it('a pristine session is not written to storage', () => {
    render(<App />);
    expect(localStorage.length).toBe(0);
  });
});
