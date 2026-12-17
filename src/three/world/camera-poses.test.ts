import { describe, expect, test } from 'bun:test';
import { STAGES } from '../voxels/targets';
import { poseFor } from './camera-poses';

const laptop = STAGES.indexOf('laptop');

describe('poseFor modes', () => {
  test('capture keeps the stage pose', () => {
    expect(poseFor(laptop, 0)).toEqual(poseFor(laptop, 0, 'capture', 'phone'));
  });
  test('interact looks straight at the chosen device', () => {
    for (const device of ['laptop', 'tablet', 'phone'] as const) {
      const pose = poseFor(laptop, 0, 'interact', device);
      expect(pose.position[0]).toBe(0);
      expect(pose.target[0]).toBe(0);
    }
    expect(poseFor(laptop, 0, 'interact', 'phone')).not.toEqual(
      poseFor(laptop, 0, 'interact', 'laptop')
    );
  });
  test('suite pulls back wider than any single device', () => {
    const suite = poseFor(laptop, 0, 'suite');
    for (const device of ['laptop', 'tablet', 'phone'] as const) {
      expect(suite.position[2]).toBeGreaterThan(
        poseFor(laptop, 0, 'interact', device).position[2]
      );
    }
  });
  test('non-device stages ignore the mode', () => {
    const pillars = STAGES.indexOf('pillars');
    expect(poseFor(pillars, 0.5, 'suite')).toEqual(poseFor(pillars, 0.5));
  });
});
