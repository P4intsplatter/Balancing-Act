import {readFileSync, mkdirSync, writeFileSync} from 'node:fs';
const version=JSON.parse(readFileSync('package.json','utf8')).version;
const image=name=>'data:image/webp;base64,'+readFileSync('art/'+name).toString('base64');
const css=readFileSync('art/field.css','utf8').replace(/url\(([\w-]+\.webp)\)/g,(_,name)=>'url('+image(name)+')');
const html=readFileSync('race.html','utf8')
 .replace(/art\/([\w-]+\.webp)/g,(_,name)=>image(name))
 .replace('<link rel="stylesheet" href="art/field.css">',()=>'<style>'+css+'</style>');
if(html.includes('art/')||/url\([\w-]+\.webp/.test(html))throw Error('Unbundled artwork');
mkdirSync('dist',{recursive:true});
writeFileSync('dist/Tipping-Point-'+version+'.html',html);
