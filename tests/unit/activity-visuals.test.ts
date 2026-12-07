import { describe, it, expect } from 'vitest'
import { getActivityIcon, getActivityVisual, resolveActivityIconKey } from '../../utils/activityVisuals'

describe('activity title auto-icon detection', () => {
  it('detects icons automatically from common activity titles and inflections', () => {
    expect(getActivityIcon('Gaming')).toBe('gamepad')
    expect(getActivityIcon('Editing')).toBe('edit')
    expect(getActivityIcon('Video editing')).toBe('edit')
    expect(getActivityIcon('Exercise')).toBe('dumbbell')
    expect(getActivityIcon('Excerise')).toBe('dumbbell')
    expect(getActivityIcon('Exersice')).toBe('dumbbell')
    expect(getActivityIcon('Painting')).toBe('palette')
    expect(getActivityIcon('Driving')).toBe('car')
    expect(getActivityIcon('Walk dog')).toBe('walk')
    expect(getActivityIcon('Feed dog')).toBe('paw')
    expect(getActivityIcon('Daily routine')).toBe('check')
    expect(getActivityIcon('Play chess')).toBe('gamepad')
    expect(getActivityIcon('Morning Run')).toBe('run')
    expect(getActivityIcon('Coding practice')).toBe('code')
    expect(getActivityIcon('Progamming')).toBe('code')
    expect(getActivityIcon('Studing')).toBe('graduation')
    expect(getActivityIcon('Study math')).toBe('graduation')
    expect(getActivityIcon('Read a book')).toBe('book')
    expect(getActivityIcon('Watch a movie')).toBe('film')
    expect(getActivityIcon('Drink water')).toBe('droplet')
    expect(getActivityIcon('Morning coffee')).toBe('coffee')
    expect(getActivityIcon('Cook dinner')).toBe('utensils')
    expect(getActivityIcon('Practice guitar')).toBe('music')
    expect(getActivityIcon('Yoga & stretching')).toBe('yoga')
    expect(getActivityIcon('Meditaion')).toBe('yoga')
    expect(getActivityIcon('Sleep 8 hours')).toBe('moon')
    expect(getActivityIcon('Water plants')).toBe('leaf')
  })

  it('avoids false-positive substring matches on unrelated words', () => {
    expect(getActivityIcon('Team meeting')).toBe('briefcase')
    expect(getActivityIcon('Drink tea')).toBe('coffee')
  })

  it('re-detects from title when stored icon is unset or legacy fallback ✦', () => {
    expect(getActivityIcon('Gaming', null, '✦')).toBe('gamepad')
    expect(getActivityVisual('Gaming', null, '✦').icon).toBe('gamepad')
    expect(getActivityIcon('Completely custom ritual', null, null)).toBe('sparkles')
  })

  it('normalizes legacy emojis to crisp SVG icon keys', () => {
    expect(resolveActivityIconKey('🎮')).toBe('gamepad')
    expect(resolveActivityIconKey('🏃')).toBe('run')
    expect(resolveActivityIconKey('✦')).toBe('sparkles')
  })
})
