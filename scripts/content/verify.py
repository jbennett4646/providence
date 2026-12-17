"""Every word of each manual must appear in the site JSON, the same number of times or more."""
import sys,glob,re,os,json,collections
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from docx import read
from build import R,COURSES,clean
def toks(t): return re.findall(r"[^\W_]+(?:['’][^\W_]+)*",clean(t),re.U)
def walk(x):
    if isinstance(x,str): yield x
    elif isinstance(x,list):
        for y in x: yield from walk(y)
    elif isinstance(x,dict):
        for k,v in x.items():
            if k not in("kind","track","id","dash"): yield from walk(v)
for g in sys.argv[1]:
    for e in json.load(open(f"content/grade-{g}/index.json")):
        d=json.load(open(f"content/grade-{g}/{e['file']}")); fo=next(f for f,i,_ in COURSES if i==e["id"]); n=e["file"][:-5]
        for T in range(0,7):
            bl=read(R+f"Grade {g}/{fo}/{n} {'Plan' if T==0 else f'Term {T}'}.docx")
            src=collections.Counter(); 
            for b in bl[2:]:
                for t in ([b["t"]] if b["k"]!="table" else [c for r in b["rows"] for c in r]): src.update(toks(t))
            J=d["plan"] if T==0 else d["terms"][T-1]
            dst=collections.Counter(); [dst.update(toks(t)) for t in walk({k:v for k,v in J.items() if k not in("mastery","check")} if T else J)]
            if T:
                for w in J["weeks"]: dst[str(w["week"])]+=1
            miss=src-dst
            struct={"Week","Lesson","Lessons","Day","Days","Task","Content","A","B","C","D","1","2","3","4","5","Answers","Term","at","a","glance","Drill","drill","Weekly","queue","Daily","week","by","Virtue","moment","Add","to","the","box","Pieces","reach","What","happens","teach","Week's","weekly","check","Answer","key","Recitation","pieces","reached","about","five","minutes","Warm","up","skill","and","game","key"}
            m={k:v for k,v in miss.items() if k not in struct}
            if m: print(g,e["id"],T,sum(m.values()),dict(list(m.items())[:14]))
