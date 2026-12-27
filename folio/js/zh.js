// Gus的书桌: Folio's words in Chinese. Folio is left to write its own; what it puts on the page is put into Chinese before it is
// drawn (an observer runs before the next frame).
const W = {
  'Back to the shelf': '合上书', 'All books': '所有的书', 'Contents and notes': '目录', 'Contents': '目录', 'Pages': '页', 'Your notes': '笔记',
  'Search': '找', 'Search in this book': '在书里找', 'Search your books': '找书', 'Bookmark': '书签', 'Bookmarks': '书签', 'Type': '排版', 'Light and room': '光', 'Close': '关上',
  'What was found': '找到的', 'The one before': '上一处', 'The next one': '下一处', 'End the search': '不找了',
  'Previous page': '上一页', 'Next page': '下一页', 'Go to a page': '去某一页', 'Page': '页', 'Tools': '笔', 'Tool': '笔', 'Pages and tools': '页与笔', 'Undo': '撤回', 'Redo': '重做', 'Reading glass': '放大镜',
  'Lights': '光', 'Dark pages': '夜读', 'Wall': '墙', 'Board': '搁板', 'Plaster': '灰泥', 'Black': '黑', 'The colour of the book': '书的颜色',
  'Printed on this page': '书上印的页码', 'These words': '这几个字', 'Copy': '拷贝', 'Find in this book': '在书里找', 'Copied': '已拷贝', 'Could not copy': '没能拷贝',
  'Save': '存下', 'Bring back': '找回', 'The end': '完', 'Front cover': '封面', 'Pen': '钢笔', 'Pencil': '铅笔', 'Highlighter': '荧光笔', 'Eraser': '橡皮',
  'Thickness': '粗细', 'Strength': '浓淡', 'How much it follows your pressure': '跟着手的轻重', 'Steadiness': '稳', 'Colour': '颜色',
  'Fireside': '炉火', 'Sunny window': '有太阳的窗', 'Rainy window': '下雨的窗', 'Light the fire': '点上', 'Let it die': '熄掉', 'Open the curtains': '拉开窗帘', 'Draw the curtains': '拉上窗帘',
  'Brightness': '亮度', 'Fire': '火', 'Flames': '火苗', 'Sun': '太阳', 'Breeze': '风', 'Rain': '雨', 'Daylight': '天光', 'Warmth': '冷暖', 'Time of day': '几点钟', 'Left': '左', 'Right': '右',
  'Novel': '小说', 'Essay': '随笔', 'Modern': '现代', 'Classic': '古典', 'Critical': '校注', 'Size': '字号', 'Space between lines': '行距', 'Margins': '页边',
  'Even right edge': '右边对齐', 'Space between paragraphs': '段间空行', 'Notes at the end': '注放书末', 'Title on every page': '每页印书名', 'Divide words': '断词',
  'Easier to read': '更好认的字', 'Details': '细处', 'New books too': '别的书也这样', 'Your handwriting moves along with its lines': '写过的字跟着走', 'It could not be set like this': '这样排不了',
  'Reading on from here': '从这里接着读', 'The PDF file for this book is missing.': '这本书的文件不见了', 'Could not open this PDF.': '打不开', 'Bookshelf': '书', 'Nothing found': '没有找到', 'No notes yet': '还没有笔记',
  'On the left': '从左边来', 'On the right': '从右边来', 'Side': '哪边', 'By the clock': '跟着钟点', 'The style as it came': '还原', 'Style': '样式', 'Go ahead': '好', 'Leave it as it is': '算了',
  'Fine press': '精印', 'Antique': '旧书', 'Oil lamp': '油灯', 'Contents and notes ': '目录',
  'Copy the highlighted words': '拷贝全部笔记', 'No bookmarks or marks yet': '还没有笔记',
  'yellow': '黄', 'pink': '粉',
};
const R = [
  [/^Pen,.*$/, '钢笔'], [/^Pencil,.*$/, '铅笔'], [/^Highlighter, pink.*$/, '荧光笔 粉'], [/^Highlighter, yellow.*$/, '荧光笔 黄'], [/^Highlighter,.*$/, '荧光笔'], [/^Eraser.*$/, '橡皮'],
  [/^Back to page (.+), where you were reading$/, '回到第 $1 页'], [/^Go to page (.+)$/, '去第 $1 页'], [/^Page (.+)$/, '第 $1 页'], [/^Highlight, (.+)$/, '划线'],
  [/^of (\d+)$/, '共 $1 页'], [/^(\d+) pages?$/, '$1 页'], [/^(\d+) found$/, '$1 处'], [/^Light and room: ?(.*)$/, '光'], [/^Light and room.*$/, '光'],
];
const zh = (s) => {
  const t = s.trim();
  if (!t || !/[A-Za-z]/.test(t)) return s;
  if (W[t]) return s.replace(t, W[t]);
  for (const [re, to] of R) if (re.test(t)) return t.replace(re, to);
  return s;
};
const NAMES = ['aria-label', 'title', 'placeholder', 'data-n'];
const put = (n) => {
  if (n.nodeType === 3) {
    const v = zh(n.data);
    if (v !== n.data) n.data = v;
  } else if (n.nodeType === 1) {
    for (const a of NAMES) {
      const v = n.getAttribute(a);
      const w = v && zh(v);
      if (w && w !== v) n.setAttribute(a, w);
    }
    for (const c of n.childNodes) put(c);
  }
};
new MutationObserver((all) => {
  for (const m of all) {
    if (m.type === 'childList') m.addedNodes.forEach(put);
    else put(m.target);
  }
}).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: NAMES });
put(document.body);
