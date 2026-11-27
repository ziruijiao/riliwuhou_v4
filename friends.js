const links = [
  {name:'工具大全', url:'https://tools.ug2.team', description:'集成数学计算、网络检测、文本处理等常用工具。', avatar:'https://user-assets.sxlcdn.com/images/1209238/FlWuslNmGTHt1EipxUtq2GI6zqnN.png?imageMogr2/strip/auto-orient/thumbnail/1200x9000%3E/quality/90!/format/png', tags:['效率','工具']},
  {name:'ZDZL', url:'https://zdzltop.com/', description:'关注创意与技术实践的独立团队。', avatar:'https://picui.ogmua.cn/s1/2026/08/09/6a78840e1522f.webp', tags:['技术','创意']},
  {name:'deep欠揍助手', url:'https://deepqianzou.goodemail.de5.net/', description:'一个结合科技与轻松体验的工具站点。', avatar:'https://picui.ogmua.cn/s1/2026/08/08/6a772ba596015.webp', tags:['助手','工具']},
  {name:'链接增长器', url:'https://linkexpander.thebestmotherfuckingweb.site/', description:'一个有趣的链接扩展小工具。', avatar:'', tags:['工具','趣味']},
  {name:'CDC 数据生成器', url:'https://cdc.mjhcsp.xyz/', description:'为开发与测试提供数据生成能力。', avatar:'', tags:['开发','测试']},
  {name:'大师主宰级团队官网', url:'https://elite-unit.meoo.info/', description:'技术团队与项目介绍。', avatar:'./dashi.jpg', tags:['团队','技术']}
];
const container = document.querySelector('#linksContainer');
for (const link of links) {
  if (!/^https:\/\//.test(link.url)) continue;
  const card = document.createElement('article'); card.className = 'friend-card';
  const heading = document.createElement('div'); heading.className = 'friend-card-heading';
  const avatar = document.createElement('div'); avatar.className = 'friend-avatar';
  avatar.textContent = Array.from(link.name)[0] || '友';
  if (link.avatar) {
    const image = document.createElement('img'); image.alt = ''; image.loading = 'lazy'; image.referrerPolicy = 'no-referrer';
    image.onload = () => {avatar.textContent = ''; avatar.append(image);};
    image.onerror = () => {image.remove();};
    image.src = link.avatar;
  }
  const title = document.createElement('h2'); title.textContent = link.name;
  heading.append(avatar, title);
  const detail = document.createElement('p'); detail.textContent = link.description;
  const tags = document.createElement('div'); tags.className = 'friend-tags';
  for (const tag of link.tags) {const el = document.createElement('span'); el.textContent = tag; tags.append(el);}
  const visit = document.createElement('a'); visit.href = link.url; visit.target = '_blank'; visit.rel = 'noopener noreferrer'; visit.textContent = '访问网站 ↗';
  visit.className = 'friend-visit';
  card.append(heading, detail, tags, visit); container.append(card);
}
const dialog = document.querySelector('#applyDialog');
document.querySelector('#applyBtn').addEventListener('click', () => dialog.showModal());
document.querySelector('#closeApply').addEventListener('click', () => dialog.close());
document.querySelector('#copyQQ').addEventListener('click', async event => {
  try {await navigator.clipboard.writeText(document.querySelector('#contactQQ').textContent); event.currentTarget.textContent = '已复制';}
  catch {event.currentTarget.textContent = '请手动复制';}
});
