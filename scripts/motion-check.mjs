import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { globePose, smoothstep, damp } from '../dist/animations/motionMath.js'
import { Projects } from '../dist/components/Projects.js'
import { projects } from '../dist/data/projects.js'

for (const [w, h] of [
  [390, 844],
  [1440, 900],
  [1280, 720],
]) {
  const far = globePose(w, h, 1)
  assert(far.x + far.radius < w && far.cy + far.radius < h)
  let previous = globePose(w, h, 0).radius
  for (let i = 0; i <= 100; i++) {
    const progress = smoothstep(i / 100)
    const { radius } = globePose(w, h, progress)
    assert(radius <= previous && radius >= far.radius)
    assert(damp(0, progress, 1 / 60) <= progress)
    previous = radius
  }
}
const markup = Projects()
for (const p of projects) assert(markup.includes('href="#/projects/' + p.id + '"'))
assert.match(markup, /class="skip-projects" href="#exploration"/)
assert.match(markup, /data-layout="grid"/)
assert.doesNotMatch(markup, /data-mode=/)
const more = Projects([
  ...projects,
  { id: 'sample', englishTitle: 'Sample', engine: 'Web', images: [projects[0].images[0]] },
])
assert.equal((more.match(/class="entry"/g) || []).length, projects.length + 1)
assert.match(more, /href="#\/projects\/sample"/)
assert.doesNotMatch(more, /undefined/)
for (const file of ['app.js', 'components/Projects.js', 'components/GlobalUniverse.js']) {
  const script = await readFile('dist/' + file, 'utf8')
  assert.doesNotMatch(script, /addEventListener\(['"](?:wheel|touchmove)['"]|onwheel|mountProjectJourney/)
}
console.log('PASS: globe motion, extensible project grid, direct access and native scrolling.')
