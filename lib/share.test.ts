import { describe, expect, it } from 'vitest'
import { buildShareData } from './share'

describe('buildShareData (#55)', () => {
  it('ハッシュタグ入りのシェア文を text にも渡す', () => {
    const shareText = 'シェア文 #間違いサラダ #間違い探し'
    expect(buildShareData(shareText, 'https://example.com')).toEqual({
      title: shareText,
      text: shareText,
      url: 'https://example.com',
    })
  })
})
