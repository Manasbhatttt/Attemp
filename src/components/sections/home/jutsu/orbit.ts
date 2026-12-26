export const ORBIT_RADIUS = 30; // percent of the circle, from its centre to each logo

export function orbitPoint(index: number, count: number, radius = ORBIT_RADIUS) {
  // Start at the top and go clockwise; rounded so server and client markup match.
  const angle = (index / count) * Math.PI * 2 - Math.PI / 2;
  return {
    left: `${Math.round((50 + Math.cos(angle) * radius) * 100) / 100}%`,
    top: `${Math.round((50 + Math.sin(angle) * radius) * 100) / 100}%`,
  };
}
