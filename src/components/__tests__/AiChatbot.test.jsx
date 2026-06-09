import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import AiChatbot from '../AiChatbot';

// Mock fetch sequence: first call to /api/ai-health, second to /api/ai/local
const mockFetchSequence = (responses) => {
  let i = 0;
  global.fetch = vi.fn(() => {
    const resp = responses[i++] || responses[responses.length - 1];
    return Promise.resolve({ ok: true, json: () => Promise.resolve(resp) });
  });
};

describe('AiChatbot local AI integration', () => {
  beforeEach(() => {
    // silence speechSynthesis and provide getVoices for jsdom
    global.speechSynthesis = { getVoices: () => [], speak: () => {}, cancel: () => {} };
    // provide a minimal SpeechSynthesisUtterance for tests
    global.SpeechSynthesisUtterance = function (text) { this.text = text; };
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders darshan summary card and locker card from local AI', async () => {
    const aiHealth = { samba: { present: false }, groq: { present: false } };
    const aiLocalResp = {
      ok: true,
      provider: 'local-rule',
      answer: 'Current darshan summary — TIRUPATI: 22 Hours; PAC-5 lockers occupancy is ~85%',
      darshan_summary: { tirupati: { wait: 22, unit: 'Hours', label: 'Sarva Darshan' } },
      lockers: { location: 'PAC-5', fullness_percent: 85, approx_empty_per_100: 15 }
    };

    mockFetchSequence([aiHealth, aiLocalResp]);

    const onFlyTo = vi.fn();

    render(<AiChatbot onFlyTo={onFlyTo} />);

    // type a query
    const input = screen.getByPlaceholderText(/Enter Divine Command/i);
    fireEvent.change(input, { target: { value: 'show out for all current darshnam status' } });
    // submit via form
    fireEvent.submit(input.closest('form'));

    // wait for cards to appear
    await waitFor(() => {
      expect(screen.getByText(/Current darshan summary — TIRUPATI:/)).toBeTruthy();
    });

    // Now test locker query
    fireEvent.change(input, { target: { value: 'pac 5 locker status' } });
    fireEvent.submit(input.closest('form'));

    await waitFor(() => {
      expect(screen.getAllByText(/PAC-5|Lockers|Lockers · PAC-5/).length).toBeGreaterThan(0);
      expect(screen.getAllByText(/85%/).length).toBeGreaterThan(0);
    });
  }, 10000);
});
