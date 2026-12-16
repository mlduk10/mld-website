/**
 * The company name shown beside the logo, taken from the registered name in Settings so it stays
 * in step with the legal details. The "Co., Ltd" / 有限公司 suffix is left to the footer's legal line,
 * and the name is set on two lines so it sits compactly beside the mark:
 * "MLD Star Chain Cloud / Technology (UK)" and "MLD星链云科技 / 英国".
 */
export function brandLines(name: string): [string, string?] {
  const short = name
    .trim()
    .replace(/[\s,]*(co\.?,?\s*)?(ltd|limited)\.?$/i, '')
    .replace(/有限(责任)?公司$/, '')
    .trim()
  const cjk = /[\u3400-\u9fff]/.test(short)
  if (cjk) {
    const i = short.search(/[（(]/)
    // The bracketed place reads as a quiet second line without its brackets: 英国.
    return i > 0 ? [short.slice(0, i), short.slice(i).replace(/[（）()]/g, '').trim()] : [short]
  }
  const words = short.split(/\s+/)
  if (words.length < 4) return [short]
  return [words.slice(0, -2).join(' '), words.slice(-2).join(' ')]
}
