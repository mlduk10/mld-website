import { describe, expect, it } from 'vitest'
import { brandLines } from '../src/lib/brand'

describe('brandLines', () => {
  it('sets the English registered name on two lines without the Co., Ltd suffix', () => {
    expect(brandLines('MLD Star Chain Cloud Technology (UK) Co., Ltd')).toEqual(['MLD Star Chain Cloud', 'Technology (UK)'])
    expect(brandLines('MLD Star Chain Cloud Technology (UK) Limited')).toEqual(['MLD Star Chain Cloud', 'Technology (UK)'])
  })
  it('sets the Chinese name with the place as a second line', () => {
    expect(brandLines('MLD星链云科技（英国）有限公司')).toEqual(['MLD星链云科技', '英国'])
  })
  it('keeps short names on one line', () => {
    expect(brandLines('MLD')).toEqual(['MLD'])
    expect(brandLines('MLD星链云科技')).toEqual(['MLD星链云科技'])
  })
})
