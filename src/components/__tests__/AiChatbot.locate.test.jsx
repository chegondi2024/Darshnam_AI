import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import AiChatbot from '../AiChatbot';

describe('AiChatbot locate behavior', () => {
  beforeEach(() => {
    // mock speechSynthesis (include getVoices for jsdom)
    global.speechSynthesis = { getVoices: () => [], speak: () => {}, cancel: () => {} };
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('calls onFlyTo with puri_jagannath when geolocation is near Puri', async () => {
    const sectors = {
      puri_jagannath: { name: 'Puri', coords: [19.8049, 85.8179] },
      tirupati: { name: 'Tirupati', coords: [13.6833, 79.3474] }
    };

    global.fetch = vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve(sectors) }));

    // mock geolocation to be near Puri
    const geo = {
      getCurrentPosition: (success) => success({ coords: { latitude: 19.8050, longitude: 85.8180 } }),
    };
    global.navigator.geolocation = geo;

    const onFlyTo = vi.fn();

    render(<AiChatbot onFlyTo={onFlyTo} />);

    // click the locate button (title="Find My Position")
    const btn = await screen.findByTitle('Find My Position');
    fireEvent.click(btn);

    await waitFor(() => {
      expect(onFlyTo).toHaveBeenCalled();
      // third arg should be sector id 'puri_jagannath'
      const args = onFlyTo.mock.calls[0];
      expect(args[2]).toBe('puri_jagannath');
    });
  });
});
