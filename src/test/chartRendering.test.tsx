import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { ScenarioChart } from '../components/ScenarioChart';
import { BenchmarkChart } from '../components/BenchmarkChart';
import { runSimulation } from '../engine/calculator';
import { runBenchmarkSimulation } from '../engine/benchmarkCalculator';

describe('Chart rendering verification', () => {
  it('ScenarioChart renders line elements without fragments', () => {
    const sim = runSimulation({
      entryYear: 2013,
      grade: '4GAP',
      step: 25,
      birthYear: 1979,
      simulationMode: 'annual',
      payScope: 'eval19',
    });

    const { container } = render(<ScenarioChart timeline={sim.timeline} />);
    expect(container.querySelector('.recharts-responsive-container')).toBeTruthy();
    const lines = container.querySelectorAll('.recharts-line');
    console.log('Rendered recharts-line count in ScenarioChart:', lines.length);
    const paths = container.querySelectorAll('path.recharts-line-curve');
    console.log('Rendered recharts-line-curve count in ScenarioChart:', paths.length);
    paths.forEach((p, idx) => {
      console.log(`Path ${idx} d attribute:`, p.getAttribute('d'));
    });
    expect(lines.length).toBe(2);
    expect(paths.length).toBe(2);
  });

  it('BenchmarkChart renders line elements without crashing', () => {
    const benchmarkData = runBenchmarkSimulation();
    const { container } = render(<BenchmarkChart data={benchmarkData} />);
    expect(container.querySelector('.recharts-responsive-container')).toBeTruthy();
    const lines = container.querySelectorAll('.recharts-line');
    const paths = container.querySelectorAll('path.recharts-line-curve');
    console.log('BenchmarkChart recharts-line count:', lines.length);
    console.log('BenchmarkChart recharts-line-curve count:', paths.length);
    expect(lines.length).toBe(4);
    expect(paths.length).toBe(4);
  });
});
