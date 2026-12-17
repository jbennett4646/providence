"""Convert the Word manuals of a grade into the site's course JSON. Usage: MANUALS=<folder of Grade folders> build.py <grade> <outdir>"""
import sys,glob,re,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from docx import read
R=os.path.join(os.environ.get("MANUALS","."),"")  # the folder holding "Grade 1", "Grade 2", …
LOG=[]; LATIN=False
COURSES=[ # folder, id, dash
 ("00_Phonics","phonics","Phonics & Reading"),("01_Literature","literature","Literature & Read-Alouds"),
 ("02_Grammar","grammar","Grammar & Composition"),("03_Spelling","spelling",None),("04_Penmanship","penmanship","Penmanship"),
 ("05_Arithmetic","arithmetic","Arithmetic"),("06_History","history","History & Geography"),("08_Science","science","Science"),
 ("09_Latin","latin",None),("10_Bible","bible","Bible & Christian Studies"),("11_Memory_Work","memory","Memory Work & Recitation"),
 ("12_Fine_Arts","finearts","Fine Arts (Music & Art)"),("13_PE","pe","Physical Education"),("14_Virtue","virtue","Virtue Formation"),
 ("15_Workshop","workshop","Workshop"),("16_Hearth","hearth","Hearth")]

def clean(t):
    t=re.sub(r"^> ","",t); t=re.sub(r"[*`]+","",t)
    t=t.replace(" (book_register.md)","").replace(", staged in the Texts/ folder with Term 1","").replace(", staged in Texts/ with its term manual and printed in the manual",", and printed in the manual")
    t=re.sub(r"Providence Academy","Providence Home Academy",t)
    return re.sub(r"[ \t]+"," ",t).strip()
def is_grid(rows):
    """A numbered-list grid (math manuals): number, text, number, text… filled down the columns."""
    if len(rows[0])%2: return False
    n=0
    for r in rows:
        for c in range(0,len(r),2):
            if r[c]=="" and r[c+1]=="": continue
            if not re.fullmatch(r"\d+(–\d+)?",r[c]): return False
            n+=1
    return n>0 and rows[0][0] not in("",)
def grid_items(rows):
    it=[(r[c],clean(r[c+1])) for c in range(0,len(rows[0]),2) for r in rows if r[c]]
    return [f"{a}. {b}" for a,b in it]
NUM=re.compile(r"^\d+(–\d+)?\. ")
def blocks_of(bs):
    """Docx blocks to site blocks, gathering answer keys."""
    out=[];i=0
    while i<len(bs):
        b=bs[i];k=b["k"]
        if k=="pre": out.append({"kind":"pre","text":re.sub("Providence Academy","Providence Home Academy",b["t"])}); i+=1; continue
        if k=="table":
            rows=b["rows"]
            if not b["head"] and is_grid(rows):
                items=grid_items(rows)
                if b["shade"]: out.append({"kind":"answers","text":" · ".join(items)})
                elif sum(map(len,items))/len(items)<=24: out.append({"kind":"p","text":" · ".join(items)})
                else: out+= [{"kind":"p","text":x} for x in items]
            else:
                rows=[[clean(c) for c in r] for r in rows]
                out.append({"kind":"table","head":rows[0],"rows":rows[1:]} if b["head"] else {"kind":"table","head":[],"rows":rows})
            i+=1; continue
        t=clean(b["t"])
        if k in("h2","h3"): out.append({"kind":"p","text":t}); i+=1; continue
        m=re.match(r"^(?:Answers?|Answer key)(?: key)?\s*(\([^)]*\))?\s*[:.]\s*(.*)$",t,re.S)
        if m:
            note=(m[1]+" ") if m[1] else ""
            if m[2]: out.append({"kind":"answers","text":note+m[2]}); i+=1; continue
            j=i+1; got=[]
            while j<len(bs):
                x=bs[j]
                if x["k"]=="table" and not x["head"] and x["shade"] and is_grid(x["rows"]): got+=grid_items(x["rows"])
                elif x["k"] in("p","li") and (NUM.match(x["t"]) or (t.startswith("Answer key") and not re.match(r"(Mastery|Scoring|Below|Standard)",x["t"]))): got.append(clean(x["t"]))
                else: break
                j+=1
            if got: out.append({"kind":"answers","text":note+re.sub(r"(Part \d+:) · ",r"\1 "," · ".join(got))}); i=j; continue
            LOG.append(("bare answers",t,bs[i+1]["t"][:60] if i+1<len(bs) and "t" in bs[i+1] else "table/none"))
        if t.startswith("Translation:") and LATIN: out.append({"kind":"answers","text":t}); i+=1; continue
        mm=re.match(r"^\[[ x]?\]\s*(.*)$",t,re.S)
        out.append({"kind":"check","text":mm[1]} if mm else {"kind":"p","text":t}); i+=1
    return out

def sections(bs,level="h2"):
    cur=None; out=[]
    for b in bs:
        if b["k"]==level: cur={"h":b["t"],"bs":[]}; out.append(cur)
        elif cur is None:
            cur={"h":None,"bs":[b]}; out.append(cur)
        else: cur["bs"].append(b)
    return out
def section(h,bs):
    parts=sections(bs,"h3"); s={"title":clean(h),"blocks":[],"subs":[]}
    for p in parts:
        if p["h"] is None: s["blocks"]=blocks_of(p["bs"])
        else: s["subs"].append({"title":clean(p["h"]),"blocks":blocks_of(p["bs"])})
    return s

# ---------------------------------------------------------------- tracks
LAB={"daily":"Daily core · %d a week","queue":"Weekly queue · %d a week","weekly":"Once a week"}
def tr(kind,items): return {"track":kind,"label":LAB[kind]%len(items) if kind!="weekly" else LAB[kind],"perWeek":len(items),"items":[dict(zip(("key","label","what","time"),i)) for i in items]}
def tracks(cid,g,plan):
    out=[]
    for b in plan:
        if b["k"]!="table" or not b["head"]: continue
        h=b["rows"][0]
        if h[-1]!="Time" or len(h)!=4 or h[0] not in("Day","#"): continue
        items=[tuple(clean(c) for c in r) for r in b["rows"][1:]]
        out.append(tr("daily" if h[0]=="Day" else "queue",items))
    if out: return out
    T={b["rows"][0][0]:b["rows"] for b in plan if b["k"]=="table" and b["head"]}
    if cid=="phonics":
        steps="; ".join(clean(re.sub(r"^\d\. ","",r[0])).lower() for r in T["Step"][1:])
        what=f"The daily lesson, in order: {steps}"
        return [tr("daily",[(str(i),"Lesson" if i<5 else "Review and weekly check",what if i<5 else "Review the week, then the weekly check","15–20 min" if g==1 else "20–25 min") for i in range(1,6)])]
    if cid=="spelling":
        r={x[0]:clean(x[1]) for x in T["Lesson"][1:]}; k=list(r)
        tm="5 min"
        return [tr("daily",[("1","Teach the rule",r[k[0]],tm)]+[(str(i),"Use the rule",r[k[1]],tm) for i in(2,3,4)]+[("5","Weekly check",r[k[2]],tm)])]
    if cid=="penmanship":
        p=[clean(x[1]) for x in T["Part"][1:]]; w="Letters: "+p[0]+" Copywork: "+p[1] if p[0].endswith(".") else "Letters: "+p[0]+". Copywork: "+p[1]
        return [tr("daily",[(str(i),"Letters and copywork" if i<5 else "Best copy",w if i<5 else "No new letter. The child copies the week's line once more as the best copy of the week, for the copywork folder","5–10 min") for i in range(1,6)])]
    if cid=="memory":
        st=" · ".join(clean(x[1]).rstrip(".") for x in T["Step"][1:])
        return [tr("daily",[(str(i),"Daily routine",st,"10 min" if g==1 else "10–15 min") for i in range(1,6)])]
    if cid=="pe":
        return [tr("queue",[(str(i),"Lesson","Warm-up, the week's skill, then a game, outdoors whenever possible","20–30 min" if g==1 else "25–30 min") for i in(1,2,3)])]
    if cid=="virtue":
        return [tr("weekly",[("","Virtue moment","A short story, verse or conversation about the term's virtue, and the habit chart.","about 5 min")])]
    raise SystemExit(f"no tracks for {cid}")
def order_rules(cid,plan):
    out=[];i=0
    while i<len(plan):
        b=plan[i]; t=clean(b.get("t",""))
        if b["k"] in("p","li") and (re.match(r"Order (within|matters)",t) or re.search(r"not weekdays|can go in any order",t)) :
            out.append(t)
            if t.endswith(":"):
                while plan[i+1]["k"]=="li": i+=1; out.append(clean(plan[i]["t"]))
        i+=1
    seen=[]; [seen.append(x) for x in out if x not in seen]
    return seen

# ---------------------------------------------------------------- weeks
DAYRE=re.compile(r"^(?:Day|Lesson)s? (\d)(?:\s*[–-]\s*(\d))?\b\s*(?:\(([^)]*)\))?\s*(.*)$",re.S)
INTRO_LEADS=re.compile(r"^(Tricky words|Watch|Common|Notes?\b|For the parent|Preview|Depends on|Capitals|Words|Passage \(|Passage:|Copywork|Letters\.)")
def week_items(c,w,bs):
    cid,g=c["id"],c["grade"]; T={t["track"]:t for t in c["tracks"]}
    items={}; order=[]; intro=[]; cur=None
    def item(track,key,label):
        k=(track,key)
        if k not in items: items[k]={"track":track,"key":key,"label":label,"bs":[]}; order.append(k)
        return items[k]
    def rl(track,key):
        if late: return late[int(key)-1][0]
        return next((i["label"] for i in T[track]["items"] if i["key"]==key),None)
    late=c.get("_late") if w>=19 else None   # Grade 2 Penmanship changes its routine at Term 4
    dt="daily" if "daily" in T else "queue"   # what "Lesson 1" / "Day 1" means
    valid=lambda tk,k: tk in T and any(i["key"]==k for i in T[tk]["items"])
    P=lambda t,**k: {"k":"p","t":t,"lead":"",**k}
    drill=None
    for b in bs:
        k=b["k"]
        if k=="table" and b["head"] and b["rows"][0][0] in("Day","Task","Lesson") and any(re.match(r"^([A-D]|\d)\b",x[0].strip()) for x in b["rows"][1:]):
            for r in b["rows"][1:]:
                m=re.match(r"^([A-D]|\d)(?:\s*·\s*(.+))?$",r[0].strip())
                rng=re.match(r"^(\d)\s*[–-]\s*(\d)(?:\s*·\s*(.+))?$",r[0].strip())
                paras=[P(x) for x in re.split(r"\n+"," — ".join(x for x in r[1:] if x)) if x.strip()]
                if m:
                    tk="queue" if m[1].isalpha() else dt
                    if valid(tk,m[1]):
                        it=item(tk,m[1],clean(m[2]) if m[2] else rl(tk,m[1])); it["bs"]+=paras
                        if drill and tk=="daily" and it["label"]!=drill: it["label"]+=" — "+drill
                        continue
                if rng and valid(dt,rng[1]):
                    for d in range(int(rng[1]),int(rng[2])+1): item(dt,str(d),clean(rng[3]) if rng[3] else rl(dt,str(d)))["bs"]+=[dict(x) for x in paras]
                    continue
                LOG.append(("row to intro",cid,w,r[0][:40])); intro.append(P(clean(r[0])+": "+" ".join(x["t"] for x in paras)))
            cur=None; continue
        if k=="h3":
            t=clean(b["t"]); m=re.match(r"^([A-D]) · (.+)$",t); d=DAYRE.match(t)
            if t in("Daily drill","Weekly queue","Drill"): cur=None; continue
            if t.startswith("Drill — "): drill=t[8:]; cur=None; continue
            if m and valid("queue",m[1]): cur=[item("queue",m[1],m[2])]; continue
            if d and valid(dt,d[1]):
                lab=re.sub(r"^[—:.\s]+","",d[4]).strip()
                cur=[item(dt,str(x),lab or rl(dt,str(x))) for x in range(int(d[1]),int(d[2] or d[1])+1)]; continue
            LOG.append(("h3 in week",cid,g,w,t)); cur=None; intro.append(b); continue
        if k in("p","li"):
            t=clean(b["t"]); lead=clean(b["lead"]) or (t if re.match(r"^\*[A-D]\. ",b["t"]) else "")
            m=re.match(r"^([A-D])(?:\.| ·) (.+)$",t,re.S)
            if m and re.match(r"^[A-D](\.| ·)",lead) and valid("queue",m[1]):
                rest=m[2]; mm=re.match(r"^([^:.(—]+?)\s*(?=[:.(—]|$)(.*)$",rest,re.S)
                lab,body=mm[1],mm[2]; body=re.sub(r"^\s*[:.—]\s*","",body).strip()
                pm=re.match(r"^\((.*)\)\s*[:.]?$",body,re.S)
                if pm and "(" not in pm[1]: body=pm[1][0].upper()+pm[1][1:]+":"
                it=item("queue",m[1],lab.strip()); cur=[it]
                if body: it["bs"].append(P(body,lead="x"))
                continue
            d=DAYRE.match(t)
            copyline=cid=="penmanship" and g==2 and re.match(r"^Lessons? \d(–\d)?: ",t)
            if copyline and intro and intro[-1].get("t","").strip("*")=="Copywork:": intro.pop()
            if d and (copyline or re.match(r"^(Day|Lesson)s? \d",lead)) and valid(dt,d[1]) and "also" not in d[4][:6]:
                rest=d[4]; lab=None
                if rest.startswith("—"):
                    mm=re.match(r"^—\s*(.+?)\s*(?:[:.](?=\s|$)|(?=\())(.*)$",rest,re.S)
                    if mm: lab,rest=mm[1],mm[2]
                body=re.sub(r"^\s*[:.,—]\s*","",rest).strip()
                if body.startswith("mental arithmetic"): body="M"+body[1:]
                pm=re.match(r"^\(([^()]*)\)\s*:$",body)
                if pm: body=pm[1][0].upper()+pm[1][1:]+":"
                note=d[3]
                if copyline: body="Copywork: "+body
                if note and note!="teach": body=f"({note}) {body}"
                keys=[str(x) for x in range(int(d[1]),int(d[2] or d[1])+1)]
                if cid=="penmanship" and g in(1,2) and lab and not re.search(r"Best copy|[Tt]erm check|[Yy]ear-end",lab): body=lab+(". " if body else "")+body; lab=None
                cur=[]
                for x in keys:
                    new=(dt,x) not in items; it=item(dt,x,lab or rl(dt,x))
                    if lab and not new and it["label"]==rl(dt,x): it["label"]=lab
                    if body: it["bs"].append(P(body,lead="x"))
                    cur.append(it)
                continue
            if cid=="spelling" and g in(1,2):
                if re.match(r"^(Weekly|Year|Term) check:|^Weekly check\b",t) and (dt,"5") not in items:
                    cur=[item(dt,"5","Weekly check")]; cur[0]["bs"].append(P(re.sub(r"^Weekly check:?\s*","",t),lead="x")); continue
                if re.match(r"^Sentences?\b",t) and (dt,"4") in items and cur!=[items[(dt,"4")]]: items[(dt,"4")]["bs"].append(b); continue
            if cid in("spelling","penmanship","phonics") and INTRO_LEADS.match(lead) and dt=="daily" and cid!="phonics": cur=None
        if cur is None: intro.append(b)
        else:
            for it in cur: it["bs"].append(b)
    res=[]
    for t in c["tracks"]:
        for ti in t["items"]:
            it=items.get((t["track"],ti["key"]))
            if it is None:
                if late: res.append({"track":"daily","key":ti["key"],"label":late[int(ti["key"])-1][0],"blocks":[{"kind":"p","text":late[int(ti["key"])-1][1]}],"answers":[]})
                elif t["track"]=="daily": res.append({"track":t["track"],"key":ti["key"],"label":ti["label"],"blocks":[],"answers":[],"fromRoutine":True})
                else: LOG.append(("GAP",cid,g,w,ti["key"]))
                continue
            bl=blocks_of(it["bs"]); ans=[x["text"] for x in bl if x["kind"]=="answers"]; bl=[x for x in bl if x["kind"]!="answers"]
            o={"track":it["track"],"key":it["key"],"label":it["label"],"blocks":bl,"answers":ans}
            if not bl and not ans: o["fromRoutine"]=True
            res.append(o)
    return blocks_of(intro),res

# ---------------------------------------------------------------- term checks
W={"Twelve":12}
def find_check(cid,g,T,secs):
    """(mastery, check) as stated in the manual."""
    ps=[(clean(s["h"] or ""),b,clean(b["t"])) for s in secs for b in s["bs"] if b["k"] in("p","li")]
    last=T==6
    def part(l,of,std): return {"label":l,"of":int(of),"std":int(std)}
    def chk(parts,below,fold): return {"parts":parts,"of":sum(p["of"] for p in parts),"std":sum(p["std"] for p in parts),"below":below,"fold":fold}
    if cid=="history" and g in(4,5):
        s=next(s for s in secs if re.search(r"score \(week",s["h"] or "")); tb=next(b for b in s["bs"] if b["k"]=="table")["rows"]
        parts=[part(clean(r[0]),r[1],r[2]) for r in tb[1:] if r[0]!="Total"]; tot=tb[-1]
        tx=[clean(b["t"]) for b in s["bs"] if b["k"]!="table"]
        below=next(t for t in tx if t.startswith("Below the standard:"))[len("Below the standard:"):].strip()
        ck=chk(parts,below,True); ck["std"]=int(tot[2].split()[0]); assert ck["of"]==int(tot[1]),(g,T)
        return f"Standard: {ck['std']} of {ck['of']}, with every part at its own standard. {tx[0]}",ck
    if cid=="grammar" and g in(4,5):
        h,b,t=next(x for x in ps if x[2].startswith("Mastery gate"))
        a=re.search(r"(\d+) of (\d+) in Part 1 and (\d+) of (\d+) in Part 2",t)
        i=re.search(r"(Below the gate, |A child below the gate )(.*?\.)(?= Record|$)",t)
        return t,chk([part("Part 1",a[2],a[1]),part("Part 2",a[4],a[3])],i[2],False)
    if cid=="grammar" and g==2:
        s=next(s for s in secs if re.search(r"check \(week",s["h"] or "")); tx=[clean(b["t"]) for b in s["bs"]]
        p1=next(i for i,t in enumerate(tx) if t.startswith("Part 1")); p2=next(i for i,t in enumerate(tx) if t.startswith("Part 2"))
        n={"both":2,"four":4,"five":5,"six":6,"seven":7,"eight":8}[re.search(r"(Both|All (\w+)) said correctly"," ".join(tx[p1:p2]))[0].replace("All ","").split()[0].lower()]; q=next(i for i,t in enumerate(tx) if i>p2 and t.startswith("Answers"))
        m=sum(1 for t in tx[p2+1:q] if NUM.match(t)); words=" ".join(tx); 
        passes=re.search(r"(Four|Five|Three) of (five|six|four)",words); std={"Three":3,"Four":4,"Five":5}[passes[1]]
        below=next(t for t in tx if t.startswith("Below the gate."))[16:]
        LOG.append(("G2 grammar",T,n,m,passes[0]))
        return f"Mastery gate: {n} of {n} definitions in Part 1 and {std} of {m} sentences in Part 2.",chk([part("Part 1: definitions",n,n),part("Part 2: sentences",m,std)],below,False)
    if cid=="arithmetic" and g in(1,2):
        s=next(s for s in secs if re.search(r"check \(week \d+, drill",s["h"] or "",re.I)); tx=[clean(b["t"]) for b in s["bs"] if b["k"]!="table"]
        f=next(t for t in tx if t.startswith("Facts")); i=next(t for t in tx if t.startswith("Ideas"))
        a=re.search(r"(\d+) of (\d+)",f); c=re.search(r"(\d+) of (\d+)",i); below=[t for t in tx if re.search(r"[Bb]elow (either|the|a) ",t)]
        LOG.append(("arith below",g,T,below))
        return f"Standard: {a[1]} of {a[2]} facts and {c[1]} of {c[2]} ideas.",chk([part("Facts",a[2],a[1]),part("Ideas",c[2],c[1])],below[0] if below else "",False)
    if cid=="arithmetic":
        h,b,t=next(x for x in ps if x[2].startswith("Scoring."))
        t=t[8:].strip()
        a=re.findall(r"(\d+) of (\d+)",t)
        LOG.append(("arith",g,T,a))
        if last and len(a)>1:
            return t,chk([part("Part 1",a[0][1],a[0][0]),part("Part 2: word problems",a[1][1],a[1][0])],"",False)
        return t,None
    if cid=="spelling" and g in(1,2):
        h,b,t=next(x for x in ps if re.search(r"\d+ of \d+ (words )?passes",x[2])); t=re.sub(r"^Lesson 4 — [^.]*\. ","",t); return t,None
    if cid=="spelling":
        st=[t for h,b,t in ps if re.match(r"^Standards?:",t) and ("ictation" in h or "check" in h)]
        LOG.append(("spell std",g,T,st))
        a=[re.search(r"(\d+) of (\d+)",t) for t in st]
        if g==5 and last: return " ".join(st),chk([part("Words",a[0][2],a[0][1]),part("Roots",a[1][2],a[1][1]),part("Taking words apart",a[2][2],a[2][1])],"",False)
        two=re.findall(r"(\d+) of (\d+)",st[0])
        if len(two)>1:
            return st[0],chk([part("Words",two[0][1],two[0][0]),part("Roots",two[1][1],two[1][0])],"words missed go onto the personal list, and a rule with three or more misses gets one extra lesson at the start of the next term." if not last else "words missed go onto the personal list, which carries into Grade 5.",True)
        return st[0],None
    if cid in("science","latin"):
        c=[t for h,b,t in ps if re.match(r"^Standard\b[^:]*:",t) and "check" in h.lower()]
        if not c: LOG.append(("no standard",cid,g,T)); return None,None
        return c[0],None
    return None,None

# ---------------------------------------------------------------- course
def build(g,folder,cid,dash):
    global LATIN; LATIN=cid=="latin"
    fs=glob.glob(R+f"Grade {g}/{folder}/*Plan.docx")
    if not fs: return None
    name=os.path.basename(fs[0])[:-len(" Plan.docx")]
    plan=read(fs[0]); sub=plan[1]["t"]; num=folder[:2]
    disp=name.replace(" and "," & ")
    c={"id":cid,"course":disp,"dash":dash or disp,"grade":g,"number":num,"cadence":clean(sub.split("Cadence: ")[1])}
    if num in("15","16"): c["elective"]=True
    c["tracks"]=tracks(cid,g,plan); c["orderRules"]=order_rules(cid,plan)
    if cid=="penmanship" and g==2:
        tb=next(b["rows"] for b in plan if b["k"]=="table" and b["rows"][0][0]=="Lesson"); c["_late"]=[(clean(re.sub(r"^\d\. ","",x[0])),clean(x[1])) for x in tb[1:]]
    c["plan"]={"title":clean(plan[0]["t"]),"sections":[section(s["h"] or "",s["bs"]) for s in sections(plan[2:])]}
    c["terms"]=[]
    for T in range(1,7):
        bl=read(R+f"Grade {g}/{folder}/{name} Term {T}.docx"); sub=bl[1]["t"]
        m=re.search(r"Weeks? (\d+)–(\d+)\s*(?:·\s*(.*))?$",sub); a,z=int(m[1]),int(m[2]); assert a==(T-1)*6+1 and z==T*6,(g,cid,T,sub)
        t={"term":T,"title":clean(m[3] or ""),"weeksRange":[a,z],"mastery":None,"glance":[],"weeks":[],"reference":[],"after":[]}
        secs=sections(bl[2:]); weeks={}; seen=False; lastw=0
        # weeks set as h3 inside a container ("Weeks 15–17 — …")
        flat=[]
        for s in secs:
            if s["h"] and not re.match(r"^Week \d+\b",s["h"]) and any(b["k"]=="h3" and re.match(r"^Week \d+\b",b["t"]) for b in s["bs"]):
                head={"h":s["h"],"bs":[]}; cur=head; parts=[]
                for b in s["bs"]:
                    if b["k"]=="h3" and re.match(r"^Week \d+\b",b["t"]): cur={"h":b["t"],"bs":[]}; parts.append(cur)
                    else: cur["bs"].append(b)
                if head["bs"]: flat.append(head)
                flat+=parts
            else: flat.append(s)
        for s in flat:
            h=s["h"]
            if h=="Term at a glance": t["glance"]+=blocks_of(s["bs"]); continue
            m=re.match(r"^Week (\d+)\b\s*(?:[—:]\s*(.*))?$",h or "")
            if m:
                w=int(m[1]); assert w not in weeks,(g,cid,w); weeks[w]=True; seen=True; lastw=w
                intro,it=week_items(c,w,s["bs"])
                if cid=="memory": # the recitation pieces first, as the Teaching screen reads them
                    rp=[b for b in intro if b["kind"]=="p" and b["text"].startswith("Recitation pieces reached")]
                    if rp: intro=[{"kind":"table","head":["Recitation pieces",re.sub(r"^Recitation pieces reached[^:.]*[:.]\s*","",rp[0]["text"])],"rows":[]}]+[b for b in intro if b is not rp[0]]
                t["weeks"].append({"week":w,"title":clean(m[2] or ""),"intro":intro,"items":it}); continue
            if h=="Week by week":
                rest=[]
                for b in s["bs"]:
                    if b["k"]=="table" and b["rows"][0][0]=="Week":
                        hd=b["rows"][0]
                        for r in b["rows"][1:]:
                            w=int(re.match(r"\d+",r[0])[0]); weeks[w]=True; seen=True; lastw=w
                            if cid=="virtue": t["weeks"].append({"week":w,"title":"","intro":[],"items":[{"track":"weekly","key":"","label":"Virtue moment","blocks":[{"kind":"p","text":clean(x)} for x in r[1].split("\n")],"answers":[]}]})
                            else:
                                assert hd[2]=="Pieces reach",hd
                                intro=[{"kind":"table","head":["Recitation pieces",clean(r[2])],"rows":[["New cards",clean(r[1])]]}]
                                t["weeks"].append({"week":w,"title":"","intro":intro,"items":week_items(c,w,[])[1]})
                    else: rest.append(b)
                if rest: t["after"].append(section("Week by week: notes",rest))
                continue
            (t["after"] if seen and lastw==z else t["reference"]).append(section(h or "",s["bs"]))
        t["weeks"].sort(key=lambda x:x["week"])
        if [w["week"] for w in t["weeks"]]!=list(range(a,z+1)): LOG.append(("WEEKS",cid,g,T,[w["week"] for w in t["weeks"]]))
        mas,ck=find_check(cid,g,T,secs) if g!=3 else (None,None); t["mastery"]=mas
        if ck: t["check"]=ck
        c["terms"].append(t)
    c.pop("_late",None); finish(c)
    return name+".json",c

SENT={"history","science","arithmetic","literature","memory"}
def finish(c):
    """Lesson items whose label was lifted out start with a capital (word lists, Latin and the mistakes to fix stay as written)."""
    def cap(t): return t[:1].upper()+t[1:]
    for t in c["terms"]:
        t["title"]=re.sub(r"^((Daily core|Weekly queue) · \d+ lessons|About five minutes a week, plus the habit)( · |$)","",t["title"])
        for w in t["weeks"]:
            for it in w["items"]:
                b=it["blocks"][0] if it["blocks"] else None
                if not b or b["kind"]!="p": continue
                if b["text"]=="The problems below, read aloud." and len(it["blocks"])>1 and it["blocks"][1].get("text")=="Mental arithmetic (read aloud):": del it["blocks"][1]
                x=b["text"]
                if c["id"] in SENT or (c["id"]=="grammar" and (it["label"]=="Draft" or x.startswith("he "))) or (c["id"]=="penmanship" and re.match(r"(all|the|make|one|his|he|this|of)\b",x)) or (c["id"]=="spelling" and re.match(r"weeks ",x)): b["text"]=cap(x)

# Grade 3 came with the site's original handoff. Its manuals leave the lesson names, routines and
# passing marks to be read out by hand, so a rebuild keeps those from the file already on the site.
G3_KEEP={"spelling","latin","pe"}   # laid out differently; the handoff's file is kept as it is
def carry_over(c,path):
    old=json.load(open(path))
    for k in("tracks","orderRules","cadence"): c[k]=old[k]
    for t,o in zip(c["terms"],old["terms"],strict=True):
        t["title"]=o["title"]; t["mastery"]=o["mastery"]
        if "check" in o: t["check"]=o["check"]
        for w,v in zip(t["weeks"],o["weeks"],strict=True):
            assert w["week"]==v["week"]
            was={(i["track"],i["key"]):i for i in v["items"]}
            assert list(was)==[(i["track"],i["key"]) for i in w["items"]],(c["id"],w["week"])
            for i in w["items"]:
                o2=was[i["track"],i["key"]]
                if bool(o2.get("fromRoutine"))==bool(i.get("fromRoutine")): i["label"]=o2["label"]

def main(g,out):
    os.makedirs(out,exist_ok=True); idx=[]
    for folder,cid,dash in COURSES:
        r=build(g,folder,cid,dash) if not (g==3 and cid in G3_KEEP) else None
        if g==3 and r: carry_over(r[1],os.path.join(out,r[0]))
        if not r: continue
        f,c=r; json.dump(c,open(os.path.join(out,f),"w"),ensure_ascii=False,separators=(",",":"))
        e={"id":c["id"],"course":c["course"],"dash":c["dash"],"file":f,"number":c["number"]}
        if c.get("elective"): e["elective"]=True
        idx.append(e)
    if g!=3: json.dump(idx,open(os.path.join(out,"index.json"),"w"),ensure_ascii=False,separators=(",",":"))
if __name__=="__main__":
    main(int(sys.argv[1]),sys.argv[2])
    for l in LOG: print(*l)
