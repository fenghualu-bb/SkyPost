from fontTools import subset
from fontTools.ttLib import TTFont
from pathlib import Path
import re
base=Path('node_modules/@fontsource')
for name,target,txt in [('ma-shan-zheng','ink','云上邮局早安致长大后的我同桌你好再见回信小七号飞行员收件人风车岛晚钟湾星潮海朝曦港一封来自过去的落日天亮以前很高兴你还会玩今祝航愉快'),('zcool-xiaowei','print','云上邮局风车岛晚钟湾星潮海朝曦港')]:
 src=base/name/'files'/(name+'-chinese-simplified-400-normal.woff2')
 font=TTFont(src)
 opts=subset.Options(); sub=subset.Subsetter(options=opts)
 sub.populate(text=txt); sub.subset(font);font.flavor='woff2';font.save('assets/'+target+'.woff2')
