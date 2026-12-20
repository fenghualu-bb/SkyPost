from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from shutil import copytree,copyfile
from hashlib import sha256
import unicodedata as ud
root=Path(__file__).resolve().parent.parent
src=root/'dist'
out=root/'output'
def normal(p):
    return ud.normalize('NFC',str(p))
def archive(path,base,files,folder):
    with ZipFile(path,'w',compression=ZIP_DEFLATED,compresslevel=8) as writer:
        for file in sorted(files):
            writer.write(file,folder+'/'+normal(file.relative_to(base)))
    with ZipFile(path) as z:
        assert z.testzip() is None
        assert len(z.namelist())==len(files)
        print(path.name,path.stat().st_size,len(files),'files verified')
files=[p for p in src.rglob('*') if p.is_file() and not p.name.startswith('.')]
assert len([p for p in files if p.suffix=='.jpg'])==4 and len([p for p in files if p.suffix=='.m4a'])==4
assert len(files)==12
archive(out/'云上邮局 · 完整收藏版.zip',src,files,'云上邮局')
code=[root/f for f in ['README.md','package.json','package-lock.json','build.cjs','dist/第三方许可.txt']]
for dr in ['src','assets','tools']:
    code.extend(p for p in (root/dr).glob('*') if p.is_file() and not p.name.startswith('.'))
code.extend(root/'checks'/name for name in ['audio_album.cjs','audio_cover.cjs','audio_encode.cjs','gallery.cjs','gallery.js','gallery_preview.cjs','qa_sim.cjs','qa_sim.js','release.cjs','verify.cjs','harp_export.cjs'])
archive(out/'云上邮局 · 工程源码.zip',root,code,'SkyPost')
desktop=Path.home()/'Desktop'/'云上邮局'
assert not desktop.exists(), str(desktop)+' already exists'
copytree(src,desktop,ignore=lambda folder,names:[n for n in names if n.startswith('.')])
for file in files:
    peer=desktop/file.relative_to(src)
    assert peer.read_bytes()==file.read_bytes()
print(desktop,'matches release,',sum(p.stat().st_size for p in files),'bytes')
print('HTML',sha256((desktop/'云上邮局.html').read_bytes()).hexdigest())
