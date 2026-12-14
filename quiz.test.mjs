import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const script = readFileSync(new URL('./app.js', import.meta.url), 'utf8')

// Run the shipped event handlers with just the DOM elements the quiz needs.
function quiz() {
  const trigger = {}
  const dialog = { showModal() { this.open = true }, close() { this.open = false }, querySelector: () => ({}) }
  const controls = { h2: { focus() {} }, '.btn': {}, '.back': {} }
  const stage = {
    classList: { toggle() {} },
    querySelector: selector => controls[selector],
    querySelectorAll() {
      this.buttons = Array.from(this.innerHTML.matchAll(/class="choice"/g), () => ({}))
      return this.buttons
    }
  }
  const document = {
    addEventListener() {},
    querySelector: selector => ({ dialog, '#stage': stage })[selector] || {},
    querySelectorAll: selector => selector === '[data-quiz]' ? [trigger] : []
  }
  vm.runInNewContext(script, { document })
  trigger.onclick()
  return { stage, controls, dialog }
}

test('all 72 paths produce eight distinct assignments and complete letters', () => {
  const { stage, controls, dialog } = quiz()
  const jobs = new Map()
  const letters = new Set()
  for (let reason = 0; reason < 3; reason++) {
    for (let role = 0; role < 8; role++) {
      for (let response = 0; response < 3; response++) {
        for (const [count, answer] of [[3, reason], [8, role], [3, response]]) {
          assert.equal(stage.buttons.length, count)
          stage.buttons[answer].onclick()
        }
        assert.doesNotMatch(stage.innerHTML, /undefined|null/)
        assert.match(stage.innerHTML, /נמצאתם מתאימים/)
        const job = stage.innerHTML.match(/<h2[^>]*>([^<]+)<\/h2>/)[1]
        if (jobs.has(role)) assert.equal(job, jobs.get(role))
        jobs.set(role, job)
        letters.add(stage.innerHTML)
        controls['.back'].onclick()
      }
    }
  }
  assert.equal(new Set(jobs.values()).size, 8)
  assert.equal(letters.size, 72)
  assert.ok(dialog.open)
})

test('going back changes the placement and the final button closes the quiz', () => {
  const { stage, controls, dialog } = quiz()
  stage.buttons[0].onclick()
  stage.buttons[0].onclick()
  controls['.back'].onclick()
  stage.buttons[3].onclick()
  stage.buttons[1].onclick()
  assert.match(stage.innerHTML, /31 ילדים/)
  controls['.btn'].onclick()
  assert.equal(dialog.open, false)
})
