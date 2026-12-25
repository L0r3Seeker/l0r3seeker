export const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value))
export const smoothstep = (value) => {
  const p = clamp(value)
  return p * p * (3 - 2 * p)
}
export function damp(current, target, dt, tau = 0.42) {
  return current + (target - current) * (1 - Math.exp(-Math.min(dt, 0.05) / tau))
}
export function globePose(width, height, progress, pointer = 0) {
  const portrait = width / height < 0.95
  const big = (portrait ? 0.88 : 0.61) * width
  const small = portrait ? Math.min(0.416 * width, 0.23 * height) : Math.min(0.226 * width, 0.352 * height)
  const mix = (f, g, u = progress) => f * (1 - u) + g * u
  const radius = big * Math.pow(small / big, progress)
  const x =
    mix(portrait ? width * 0.5 : width * 1.115, width * (portrait ? 0.5 : 0.708), smoothstep(progress)) +
    pointer * 6 * progress
  const cy = portrait
    ? radius + mix(height * 0.56, height * 0.71 - small)
    : mix(height * 0.56, height * 0.514)
  return { x, cy, radius }
}
