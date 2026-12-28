// 共有先（X など）は title を投稿文に使わないことがあるので、text にも同じ文（ハッシュタグ入り）を渡す
export function buildShareData(shareText: string, url: string) {
  return { title: shareText, text: shareText, url }
}
