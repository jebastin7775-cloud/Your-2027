import { fireEvent, render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { HavenPage } from '../pages/HavenPage';

beforeAll(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: true,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
});

describe('Haven spatial dashboard', () => {
  it('renders living room controls and switches rooms', () => {
    const onBrightnessChange = vi.fn();
    const onLightsChange = vi.fn();
    render(
      <HavenPage
        brightness={72}
        onBrightnessChange={onBrightnessChange}
        lightsOn={true}
        onLightsChange={onLightsChange}
      />
    );

    expect(screen.getByText('Thermostat · 22°')).toBeInTheDocument();
    expect(screen.getByText('Ceiling lights')).toBeInTheDocument();
    expect(screen.getByText('Slow Bloom')).toBeInTheDocument();

    // Switch to Kitchen
    fireEvent.click(screen.getByRole('button', { name: /Kitchen/i }));
    expect(screen.getByText('Oven · 180°')).toBeInTheDocument();
    expect(screen.getByText('Pendant lights')).toBeInTheDocument();
    expect(screen.getByText('Breakfast')).toBeInTheDocument();

    // Toggle Pendant lights off
    fireEvent.click(screen.getByRole('switch', { name: /Toggle Pendant lights/i }));
    expect(onLightsChange).toHaveBeenCalledWith(false);
  });
});
