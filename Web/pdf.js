// Offline A4 PDF writer. Pages are rendered locally so both languages keep their typography.
function booklet(){
 const canvas=document.createElement('canvas');canvas.width=1240;canvas.height=1754;
 const ctx=canvas.getContext('2d'),pages=[],ink='#08264b',blue='#007bb8';
 function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
 function text(str,x,y,size=30,color=ink,bold=false,max=1100){
 ctx.font=(bold?'bold ':'')+size+'px Manrope, Arial, sans-serif';ctx.fillStyle=color;ctx.fillText(str,x,y,max)}
 function wrap(value,width,size=28){ctx.font=size+'px Manrope, Arial, sans-serif';let lines=[];
 for(let p of value.split('\n')){let line='';for(let c of p){if(ctx.measureText(line+c).width>width){let at=line.lastIndexOf(' ');if(at<1)at=line.length;lines.push(line.slice(0,at));line=line.slice(at).trimStart()}line+=c}lines.push(line)}return lines}
 function begin(title){rect(0,0,1240,1754,'white');rect(0,0,1240,205,ink);rect(0,205,1240,9,'#26b4e4');text('EMBAPLAST',74,77,44,'white',true);text('VILLA NUEVA   /   GUATEMALA',740,75,25,'#6fdbff',true);text(title,74,157,46,'white',true)}
 function end(){rect(0,1642,1240,112,ink);text('gerencia@embaplastgt.com     •     +502 4733-3043',74,1710,29,'white',true);text(String(pages.length+1).padStart(2,'0'),1114,1710,28,'#64dafb');pages.push(Uint8Array.from(atob(canvas.toDataURL('image/jpeg',.91).split(',')[1]),c=>c.charCodeAt(0)))}
 function finish(){
 const parts=[],offsets=[0];let size=0;
 function put(d){if(typeof d==='string')d=new TextEncoder().encode(d);parts.push(d);size+=d.length}
 function obj(id,body){offsets[id]=size;put(id+' 0 obj\n'+body+'\nendobj\n')}
 put('%PDF-1.4\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+3*i)+' 0 R').join(' ')+'] >>');
 pages.forEach((data,i)=>{let id=3+i*3,s='q 595 0 0 842 0 0 cm /Pic Do Q';
 obj(id,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Pic '+(id+2)+' 0 R >> >> /Contents '+(id+1)+' 0 R >>');
 obj(id+1,'<< /Length '+s.length+' >>\nstream\n'+s+'\nendstream');
 offsets[id+2]=size;put(''+(id+2)+' 0 obj\n<< /Type /XObject /Subtype /Image /Width 1240 /Height 1754 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+data.length+' >>\nstream\n');put(data);put('\nendstream\nendobj\n')});
 let start=size;put('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');for(let n of offsets.slice(1))put(String(n).padStart(10,'0')+' 00000 n \n');
 put('trailer\n<< /Root 1 0 R /Size '+offsets.length+' >>\nstartxref\n'+start+'\n%%EOF');return new Blob(parts,{type:'application/pdf'})}
 return {ctx,rect,text,wrap,begin,end,finish,ink,blue}
}
function download(blob,name){let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
function requestPDF(t,buyer,tel,note,rows){
 const b=booklet(),title=t('Solicitud de cotización','Quote request'),header=()=>{b.begin(title);b.text(new Date().toLocaleDateString(t('es-GT','en-US')),74,284,29,b.blue,true);b.text(buyer,74,344,34,b.ink,true,735);b.text(tel,850,344,29,b.ink,false,300);b.rect(70,391,1100,60,'#eaf5fe');b.text(t('CANT.       PRODUCTO Y ESPECIFICACIONES','QTY.          PRODUCT & SPECIFICATIONS'),95,432,25,b.blue,true)};
 header();let y=514;
 function room(n){if(y+n>1540){b.end();header();y=514}}
 for(let [qty,name,opts] of rows){let lines=opts?b.wrap(opts,905):[];room(108+lines.length*40);b.text(qty,90,y,32,b.blue,true,107);b.text(name,220,y,33,b.ink,true,920);y+=44;for(let line of lines){b.text(line,220,y,28);y+=40}b.rect(75,y,1080,2,'#cdddeb');y+=56}
 if(note.trim()){room(120);b.text(t('Comentarios','Notes'),80,y,31,b.blue,true);y+=48;for(let line of b.wrap(note,1050)){room(50);b.text(line,80,y,28);y+=40}}
 b.text(t('Solicitud sin precios. Sujeta a confirmación de Embaplast.','Request only. Prices and availability require confirmation.'),74,1596,25,b.blue);
 b.end();download(b.finish(),t('Solicitud','Request')+'-Embaplast.pdf')
}
