// Encode the four stereo masters and check their decoded loudness and metadata.
const {execFileSync}=require('child_process'), fs=require('fs'), assert=require('assert/strict');
const tracks=[
 ['风车岛','寄往云的上面',2.55,64],
 ['晚钟湾','把落日装进口袋',2.85,74],
 ['星潮海','听见星星落水',3.35,82],
 ['朝曦港','天亮以前抵达',1.20,74]
];
const album='云上邮局 · 原声音乐', dir='dist/'+album;
fs.mkdirSync(dir,{recursive:true});
let size=0;
for(let i=0;i<tracks.length;i++){
 const [title,comment,gain,length]=tracks[i], source='checks/audio_album_'+i+'.f32', cover='checks/audio_cover_'+i+'.jpg';
 const output=dir+'/0'+(i+1)+' '+title+'.m4a';
 const metadata={title,comment,album,artist:'云上邮局',album_artist:'云上邮局',genre:'Soundtrack',track:(i+1)+'/4'};
 const args=['-hide_banner','-loglevel','error','-y','-f','f32le','-ar','48000','-ac','2','-i',source,'-i',cover,
  '-map','0:a:0','-map','1:v:0','-af','volume='+gain+'dB,aresample=osf=s16:dither_method=triangular_hp',
  '-c:a','aac_at','-aac_at_quality','2','-aac_at_mode','cbr','-b:a','320k','-ar','48000','-c:v','copy','-disposition:v:0','attached_pic'];
 for(let [key,value] of Object.entries(metadata)) args.push('-metadata',key+'='+value);
 execFileSync('ffmpeg',[...args,'-movflags','+faststart',output]);
 const details=JSON.parse(execFileSync('ffprobe',['-hide_banner','-v','error','-show_entries','stream=codec_name,width,height,bit_rate,sample_rate,channels:stream_disposition=attached_pic:format=duration,bit_rate,size:format_tags','-of','json',output]));
 const [audio,art]=details.streams;
 for(let [key,value] of Object.entries(metadata)) assert.equal(details.format.tags[key],value);
 assert.equal(audio.codec_name,'aac');assert.equal(audio.sample_rate,'48000');assert.equal(audio.channels,2);
 assert(Math.abs(Number(audio.bit_rate)-320000)<2500);
 assert.equal(art.disposition.attached_pic,1);assert.equal(art.width,1600);assert.equal(art.height,1600);
 assert(Math.abs(Number(details.format.duration)-length)<.06);
 const decoded=require('child_process').spawnSync('ffmpeg',['-hide_banner','-nostats','-i',output,'-map','0:a:0','-af','ebur128=peak=true','-f','null','-'],{encoding:'utf8'});
 assert.equal(decoded.status,0);
 const summary=decoded.stderr.split('Summary:').at(-1);
 const loudness=parseFloat(summary.match(/I:\s*(-?[\d.]+) LUFS/)[1]), peak=parseFloat(summary.match(/Peak:\s*(-?[\d.]+) dBFS/)[1]);
 console.log(JSON.stringify({title,loudness,peak,length,bitrate:audio.bit_rate,size:details.format.size}));
 assert(peak< -1.1&&loudness>=-17.9&&loudness<=-14);
 size+=Number(details.format.size);
}
console.log({bytes:size});
