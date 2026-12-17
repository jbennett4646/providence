"""Builds the site's texts library (content/texts) from the hosted Texts/ folder.

  python3 scripts/content/texts.py <Texts folder> <content folder>

Each text becomes <slug>.json: {"parts": [{title, group?, blocks: [[kind, text], ...]}]}, with kinds
p (paragraph), v (verse or lines, kept as set), m (tables, monospace) and h (a heading inside a part).
index.json holds the title, byline, source line and part titles. Words are never changed.
"""
import re,glob,os,json,sys,statistics
def slug(s): return re.sub(r"[^a-z0-9]+","-",s.lower().replace("'","").replace("’","")).strip("-")
ROM=r"[IVXLC]+"
KEY=re.compile(r"^_?(THE )?(CHAPTER|BOOK|PART|LETTER|STORY|LESSON|PREFACE|INTRODUCTION|INTRODUCTORY|FOREWORD|APPENDIX|CONCLUSION|EPILOGUE|PROLOGUE|INDEX|GLOSSARY|NOTES|CONTENTS|VOCABULARY|FOOTNOTES|BIBLIOGRAPHY|REFERENCES)\b",re.I)
GROUP=re.compile(r"^_?(BOOK|PART|STORY)\b",re.I)
def flat(p): return re.sub(r"\s+"," ",p).strip().strip("_").strip()
def is_head(p):
    ls=[l for l in p.strip().split("\n")]
    if len(ls)>3: return False
    t=flat(p)
    if not t or len(t)>(200 if re.match(r"(CHAPTER|BOOK) ",t) else 110) or not re.search(r"[A-Za-z]",t) or t[0] in "[|*(\"“": return False
    if KEY.match(t) and (len(t.split())==1 or re.match(r"(CHAPTER|BOOK) ([IVXLC]+|\d+)\.",t) or (len(t)<90 and not re.search(r"[a-z]{3}[.!?]$",t))): return True
    if re.match(rf"^{ROM}(\.|$| [A-Z])",t) and len(t)<90 and not re.match(r"^I [a-z]",t) and t[-1] not in ",;": return True
    L=re.sub(r"[^A-Za-z]","",t)
    return len(L)>2 and sum(c.isupper() for c in L)/len(L)>.8 and len(t)<90
SMALL={"a","an","the","and","or","of","in","on","to","at","by","for","from","with","his","her","as","into","who"}
def nice(t):
    t=flat(t).replace("_",""); t=re.sub(r"\s*\[\d+\]","",t); L=re.sub(r"[^A-Za-z]","",t)
    t=re.sub(r"\s*~+\s*"," ",t); t=re.sub(r"^(CHAPTER|BOOK|PART|STORY|LETTER|LESSON|APPENDIX)\b",lambda m:m[0].capitalize(),t); t=re.sub(rf"^({ROM})\.?--",r"\1. ",t)
    if L and sum(c.isupper() for c in L)/len(L)>.7:
        out=[]
        for i,w in enumerate(t.split(" ")):
            core=re.sub(r"[^A-Za-z]","",w)
            if re.fullmatch(ROM,core) and (i<2 or len(core)>1) and core not in("CIVIL",): out.append(w)
            elif re.fullmatch(r"([A-Z]\.)+",w): out.append(w)
            elif i and w.lower() in SMALL and not out[-1].endswith((".",":","—")): out.append(w.lower())
            else: out.append(re.sub(r"[A-Za-zÆŒÉæœé][A-Za-zÆŒÉæœé'’]*",lambda m:m[0] if i<2 and len(m[0])>1 and re.fullmatch(ROM,m[0]) and m.start()==0 else m[0][0].upper()+m[0][1:].lower(),w))
        t=" ".join(out)
    return t.rstrip(".").strip() or t
def width(lines):
    n=sorted(len(l.rstrip()) for l in lines if l.strip())
    return n[int(len(n)*.96)] if n else 70
def block(p,W):
    """One blank-line-separated block as [kind, text]."""
    ls=[l.rstrip() for l in p.split("\n") if l.strip()]
    if not ls: return None
    if all(re.fullmatch(r"[\s\-_=*•·.]+",l) for l in ls): return ["p","* * *"]
    if len(ls)==1: return ["p",ls[0].strip()]
    tab=sum(1 for l in ls if re.search(r"\S( {3,}|\t|\s\|\s)\S",l) or re.match(r"\s*[|+]",l))
    if tab>=2 and tab>=len(ls)*.4: 
        ind=min(len(l)-len(l.lstrip()) for l in ls); return ["m","\n".join(l[ind:] for l in ls)]
    caps=sum(1 for l in ls if re.match(r"\W*[A-Z]",l))/len(ls)
    if len(ls)>=3 and caps>=.75 and W<=130 and max(map(len,ls))<W+12: # verse: every line opens with a capital
        ind=min(len(l)-len(l.lstrip()) for l in ls); return ["v","\n".join(l[ind:] for l in ls)]
    if 58<=W<=130:
        ind0=min(len(l)-len(l.lstrip()) for l in ls)
        full=sum(1 for a,b in zip(ls,ls[1:]) if len(a)+1+len(b.split()[0])>=W-9)
        if full>=.75*(len(ls)-1): return ["p"," ".join(l.strip() for l in ls)]
        # an indented, narrower block of prose (a quotation)
        w2=max(map(len,ls)); lower=sum(1 for l in ls[1:] if l.strip()[0].islower())
        if len(ls)>3 and w2>W*.75 and lower>=.6*(len(ls)-1) and sum(1 for a,b in zip(ls,ls[1:]) if len(a)+1+len(b.split()[0])>=w2-7)>=.75*(len(ls)-1): return ["p"," ".join(l.strip() for l in ls)]
        if len(ls)==2 and len(ls[0])-ind0+1+len(ls[1].split()[0])>=W-14 and len(ls[0])-len(ls[0].lstrip())==ind0: return ["p"," ".join(l.strip() for l in ls)]
        if len(ls)==2 and len(ls[0])>=W*.72 and ls[1].strip()[0].islower(): return ["p"," ".join(l.strip() for l in ls)]
    elif W>130 and statistics.mean(map(len,ls))>110: return ["l","\n".join(l.strip() for l in ls)]
    ind=min(len(l)-len(l.lstrip()) for l in ls)
    return ["v","\n".join(l[ind:] for l in ls)]
CAPS={"Haaren Famous Men of the Middle Ages","Baldwin Old Greek Stories","Baldwin Four Great Americans","Arnold Stories of Ancient Peoples","Proctor Stories of Starland","Petrie Egyptian Tales First Series","Comstock Handbook of Nature Study","Brown The Book of Saints and Friendly Beasts","Peabody Old Greek Folk Stories Told Anew","Kingsley The Heroes","Hall Viking Tales","Hillyer A Child's History of the World","Ptahhotep The Instruction of Ptahhotep Gunn","Pumphrey Stories of the Pilgrims","Warren King Arthur and His Knights","Baldwin Fifty Famous Stories Retold","Milne Now We Are Six","Stevenson A Child's Garden of Verses","Aesop The Aesop for Children","Plutarch Lives Dryden and Clough","Morris Heroes of Progress in America","Warner The Box Car Children"}
def nt(body):
    parts=[]; 
    for m in re.finditer(r"^Book \d+ (.+)\n((?:.*\n?)*?)(?=^Book \d+ |\Z)",body,re.M):
        bl=[]; ch=None
        for v in re.finditer(r"^(\d{3}):(\d{3}) ((?:.*\n?)*?)(?=^\d{3}:\d{3} |\Z)",m[2],re.M):
            if v[1]!=ch: ch=v[1]; bl.append(["h","Chapter %d"%int(ch)]); bl.append(["l",""])
            bl[-1][1]+=("\n" if bl[-1][1] else "")+"%d %s"%(int(v[2]),re.sub(r"\s+"," ",v[3]).strip())
        parts.append({"title":m[1].strip(),"blocks":bl})
    return parts
BACK=r"(PREFACE|FOREWORD|INTRODUCTION|INTRODUCTORY NOTE|APPENDIX|INDEX|GLOSSARY|CONCLUSION|EPILOGUE|PRONOUNCING INDEX|NOTES|BIBLIOGRAPHY|VOCABULARY|DICTIONARY)\b"
NUM=re.compile(rf"^_?((CHAPTER|PART|STORY|LESSON|LETTER|APPENDIX|BOOK) [\w]+|{ROM}|\d+)\.?_?$",re.I)
# How each irregular book is divided: start = (heading the text proper opens with, which occurrence);
# at = the headings that open a chapter; group = the headings that gather chapters; tc = headings set in title case.
CFG={
"Aesop Fables Jacobs":dict(start=("PREFACE",1),tc=1,at=r"(PREFACE|A SHORT HISTORY)",fables=r"^The Cock and the Pearl$"),
"Aesop Fables Townsend":dict(start=("PREFACE",1),tc=1,at=r"(PREFACE|LIFE OF|FOOTNOTES|INDEX)",fables=r"^AESOP’S FABLES$"),
"Aesop The Aesop for Children":dict(start=("THE WOLF AND THE KID",2)),
"Apostolic Fathers Roberts and Donaldson":dict(start=(r"THE FIRST EPISTLE OF CLEMENT\.?$",1),at=r"(THE (FIRST|SECOND) EPISTLE|THE EPISTLE|THE MARTYRDOM|THE SPURIOUS|THE PASTOR|THE EPISTLES|BOOK (FIRST|SECOND|THIRD)|INDEX OF)"),
"Arnold Stories of Ancient Peoples":dict(group=r"(THE EGYPTIANS|THE DWELLERS IN.*|THE HITTITES|THE PH.*IANS|THE HEBREWS|THE MEDES AND PERSIANS|THE HINDUS|THE CHINESE)$"),
"Baker Stories of Old Greece and Rome":dict(start=("INTRODUCTION|CHAPTER I$",-1)),
"Baldwin Fifty Famous Stories Retold":dict(start=("KING ALFRED AND THE CAKES",2)),
"Baldwin Four Great Americans":dict(start=("THE STORY OF GEORGE WASHINGTON",2),group=r"THE STORY OF [A-Z]+ [A-Z]+\.?$",at=rf"{ROM}\.--"),
"Baldwin Old Greek Stories":dict(start=("PREFACE",1),at=r"(?!CONTENTS)"),
"Brenton The Septuagint":dict(start=("GENESIS",1),at=r"(?!Chapter)"),
"Brown The Book of Saints and Friendly Beasts":dict(start=("SAINT BRIDGET & THE KING'S WOLF|SAINT BRIDGET.*",2)),
"Burgess The Burgess Animal Book for Children":dict(start=("CHAPTER I ",1),at=r"CHAPTER"),
"Burgess The Burgess Bird Book for Children":dict(start=(r"CHAPTER I\b|I ",-1),at=rf"(CHAPTER|{ROM} )"),
"Caesar The War in Gaul McDevitte":dict(start=("INTRODUCTION",1),group=r"(THE WAR IN GAUL|THE CIVIL WAR)$",at=r"(INTRODUCTION|BIBLIOGRAPHY|BOOK|INDEX)"),
"Church Stories from Livy":dict(start=("PREFACE",1)),
"Colum The Childrens Homer":dict(start=("PART I$",2),group=r"PART",at=rf"{ROM}$"),
"Comstock Handbook of Nature Study":dict(start=(r"PART I\b(?!.*[a-z])",-1),group=r"PART [IVX]+\b",at="COMSTOCK"),
"Fabre The Story-Book of Science":dict(start=("CHAPTER I",1)),
"Gannett My Father's Dragon":dict(start=("_?Chapter One",1)),
"Guerber The Story of the Greeks":dict(start=(r"I\. ",1)),
"Haaren Famous Men of the Middle Ages":dict(start=("INTRODUCTION",2)),
"Hall Viking Tales":dict(start=("PART I$",-1),tc=1,group=r"PART",at=r"(?!FOOTNOTES|\(?Page|[\"'‘“])"),
"Hammurabi The Oldest Code of Laws Johns":dict(start=("INTRODUCTION",1),at=r"(INTRODUCTION|THE TEXT|INDEX)"),
"Hillyer A Child's History of the World":dict(start=("INTRODUCTION",1),tc=1,at=r"(\d+$|INTRODUCTION|PRONOUNCING)"),
"Homer The Odyssey Butcher and Lang":dict(start=("PREFACE",2)),"Homer The Iliad Lang Leaf and Myers":dict(start=(r"BOOK I\.",1)),
"Josephus Antiquities of the Jews Whiston":dict(start=("PREFACE.1",1),group=r"BOOK",at=r"(PREFACE|CHAPTER)"),
"Josephus The Wars of the Jews Whiston":dict(start=("PREFACE",2),group=r"BOOK",at=r"(PREFACE|CHAPTER)"),
"Kingsley The Heroes":dict(group=r"STORY",at=r"(PREFACE|PART)"),
"Livy The History of Rome Books 1 to 8 Spillan":dict(start=("BOOK I",1),at=r"BOOK"),
"Marshall This Country of Ours":dict(start=("Part I ",2),group=r"PART",at="CHAPTER"),
"Martindale First Lessons in Natural Philosophy for Beginners":dict(start=("PREFACE",1),at=r"(PREFACE|CHAPTER)"),
"Milne Now We Are Six":dict(start=("INTRODUCTION",1)),
"Peabody Old Greek Folk Stories Told Anew":dict(start=("THE WOOD-FOLK",-1)),
"Burns The Story of Great Inventions":dict(start=("INTRODUCTORY",-1)),
"Petrie Egyptian Tales First Series":dict(start=("INTRODUCTION",2),at=r"(INTRODUCTION|TALES OF THE|THE PEASANT|THE SHIPWRECKED|THE ADVENTURES)"),
"Petrie Egyptian Tales Second Series":dict(start=("PREFACE",1),at=r"(PREFACE|THE TAKING|THE DOOMED|ANPU|SETNA|INDEX)"),
"Plutarch Lives Dryden and Clough":dict(start=("THESEUS",1)),
"Proctor Stories of Starland":dict(start=("THE STORY OF GIANT SUN",-1),at=r"(THE STORY OF GIANT|STORY)"),
"Ptahhotep The Instruction of Ptahhotep Gunn":dict(start=("INTRODUCTION$",2),at=r"(INTRODUCTION|THE INSTRUCTION OF|APPENDIX|AN EXPLANATION|BIBLIOGRAPHY|THE WISDOM OF THE EAST SERIES)"),
"Stevenson A Child's Garden of Verses":dict(start=("BED IN SUMMER",-1),group=r"(THE CHILD ALONE|GARDEN DAYS|ENVOYS)$"),
"Tacitus Annals Germany and Agricola Gordon":dict(start=("INTRODUCTION",1),at=r"(INTRODUCTION|BOOK|A TREATISE|THE LIFE OF AGRICOLA)"),
"Warner The Box Car Children":dict(start=("THE FLIGHT",2),at=r"(?!JAMES HENRY|HENRY JAMES)"),
"Warren King Arthur and His Knights":dict(start=("HOW ARTHUR BECAME KING",2)),
"Washburne Common Science":dict(start=("CHAPTER ONE",1),at=r"(CHAPTER|APPENDIX|INDEX)"),
"Wells Treat and Sargent Through a Microscope":dict(start=("PART I",1),group=r"PART",at=rf"{ROM}\b"),
"Morris Heroes of Progress in America":dict(),"Pumphrey Stories of the Pilgrims":dict(),
"Scudder In the Laboratory with Agassiz":dict(whole=1),"Lindsay In Praise of Johnny Appleseed":dict(whole=1),
}
def tc_head(p):
    t=p.strip()
    return "\n" not in t and 2<len(t)<=64 and (t[0].isupper() or t[0] in "‘“\"") and not re.search(r"[.,;:?”\"]$",t) and not t.startswith("[") and len(t.split())<=11 and not re.search(r"  ",t)
def split(name,body):
    if name.startswith("World English"): return nt(body)
    ps=[p for p in re.split(r"\n[ \t]*\n+",body.strip("\n")) if p.strip()]
    W=width(body.split("\n")); c=CFG.get(name,{})
    if len(body)<9500 or c.get("whole"): # poems, hymns and short pieces are one part
        return [{"title":"","blocks":[b for b in (block(p,W) for p in ps) if b]}]
    F=[flat(p) for p in ps]
    H=[is_head(p) or bool(c.get("tc") and tc_head(p)) or (name.startswith("Hillyer") and bool(re.fullmatch(r"\d+",f))) for p,f in zip(ps,F)]
    key=sum(1 for h,t in zip(H,F) if h and re.match(r"(CHAPTER|BOOK)\b",t,re.I)); rom=sum(1 for h,t in zip(H,F) if h and re.match(rf"{ROM}(\. ?| )\S",t))
    at=c.get("at"); group=c.get("group")
    if at=="COMSTOCK": at=None
    if not at: at=rf"(CHAPTER|BOOK|{BACK})" if key>=4 else rf"({ROM}\b|{BACK})" if rom>=20 and name not in CAPS else rf"(?!({ROM}\.?|{ROM}[.,].*|REMARKS|FOOTNOTES:?|INFERENCE EXERCISE|CONTENTS)$|LESSON)"
    start=0
    if "start" in c:
        rx,n=c["start"]; hits=[i for i,t in enumerate(F) if H[i] and re.match(rf"({rx})",t,re.I)]
        if not hits: print("NO START",name,rx,[t[:40] for h,t in zip(H,F) if h][:16]); hits=[0]
        start=hits[n-1 if n>0 else n] if len(hits)>=abs(n) else hits[-1]
        if group: # a group heading just above the first chapter belongs to it
            while start and H[start-1] and re.match(group,F[start-1],re.I): start-=1
    front=[b for b in (block(p,W) for p in ps[:start]) if b]
    parts=[{"title":"Title page and contents","blocks":front}] if front else []
    grp=None; i=start; fresh=None; lesson=False; fab=False
    while i<len(ps):
        t=F[i]; nxt=i+1<len(ps) and H[i+1]
        if name.startswith("Aesop Fables") and re.match(c["fables"],t): fab=True; grp="The fables"; 
        if not H[i]:
            b=block(ps[i],W)
            if b:
                if not parts: parts.append({"title":"Title page and contents","blocks":[]})
                parts[-1]["blocks"].append(b)
            i+=1; fresh=None; lesson=False; continue
        if group and re.match(group,t,re.I):
            grp=nice(ps[i]); k=i+1
            if NUM.match(t) and nxt and not re.match(group,F[k],re.I) and not re.match(at,F[k],re.I): grp+=": "+nice(ps[k]); k+=1
            elif NUM.match(t) and nxt and c.get("tc"): pass
            elif NUM.match(t) and k+1<len(ps) and H[k] and H[k+1]: grp+=": "+nice(ps[k]); k+=1
            i=k; fresh=None
            m=re.match(r"(Book [IVXLC]+)\. .+",grp)
            if m: parts.append({"title":m[1],"blocks":[["h",grp]]}); grp=m[1]; continue
            if i<len(ps) and not H[i]: parts.append({"title":grp,"blocks":[]})
            continue
        hit=re.match(at,t,re.I) if (c.get("at") and c["at"]!="COMSTOCK") or key>=4 else re.match(at,t)
        if fab and tc_head(ps[i]): hit=True
        if re.match(r"LESSON\b",t) : lesson=True
        if hit and not lesson and not(fresh and parts[-1]["title"] and not c.get("at") and key<4 and not NUM.match(F[i-1])):
            p={"title":nice(ps[i]),"blocks":[]}
            if grp and p["title"]!=grp: p["group"]=grp
            if NUM.match(t) and nxt and not re.match(at if c.get("at") else r"\0",F[i+1],re.I) and not re.match(rf"({ROM}|\d+)\.?$|CHAPTER|{ROM}\.",F[i+1]):
                p["title"]+=(". " if t.isdigit() else ": ")+nice(ps[i+1]); i+=1
            parts.append(p); fresh=True
        else:
            if not parts: parts.append({"title":"Title page and contents","blocks":[]})
            parts[-1]["blocks"].append(["h",nice(ps[i])])
        i+=1
    # a heading with nothing under it joins the next part
    out=[]; carry=[]
    for p in parts:
        txt=[b for b in p["blocks"] if b[0]!="h"]
        if not txt or (sum(len(b[1]) for b in txt)<130 and not any(b[0]=="v" for b in txt)):
            if p is parts[-1] and out: out[-1]["blocks"]+=[["h",p["title"]]]+p["blocks"]; continue
            if p is not parts[-1]: carry+=([] if any(b[0]=="h" and b[1].startswith(p["title"]+".") for b in p["blocks"]) else [["h",p["title"]]])+p["blocks"]; continue
        if carry: p["blocks"]=carry+p["blocks"]; carry=[]
        out.append(p)
    if name.startswith("Brenton"): # one verse to a line
        for p in out:
            for b in p["blocks"]:
                if b[0] in "vp": b[0]="l"
    return out
GROUPS=[ # shelf, filename starts
("Scripture and the early Church",["Brenton","World English","Apostolic","Augustine","Pliny"]),
("The ancient writers",["Caesar","Cicero","Herodotus","Homer","Josephus","Livy","Plutarch","Tacitus","Hammurabi","Ptahhotep","Petrie"]),
("Stories and fables",["Aesop","Baker","Baldwin Fifty","Baldwin Old","Brown","Church","Colum","Fisher","Gannett","Hall ","Kingsley","Peabody","Warner The Box","Warren","Williams The Little"]),
("History and biography",["Arnold Stories","Baldwin Four","Guerber","Haaren","Hillyer","Lee","Marshall","Morris","Pumphrey","Williamson"]),
("Nature and science",["Burgess","Burns","Comstock","Fabre","Martindale","Proctor","Scudder","Washburne","Wells"]),
("Speeches and documents",["Armstrong","Kennedy","Lincoln","Nixon","Reagan","Roosevelt","United States"]),
("Hymns and carols",["Alexander","Ambrose","Anonymous Away","Arnold Canticle","Babcock","Clement","Cosin","Crosby","Draper","Heber","Hedge","Hull","Keble","Ken ","Kethe","Lyra","Moultrie","Neale","Newton","Paul","Prudentius","Scriven","Spafford","Traditional The Holly","Walworth","Warner Jesus","Watts","Wesley","Whiting","Williams Guide"]),
("Poems and songs",[""])]
TITLES={
"Pliny and Trajan Letters on the Christians":("Pliny and Trajan: Letters on the Christians","Pliny the Younger to the Emperor Trajan, and Trajan's reply (Letters, Book X, letters 96 and 97 in the usual numbering; 97 and 98 in this edition)"),
"Petrie Egyptian Tales First Series":("Egyptian Tales, First Series",None),"Petrie Egyptian Tales Second Series":("Egyptian Tales, Second Series",None),
"Herodotus The History Volume 1 Macaulay":("The History of Herodotus, Volume I (Books I–IV)",None),"Herodotus The History Volume 2 Macaulay":("The History of Herodotus, Volume II (Books V–IX)",None),
"Brenton The Septuagint":("The Septuagint: The Old Testament","translated by Sir Lancelot Charles Lee Brenton (1844)"),
"Williams The Little Red Hen":("The Little Red Hen","an old English folk tale retold by Florence White Williams (Akron: Saalfield, 1918)"),
"Williamson The Life of Gen Robert E Lee for Children":("The Life of Gen. Robert E. Lee, for Children","in Easy Words, by Mary L. Williamson (Richmond, Va.: B. F. Johnson Publishing Co., 1895)."),
"Wells Treat and Sargent Through a Microscope":("Through a Microscope",None),
"Kennedy Address at Rice University Excerpt":("Address at Rice University (excerpt)",None),"Roosevelt Address to Congress December 8 1941 Opening":("Address to Congress, December 8, 1941 (opening)",None),
"Roosevelt The First Inaugural Address Excerpt":("First Inaugural Address (excerpt)",None),"Reagan Remarks at the Brandenburg Gate Excerpt":("Remarks at the Brandenburg Gate (excerpt)",None),
"Nixon The Resignation Address Excerpt":("The Resignation Address (excerpt)",None),"Lincoln The Second Inaugural Address Closing":("The Second Inaugural Address (closing sentence)",None),
"United States The Declaration of Independence We Hold These Truths":("The Declaration of Independence: “We hold these truths”","(1776), the opening of the second paragraph"),
"United States The Preamble to the Constitution":("The Preamble to the Constitution of the United States","(1787)"),
"Horatius":("Horatius",None)}
FIND={ # how the manuals name a text, where it isn't by its full title
"Augustine Confessions Pusey":r"Confessions","Pliny and Trajan Letters on the Christians":r"Pliny.{0,60}Trajan|Trajan.{0,60}Pliny",
"Caesar The War in Gaul McDevitte":r"War in Gaul|Gallic War|McDevitte","Herodotus The History Volume 1 Macaulay":r"Macaulays? Herodotus|Herodotus.{0,60}Macaulay","Herodotus The History Volume 2 Macaulay":r"Macaulays? Herodotus|Herodotus.{0,60}Macaulay",
"Livy The History of Rome Books 1 to 8 Spillan":r"Spillan","Homer The Iliad Lang Leaf and Myers":r"Lang, Leaf|\bIliad\b.{0,80}(Lang|translation)","Homer The Odyssey Butcher and Lang":r"Butcher and Lang",
"Ptahhotep The Instruction of Ptahhotep Gunn":r"Ptah-?hotep","Hammurabi The Oldest Code of Laws Johns":r"Hammurabi","Tacitus Annals Germany and Agricola Gordon":r"Agricola|Tacitus",
"Cicero On Friendship and On Old Age Shuckburgh":r"On Old Age|Shuckburgh","Josephus The Wars of the Jews Whiston":r"Wars of the Jews","Josephus Antiquities of the Jews Whiston":r"Antiquities",
"Plutarch Lives Dryden and Clough":r"Plutarch.{0,80}(Aristides|Dryden|Clough|Life of)|(Aristides|Dryden|Clough).{0,80}Plutarch","Petrie Egyptian Tales First Series":r"Petrie","Petrie Egyptian Tales Second Series":r"Petrie",
"Aesop Fables Townsend":r"Townsend","Aesop Fables Jacobs":r"Jacobs","Aesop The Aesop for Children":r"Aesop for Children","Warner The Box Car Children":r"Box-?\s?[Cc]ar Children","Kingsley The Heroes":r"Kingsley",
"Baldwin Old Greek Stories":r"Old Greek Stories","Baldwin Four Great Americans":r"Four Great Americans","Pumphrey Stories of the Pilgrims":r"Pumphrey|Pilgrim Stories|Stories of the Pilgrims","Comstock Handbook of Nature Study":r"Comstock","Lee A School History of the United States":r"School History",
"Wells Treat and Sargent Through a Microscope":r"Through a Microscope","Macaulay Horatius Excerpt":r"Horatius.{0,120}(Macaulay|by heart|stanza)|Macaulay.{0,80}Horatius","Kipling If":r"Kipling.{0,60}\bIf\b|\bIf\b.{0,60}Kipling","De la Mare Silver":r"Silver.{0,60}de la Mare|de la Mare.{0,60}Silver",
"Kennedy Address at Rice University Excerpt":r"Rice University|choose to go to the [Mm]oon","Roosevelt Address to Congress December 8 1941 Opening":r"date which will live in infamy","Roosevelt The First Inaugural Address Excerpt":r"fear itself","Reagan Remarks at the Brandenburg Gate Excerpt":r"Brandenburg Gate","Nixon The Resignation Address Excerpt":r"resign the Presidency|resign the [Oo]ffice","Lincoln The Second Inaugural Address Closing":r"malice toward none","United States The Preamble to the Constitution":r"We the People","United States The Declaration of Independence We Hold These Truths":r"hold these truths","Armstrong The First Words on the Moon":r"one small step",
"Mother Goose Thirty Days Hath September":r"Thirty [Dd]ays [Hh]ath","Shakespeare Hark Hark the Lark":r"Hark,? [Hh]ark","Child The New England Boy's Song About Thanksgiving Day":r"Over the River","Lindsay In Praise of Johnny Appleseed":r"In Praise of Johnny Appleseed","Walworth Holy God We Praise Thy Name":r"Holy God,? We Praise","Cosin Come Holy Ghost Our Souls Inspire":r"Come,? Holy Ghost","Ken Glory to Thee My God This Night":r"Glory to Thee,? [Mm]y God|Talliss? Canon","Whiting Eternal Father Strong to Save":r"Eternal Father","Heber Holy Holy Holy":r"Holy,? Holy,? Holy.{0,60}(Heber|hymn)|(Heber|hymn).{0,60}Holy,? Holy,? Holy","Wesley Love Divine All Loves Excelling":r"Love Divine","Neale O Come O Come Emmanuel":r"O Come,? O Come","Watts O God Our Help in Ages Past":r"O God,? [Oo]ur [Hh]elp","Kethe All People That on Earth Do Dwell":r"All People [Tt]hat on Earth","Field Wynken Blynken and Nod":r"Wynken","Longfellow Paul Revere's Ride":r"Paul Reveres Ride","Longfellow The Village Blacksmith":r"Village Blacksmith",
"Milne Now We Are Six":r"Now We Are Six"}
TWO=["De la Mare","Mother Goose","United States","World English Bible","Paul the Deacon","Lyra Davidica","Apostolic Fathers"]
def source(s):
    """The source line, without Project Gutenberg's name (their trademark; the text itself is free)."""
    s=re.sub(r"\s+"," ",s).strip()
    s=re.sub(r"From the Project Gutenberg text \(#\d+\) of the ","From a transcription of the ",s)
    s=re.sub(r"The whole of the Lives, from the Project Gutenberg text \(#\d+\)","The whole of the Lives, from a public-domain transcription",s)
    s=re.sub(r"From the Project Gutenberg text \(#\d+\)(, (fetched|downloaded)[^.]*)?","From a public-domain transcription",s)
    s=re.sub(r"Project Gutenberg #\d+(; )?",lambda m:m[1] or "",s).replace(",\" .",".\"").replace("\" .","\"")
    s=re.sub(r",? ?Italics marked with underscores\.?","",s)
    s=re.sub(r'," (?=")',',\" ',s); s=re.sub(r'Desert,"\s*\.?$','Desert."',s)
    s=s.replace('," ; "tire"','." "Tire"')
    return re.sub(r"\s+"," ",s).strip()
def header(name,t):
    i=re.search(r"\n[ \t]*\n",t); head,body=t[:i.start()],t[i.end():]
    ls=head.split("\n")
    if name.startswith("World English"):
        a,body=t.split("\n\n\n",1); return "World English Bible: The New Testament","","The World English Bible is in the public domain. Its classic text, as published in 2005, before the later revision. Notes in braces { } are the translators' own footnotes.",body
    return None
if __name__=="__main__":
    SRC,OUT=sys.argv[1],os.path.join(sys.argv[2],"texts"); os.makedirs(OUT,exist_ok=True)
    courses=[]
    for g in (1,2,3,4,5):
        d=os.path.join(sys.argv[2],"grade-%d"%g)
        if not os.path.isdir(d): continue
        for e in json.load(open(d+"/index.json",encoding="utf-8")): courses.append((g,e["id"],re.sub(r"[“”\"*_’']","",open(os.path.join(d,e["file"]),encoding="utf-8").read())))
    idx=[]; report=[]
    for f in sorted(glob.glob(os.path.join(glob.escape(SRC),"*.txt"))):
        name=os.path.basename(f)[:-4]; t=open(f,encoding="utf-8").read().replace("\r","").replace("﻿","")
        if name.startswith("World English"): title,by,src,body=header(name,t)
        else:
            i=re.search(r"\n[ \t]*\n",t); ls=t[:i.start()].split("\n"); body=t[i.end():]
            if ls[0].isupper(): # speeches: a title line in capitals, then who and where
                title=None; by=ls[1].strip() if len(ls)>1 else ""; src=" ".join(ls[2:])
            else:
                m=re.match(r"(.+?)(?:\.$|,? \((?=about |\d|in Welsh)|, (?=(?:by|done into|translated|with|from|words|for Children, in|volume|edited|traditional|Translated|literally|selected|the (?:song|opening))\b)|(?= \((?:\"|the Cuckoo|Phos|first|1|What|Dutch|Thomas|Psalm|from|Luther|Faith|The Landlord))|$)(.*)$",ls[0])
                title,by=m[1].strip(),m[2].strip(" ,"); src=" ".join(ls[1:])
            if not src: # source lines set off by a blank line
                def take(b): j=re.search(r"\n[ \t]*\n",b); return b[:j.start()].strip(),b[j.end():].lstrip("\n")
                src,body=take(body)
                if src.startswith("By "):
                    by=src; src,body=take(body)
                    while re.match(r"(Delivered|Text from|From |Richmond|This file)",body) : more,body=take(body); src+=" "+more
        author=next((a for a in TWO if name.startswith(a)),name.split(" ")[0]); rest=name[len(author):].strip()
        if not title: title=rest
        if name in TITLES: title,by=TITLES[name][0],TITLES[name][1] if TITLES[name][1] is not None else by
        by=by.strip()
        shelf=next(s for s,pre in GROUPS if any(name.startswith(p) for p in pre))
        parts=split(name,body)
        key=re.sub(r"[“”\"*_’',]","",title); short=re.sub(r"^(The|A) ","",key); uses={}
        alt={"Brenton The Septuagint":"Brenton|Septuagint","World English Bible New Testament":"World English Bible"}.get(name)
        sur={"United States":"","Traditional":"","Anonymous":"","Lyra Davidica":""}.get(author,author)
        for g,c,txt in courses:
            if name in FIND:
                if re.search(FIND[name],txt): uses.setdefault(g,[]).append(c)
                continue
            if alt: hit=re.search(alt,txt)
            elif re.search(re.escape(rest.replace("'","")),txt) and len(rest.split())>2: hit=True
            else: hit=any(not sur or sur in txt[max(0,m.start()-160):m.end()+160] for m in re.finditer(r"\b"+re.escape(short)+r"\b",txt))
            if hit: uses.setdefault(g,[]).append(c)
        s=slug(name)
        json.dump({"parts":parts},open(os.path.join(OUT,s+".json"),"w",encoding="utf-8"),ensure_ascii=False,separators=(",",":"))
        idx.append({"slug":s,"title":title,"by":by,"author":author,"shelf":shelf,"source":source(src),"words":len(body.split()),"parts":[{k:p[k] for k in("title","group") if k in p} for p in parts],"uses":[{"grade":g,"courses":c} for g,c in uses.items()]})
        # no word lost
        W=lambda x:re.findall(r"[\w]+",x.lower().replace("_"," "))
        a=W(re.sub(r"^\d{3}:\d{3} |^Book \d+ ","",body,flags=re.M) if name.startswith("World") else body); b=W(" ".join([ (p.get("group","")+" "+p.get("title","")+" "+" ".join(x[1] for x in p["blocks"])) for p in parts]))
        from collections import Counter
        lost=Counter(a)-Counter(b)
        report.append((name,len(t),len(parts),sum(lost.values()),list(lost.items())[:4]))
    order=[g[0] for g in GROUPS]; idx.sort(key=lambda e:(order.index(e["shelf"]),re.sub(r"^(The|A|An) ","",e["title"])))
    json.dump(idx,open(os.path.join(OUT,"index.json"),"w",encoding="utf-8"),ensure_ascii=False,indent=1)
    for r in report:
        if r[3] or r[2]>1: print(*r)
