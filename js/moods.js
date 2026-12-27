// 十二种情绪：f 底色，t 字色；画在 mood/{k}.webp（圆）和 mood/{k}_b.webp（底）
window.MOODS=[
{k:'ai',z:'爱',f:'#E8BDB0',t:'#6E1A2A'},
{k:'xue',z:'谑',f:'#EBD28F',t:'#7A2350'},
{k:'nu',z:'恨',f:'#9A3A28',t:'#FBE6D2'},
{k:'nian',z:'念',f:'#DC9C6E',t:'#4A2010'},
{k:'hao',z:'豪',f:'#BB873A',t:'#241004'},
{k:'yu',z:'欲',f:'#214439',t:'#F3C9AE'},
{k:'ju',z:'惧',f:'#82843F',t:'#170A1E'},
{k:'jing',z:'静',f:'#BCC9B6',t:'#26352F'},
{k:'you',z:'游',f:'#A9C9D3',t:'#123A5C'},
{k:'gu',z:'孤',f:'#3A586A',t:'#F0E2BF'},
{k:'chou',z:'郁',f:'#53446C',t:'#F3D3D6'},
{k:'mi',z:'迷',f:'#B6B0C8',t:'#34324F'},
];
window.MOOD=Object.fromEntries(MOODS.map(m=>[m.k,m]));
