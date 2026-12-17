"""Read a manual .docx into a flat list of blocks: h1/h2/h3, p, li, quote, table. Text is plain; `bold` is the leading bold label."""
import zipfile, xml.etree.ElementTree as ET
W="{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
def ptext(p):
    out=[]; lead=""; inlead=True
    for r in p.iter(W+"r"):
        t="".join((x.text or "") if x.tag==W+"t" else "\n" if x.tag==W+"br" else "\t" if x.tag==W+"tab" else "" for x in r)
        if not t: continue
        b=r.find(f"{W}rPr/{W}b"); bold=b is not None and b.get(W+"val") not in("0","false")
        if inlead and bold: lead+=t
        elif inlead and t.strip(): inlead=False
        out.append(t)
    return "".join(out).strip(), lead.strip()
def read(path):
    body=ET.fromstring(zipfile.ZipFile(path).read("word/document.xml")).find(W+"body")
    out=[]
    for e in body:
        if e.tag==W+"p":
            s=e.find(f"{W}pPr/{W}pStyle"); s=s.get(W+"val") if s is not None else ""
            t,l=ptext(e)
            if not t: continue
            if any(f.get(W+"ascii")=="Consolas" for f in e.iter(W+"rFonts")):
                raw="".join(x.text or "" for x in e.iter(W+"t"))
                if out and out[-1]["k"]=="pre": out[-1]["t"]+="\n"+raw
                else: out.append({"k":"pre","t":raw,"lead":""})
                continue
            ind=e.find(f"{W}pPr/{W}ind") is not None
            k={"Heading1":"h1","Heading2":"h2","Heading3":"h3","ListParagraph":"li"}.get(s) or ("quote" if ind else "p")
            out.append({"k":k,"t":t,"lead":l})
        elif e.tag==W+"tbl":
            rows=[];head=False
            for i,tr in enumerate(e.iter(W+"tr")):
                if i==0: head=tr.find(f"{W}trPr/{W}tblHeader") is not None and tr.find(f"{W}trPr/{W}tblHeader").get(W+"val") not in("0","false")
                rows.append(["\n".join(x for x in (ptext(p)[0] for p in tc.iter(W+"p")) if x) for tc in tr.findall(W+"tc")])
            fills=[[ (tc.find(f"{W}tcPr/{W}shd") is not None) for tc in tr.findall(W+"tc")] for tr in e.iter(W+"tr")]
            out.append({"k":"table","rows":rows,"head":head,"shade":any(any(f) for f in fills)})
    return out
